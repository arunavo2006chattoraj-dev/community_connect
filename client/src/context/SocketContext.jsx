import React, { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';

const SocketContext = createContext();

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [liveNotifications, setLiveNotifications] = useState([]);
  const { user } = useAuth();

  useEffect(() => {
    if (!user) {
      if (socket) {
        socket.disconnect();
        setSocket(null);
      }
      return;
    }

    // Connect to Backend Socket Server
    const socketUrl = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';
    const newSocket = io(socketUrl, {
      transports: ['websocket'],
      autoConnect: true
    });

    newSocket.on('connect', () => {
      console.log('🔌 Real-time Socket.IO Connection Established!');
      newSocket.emit('joinRoom', user._id);
    });

    // Listen for real-time status updates on issues reported by user
    newSocket.on('issueStatusUpdate', (data) => {
      if (data.reporterId === user._id) {
        const alert = {
          id: Date.now(),
          title: 'Report Update!',
          message: `Your reported complaint has been updated to "${data.status}".`,
          timestamp: new Date(),
          isRead: false
        };
        setLiveNotifications(prev => [alert, ...prev]);
      }
    });

    // Listen for real-time chat messages in match rooms
    newSocket.on('chatMessage', (data) => {
      // Handled inside individual SkillChat components via listener hooks
      console.log('Incoming real-time exchange message:', data);
    });

    newSocket.on('connect_error', (error) => {
      console.warn('⚠️  Socket.io connection failed. Real-time notifications paused.', error.message);
    });

    setSocket(newSocket);

    return () => {
      newSocket.disconnect();
    };
  }, [user]);

  const clearLiveNotifications = () => {
    setLiveNotifications([]);
  };

  return (
    <SocketContext.Provider value={{ socket, liveNotifications, clearLiveNotifications }}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
};
