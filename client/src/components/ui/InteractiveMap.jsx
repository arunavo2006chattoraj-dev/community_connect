import React, { useState } from 'react';
import { MapPin, Flame, Eye, Sparkles } from 'lucide-react';

export const InteractiveMap = ({
  issues = [],
  selectedCoords = null,
  onSelectCoords = null,
  interactive = true,
  heatmapMode = false,
  onViewIssue = null
}) => {
  const [hoveredIssue, setHoveredIssue] = useState(null);

  const handleMapClick = (e) => {
    if (!interactive || !onSelectCoords) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    
    // Mapped as coordinates
    onSelectCoords({
      lat: parseFloat(y.toFixed(2)),
      lng: parseFloat(x.toFixed(2))
    });
  };

  const getPinColor = (status, severity) => {
    if (status === 'Resolved') return 'text-emerald-500 fill-emerald-500';
    if (status === 'In Progress') return 'text-amber-500 fill-amber-500';
    if (severity === 'Critical' || severity === 'High') return 'text-rose-500 fill-rose-500 animate-pulse';
    return 'text-blue-500 fill-blue-500';
  };

  return (
    <div className="relative w-full rounded-2xl overflow-hidden border border-white/20 dark:border-slate-800/80 bg-slate-100 dark:bg-slate-900/60 shadow-inner">
      {/* Map Header HUD */}
      <div className="absolute top-4 left-4 z-10 flex gap-2">
        <div className="px-3 py-1.5 rounded-xl bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border border-white/20 dark:border-slate-800/50 shadow text-xs font-semibold flex items-center gap-1.5 text-slate-700 dark:text-slate-300">
          <Sparkles className="w-3.5 h-3.5 text-brand-500" />
          Community District 7 Vector HUD
        </div>
        {heatmapMode && (
          <div className="px-3 py-1.5 rounded-xl bg-rose-500/15 backdrop-blur-md border border-rose-500/30 shadow text-xs font-semibold flex items-center gap-1.5 text-rose-600 dark:text-rose-400 animate-pulse">
            <Flame className="w-3.5 h-3.5" />
            Live Heatmap Active
          </div>
        )}
      </div>

      {/* Map HUD Legend */}
      <div className="absolute bottom-4 left-4 z-10 flex flex-wrap gap-3 px-3 py-2 rounded-xl bg-white/70 dark:bg-slate-900/70 backdrop-blur-md border border-white/20 dark:border-slate-800/50 text-[10px] font-bold text-slate-600 dark:text-slate-400">
        <div className="flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span> Pending
        </div>
        <div className="flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span> In Progress
        </div>
        <div className="flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span> Resolved
        </div>
        {interactive && (
          <div className="text-brand-500 font-extrabold flex items-center gap-0.5">
            ⚡ Click Map to Pin Report Location
          </div>
        )}
      </div>

      {/* Vector SVG District Map Canvas */}
      <svg
        className={`w-full aspect-[16/10] ${interactive ? 'cursor-crosshair' : 'cursor-default'} select-none`}
        viewBox="0 0 100 62.5"
        onClick={handleMapClick}
      >
        {/* Grids */}
        <defs>
          <pattern id="grid" width="10" height="10" patternUnits="userSpaceOnUse">
            <path d="M 10 0 L 0 0 0 10" fill="none" stroke="rgba(99, 102, 241, 0.05)" strokeWidth="0.2" />
          </pattern>
        </defs>
        <rect width="100" height="62.5" fill="url(#grid)" />

        {/* Geographic Water Bodies */}
        <path
          d="M -5,12 C 20,15 35,5 50,22 C 65,39 70,30 85,25 C 95,20 105,35 110,32 L 110,65 L -5,65 Z"
          fill="rgba(99, 102, 241, 0.08)"
          stroke="rgba(99, 102, 241, 0.2)"
          strokeWidth="0.5"
        />

        {/* Forest / Green Zone */}
        <path
          d="M 10,5 C 25,-2 40,2 45,15 C 50,28 30,35 20,30 C 10,25 5,12 10,5 Z"
          fill="rgba(16, 185, 129, 0.06)"
          stroke="rgba(16, 185, 129, 0.15)"
          strokeWidth="0.3"
        />

        {/* Primary Avenues / Roads */}
        <path d="M 0,25 L 100,25" stroke="rgba(100,116,139,0.15)" strokeWidth="2.5" fill="none" />
        <path d="M 0,25 L 100,25" stroke="rgba(255,255,255,0.4)" strokeWidth="0.2" strokeDasharray="1,1" fill="none" />

        <path d="M 50,0 L 50,62.5" stroke="rgba(100,116,139,0.15)" strokeWidth="2" fill="none" />
        <path d="M 50,0 L 50,62.5" stroke="rgba(255,255,255,0.4)" strokeWidth="0.2" strokeDasharray="1,1" fill="none" />

        <path d="M 15,0 L 80,62.5" stroke="rgba(100,116,139,0.1)" strokeWidth="1.2" fill="none" />

        {/* Residential and Commercial Blocks */}
        <rect x="5" y="8" width="10" height="8" rx="1" fill="rgba(148,163,184,0.12)" />
        <rect x="75" y="5" width="15" height="12" rx="1.5" fill="rgba(148,163,184,0.12)" />
        <rect x="12" y="35" width="18" height="15" rx="2" fill="rgba(148,163,184,0.12)" />
        <rect x="70" y="38" width="22" height="16" rx="2" fill="rgba(148,163,184,0.12)" />

        {/* Active Heatmap Overlay circles (renders glowing transparent red circles at issue nodes) */}
        {heatmapMode && issues.map((issue) => {
          const radius = issue.severity === 'Critical' ? 7 : issue.severity === 'High' ? 5.5 : 4;
          return (
            <circle
              key={`heat-${issue._id}`}
              cx={issue.longitude}
              cy={issue.latitude}
              r={radius}
              fill="rgba(244, 63, 94, 0.28)"
              className="animate-pulse-slow"
              style={{ transformOrigin: `${issue.longitude}px ${issue.latitude}px` }}
            />
          );
        })}

        {/* Selected Coordinates Pin Drop Indicator */}
        {selectedCoords && (
          <g className="animate-bounce">
            <circle cx={selectedCoords.lng} cy={selectedCoords.lat} r="1.5" fill="rgba(99, 102, 241, 0.4)" />
            <circle cx={selectedCoords.lng} cy={selectedCoords.lat} r="0.5" fill="#6366f1" />
            <path
              d={`M ${selectedCoords.lng} ${selectedCoords.lat} L ${selectedCoords.lng - 1} ${selectedCoords.lat - 3} A 1 1 0 0 1 ${selectedCoords.lng + 1} ${selectedCoords.lat - 3} Z`}
              fill="#6366f1"
              stroke="#ffffff"
              strokeWidth="0.2"
            />
          </g>
        )}

        {/* Render Issue Pins */}
        {!heatmapMode && issues.map((issue) => (
          <g
            key={issue._id}
            className="cursor-pointer transition-transform duration-200 hover:scale-125"
            onClick={(e) => {
              e.stopPropagation();
              if (onViewIssue) onViewIssue(issue);
            }}
            onMouseEnter={() => setHoveredIssue(issue)}
            onMouseLeave={() => setHoveredIssue(null)}
          >
            <circle cx={issue.longitude} cy={issue.latitude} r="1.8" fill="rgba(255,255,255,0.7)" />
            <foreignObject
              x={issue.longitude - 2.5}
              y={issue.latitude - 4.5}
              width="5"
              height="5"
            >
              <div className="w-full h-full flex items-center justify-center">
                <MapPin className={`w-4 h-4 ${getPinColor(issue.status, issue.severity)}`} />
              </div>
            </foreignObject>
          </g>
        ))}
      </svg>

      {/* Hover Pin Popup Tooltip Panel */}
      {hoveredIssue && (
        <div
          className="absolute z-20 pointer-events-none p-3.5 rounded-xl bg-slate-900/90 backdrop-blur-md border border-slate-700/80 shadow-2xl text-left text-xs max-w-[200px] text-white flex flex-col gap-1"
          style={{
            left: `${hoveredIssue.longitude}%`,
            top: `${hoveredIssue.latitude - 12}%`,
            transform: 'translateX(-50%)'
          }}
        >
          <div className="font-extrabold truncate">{hoveredIssue.title}</div>
          <div className="text-[10px] text-slate-300 font-medium capitalize">Category: {hoveredIssue.category}</div>
          <div className="flex gap-1.5 mt-1 items-center">
            <span className={`w-1.5 h-1.5 rounded-full ${
              hoveredIssue.status === 'Resolved' ? 'bg-emerald-400' : hoveredIssue.status === 'In Progress' ? 'bg-amber-400' : 'bg-rose-400'
            }`}></span>
            <span className="text-[9px] uppercase font-bold tracking-wider">{hoveredIssue.status}</span>
          </div>
          {onViewIssue && (
            <div className="text-[8px] text-brand-400 font-extrabold mt-1 flex items-center gap-0.5 animate-pulse">
              <Eye className="w-2 h-2" /> Click to read thread
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default InteractiveMap;
