import React from 'react';

export const AnalyticsChart = ({
  type = 'bar', // 'bar' | 'donut'
  data = [], // [{ name, value, color }]
  title = 'SaaS Metric Panel'
}) => {
  if (type === 'donut') {
    // Calculate total value
    const total = data.reduce((sum, item) => sum + item.value, 0);
    
    // Calculate cumulative angles for SVG circular segments
    let accumulatedPercent = 0;
    const donutSlices = data.map((slice) => {
      const percentage = total > 0 ? (slice.value / total) * 100 : 0;
      const startPercent = accumulatedPercent;
      accumulatedPercent += percentage;

      // Circle coordinates calculations
      const getCoordinatesForPercent = (percent) => {
        const x = Math.cos(2 * Math.PI * (percent - 0.25));
        const y = Math.sin(2 * Math.PI * (percent - 0.25));
        return [x, y];
      };

      const [startX, startY] = getCoordinatesForPercent(startPercent / 100);
      const [endX, endY] = getCoordinatesForPercent(accumulatedPercent / 100);
      const largeArcFlag = percentage > 50 ? 1 : 0;

      // SVG path definition
      const pathData = [
        `M ${startX} ${startY}`,
        `A 1 1 0 ${largeArcFlag} 1 ${endX} ${endY}`,
        `L 0 0`
      ].join(' ');

      return {
        ...slice,
        pathData,
        percentage: percentage.toFixed(1)
      };
    });

    const colors = {
      Pending: '#f43f5e',     // Rose Red
      'In Progress': '#f59e0b', // Amber Orange
      Resolved: '#10b981'     // Emerald Green
    };

    return (
      <div className="flex flex-col gap-4 w-full">
        {title && <h4 className="text-sm font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">{title}</h4>}
        
        <div className="flex items-center justify-center gap-8 py-4 flex-wrap">
          {/* Donut Canvas */}
          <div className="relative w-36 h-36">
            <svg viewBox="-1.25 -1.25 2.5 2.5" className="w-full h-full -rotate-90 select-none">
              {donutSlices.map((slice, i) => (
                <path
                  key={i}
                  d={slice.pathData}
                  fill={colors[slice.name] || slice.color || '#6366f1'}
                  className="transition-all duration-300 hover:scale-105"
                  style={{ transformOrigin: '0 0' }}
                />
              ))}
              {/* Inner Circle to create Donut */}
              <circle cx="0" cy="0" r="0.75" fill="rgb(255 255 255)" className="dark:fill-[#0f172a]" />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-2xl font-black text-slate-800 dark:text-white">{total}</span>
              <span className="text-[9px] uppercase tracking-widest text-slate-400 font-bold">Total Items</span>
            </div>
          </div>

          {/* Legend Details */}
          <div className="flex flex-col gap-2.5">
            {donutSlices.map((slice, i) => (
              <div key={i} className="flex items-center gap-2 text-left">
                <span
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: colors[slice.name] || slice.color || '#6366f1' }}
                ></span>
                <div className="flex flex-col">
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-300 capitalize">{slice.name}</span>
                  <span className="text-[10px] font-semibold text-slate-400">
                    {slice.value} ({slice.percentage}%)
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Vertical Bar Chart
  const maxValue = data.length > 0 ? Math.max(...data.map(d => d.value)) : 10;

  return (
    <div className="flex flex-col gap-4 w-full">
      {title && <h4 className="text-sm font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">{title}</h4>}
      
      {/* Bars Container */}
      <div className="flex items-end justify-between h-44 gap-3 pt-6 pb-2 px-1 border-b border-slate-200 dark:border-slate-800/80">
        {data.map((bar, idx) => {
          const heightPercent = maxValue > 0 ? (bar.value / maxValue) * 100 : 0;
          return (
            <div key={idx} className="flex flex-col items-center flex-1 h-full justify-end group cursor-pointer">
              {/* Value Tooltip */}
              <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 bg-slate-900 text-white text-[9px] font-bold px-1.5 py-0.5 rounded-md -translate-y-1 z-10 shadow-lg">
                {bar.value}
              </div>

              {/* Bar Pillar */}
              <div
                className="w-full rounded-t-lg bg-gradient-to-t from-brand-600/80 to-indigo-400/90 dark:from-brand-600/60 dark:to-indigo-400/80 transition-all duration-500 ease-out shadow-neon-indigo"
                style={{
                  height: `${Math.max(heightPercent, 4)}%`,
                  backgroundColor: bar.color
                }}
              ></div>
            </div>
          );
        })}
      </div>

      {/* Axis Labels */}
      <div className="flex justify-between gap-3 text-center">
        {data.map((bar, idx) => (
          <span
            key={idx}
            className="flex-1 text-[9px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide truncate capitalize"
            title={bar.name}
          >
            {bar.name}
          </span>
        ))}
      </div>
    </div>
  );
};

export default AnalyticsChart;
