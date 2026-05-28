import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

// Configurations
import { connectDB, dbConfig } from './config/db.js';
import { notFound, errorHandler } from './middleware/errorMiddleware.js';

// Routes
import authRoutes from './routes/authRoutes.js';
import issueRoutes from './routes/issueRoutes.js';
import skillRoutes from './routes/skillRoutes.js';
import volunteerRoutes from './routes/volunteerRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const server = http.createServer(app);

// Enable Socket.IO
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE']
  }
});
global.io = io; // Share socket context with controllers

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Setup Static Uploads Directory
const uploadDir = path.join(__dirname, 'public', 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}
app.use('/uploads', express.static(uploadDir));

// Route Integrations
app.use('/api/auth', authRoutes);
app.use('/api/issues', issueRoutes);
app.use('/api/skills', skillRoutes);
app.use('/api/volunteers', volunteerRoutes);
app.use('/api/notifications', notificationRoutes);

// Fallback Route for API Landing
app.get('/', (req, res) => {
  res.json({
    name: 'CommunityConnect API Gateway',
    version: '1.0.0',
    status: 'Running',
    databaseMode: dbConfig.isMongo ? 'MDB Cloud' : 'Local JSON Document Store'
  });
});

// Socket Connections
io.on('connection', (socket) => {
  console.log(`🔌 Client connected: ${socket.id}`);

  socket.on('joinRoom', (userId) => {
    socket.join(userId);
    console.log(`👤 User joined individual socket room: ${userId}`);
  });

  socket.on('disconnect', () => {
    console.log(`🔌 Client disconnected: ${socket.id}`);
  });
});

// Error handling
app.use(notFound);
app.use(errorHandler);

// Boot server
const PORT = process.env.PORT || 5000;
const startServer = async () => {
  // Connect to DB (Mongo or local JSON fallback)
  await connectDB();

  server.listen(PORT, () => {
    console.log(`🚀 CommunityConnect server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
  });
};

startServer();
