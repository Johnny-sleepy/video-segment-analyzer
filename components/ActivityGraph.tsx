import React from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine, ReferenceArea, Brush } from 'recharts';
import type { AnalysisDataPoint, Segment } from '../types';

interface ActivityGraphProps {
  data: AnalysisDataPoint[];
  duration: number;
  onGraphClick: (time: number | null) => void;
  selectedSegment: Segment | null;
  selectionStart: number | null;
  zoomDomain: { x1: number, x2: number } | null;
  onZoomChange: (domain: { x1: number, x2: number } | null) => void;
  currentTime: number;
  isPlaying: boolean;
}

const ActivityGraph: React.FC<ActivityGraphProps> = ({ data, duration, onGraphClick, selectedSegment, selectionStart, zoomDomain, onZoomChange, currentTime, isPlaying }) => {

  const formatTime = (time: number) => {
    if (isNaN(time) || time < 0) return '00:00';
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  };
  
  const handleClick = (e: any) => {
    if (!e || e.activeLabel === undefined || e.activeLabel === null) {
      return;
    }
    onGraphClick(e.activeLabel);
  };

  const handleBrushChange = (e: any) => {
    if (data.length > 0 && e && e.startIndex !== undefined) {
      const { startIndex, endIndex } = e;
      // If brush covers the whole range, or is very close to it, reset zoom
      if (startIndex === 0 && endIndex === data.length - 1) {
        if (zoomDomain !== null) { // prevent redundant state updates
            onZoomChange(null);
        }
      } else {
        onZoomChange({
            x1: data[startIndex].time,
            x2: data[endIndex].time,
        });
      }
    }
  };

  const resetZoom = () => {
    onZoomChange(null);
  };

  return (
    <div className="w-full h-full flex flex-col">
       <div className="w-full flex justify-end items-center mb-2 h-6">
        {zoomDomain && (
          <button 
            onClick={resetZoom}
            className="px-3 py-1 bg-brand-primary text-white text-xs rounded hover:bg-brand-secondary z-10"
          >
            Reset Zoom
          </button>
        )}
      </div>
      {/* Main Chart */}
      <ResponsiveContainer width="100%" height="75%">
        <AreaChart 
          data={data} 
          margin={{ top: 5, right: 20, left: -20, bottom: 5 }}
          onClick={handleClick}
          style={{ cursor: 'crosshair' }}
        >
          <defs>
            <linearGradient id="colorActivity" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#8884d8" stopOpacity={0.8}/>
              <stop offset="95%" stopColor="#8884d8" stopOpacity={0}/>
            </linearGradient>
          </defs>
          <XAxis 
            dataKey="time" 
            type="number" 
            domain={zoomDomain ? [zoomDomain.x1, zoomDomain.x2] : [0, duration]}
            allowDataOverflow={true}
            tickFormatter={formatTime}
            stroke="#9ca3af"
            fontSize={12}
          />
          <YAxis 
            stroke="#9ca3af" 
            fontSize={12}
            label={{ value: 'Activity', angle: -90, position: 'insideLeft', fill: '#9ca3af', dy: 40, dx: -5 }}
          />
          <Tooltip
            contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #4b5563', borderRadius: '0.5rem' }}
            labelStyle={{ color: '#f3f4f6' }}
            formatter={(value: number, name: string) => [`${value.toFixed(2)}`, 'Activity']}
            labelFormatter={(label: number) => `Time: ${formatTime(label)}`}
          />
          <Area type="monotone" dataKey="activity" stroke="#8884d8" fillOpacity={1} fill="url(#colorActivity)" />

          {selectionStart !== null && (
              <ReferenceLine x={selectionStart} stroke="#facc15" strokeDasharray="3 3" ifOverflow="extendDomain" />
          )}
          
          {selectedSegment && (
            <ReferenceArea 
              x1={selectedSegment.start} 
              x2={selectedSegment.end} 
              stroke="#7c3aed" 
              strokeOpacity={0.4} 
              fill="#7c3aed" 
              fillOpacity={0.2} 
              ifOverflow="extendDomain"
            />
          )}

          {isPlaying && selectedSegment && currentTime >= selectedSegment.start && currentTime <= selectedSegment.end && (
            <ReferenceLine 
              isAnimationActive={false}
              x={currentTime} 
              stroke="#10b981" 
              strokeWidth={2}
              ifOverflow="extendDomain" 
              label={{ 
                value: '▶', 
                position: 'top', 
                fill: '#10b981', 
                fontSize: 14 
              }}
            />
          )}
        </AreaChart>
      </ResponsiveContainer>
      
      {/* Navigation Chart */}
      <ResponsiveContainer width="100%" height="25%">
        <AreaChart
            data={data}
            margin={{ top: 10, right: 20, left: -20, bottom: 5 }}
        >
            <XAxis dataKey="time" tickFormatter={formatTime} stroke="#9ca3af" fontSize={10} />
            <YAxis hide={true} />
            <Area type="monotone" dataKey="activity" stroke="#8884d8" fill="#8884d8" fillOpacity={0.5} />
            <Brush
                key={zoomDomain ? 'zoomed' : 'full'} // Force re-render on reset
                height={30}
                stroke="#7c3aed"
                onChange={handleBrushChange}
                tickFormatter={formatTime}
                travellerWidth={10}
                gap={5}
            />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};

export default ActivityGraph;