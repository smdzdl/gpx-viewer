import React, { useRef, useState, useMemo } from 'react';
import { GpxStats } from '../types';

interface ElevationChartProps {
  data: GpxStats;
  onHoverPoint: (index: number | null) => void;
}

const ElevationChart: React.FC<ElevationChartProps> = ({ data, onHoverPoint }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [hoverX, setHoverX] = useState<number | null>(null);
  const [hoverInfo, setHoverInfo] = useState<{ dist: number; ele: number } | null>(null);

  // Simplify points for rendering to improve performance (downsampling if too many points)
  const chartPoints = useMemo(() => {
    return data.points; // Use all points for accuracy, or downsample here if needed
  }, [data]);

  const width = 1000; // Internal SVG coordinate width
  const height = 200; // Internal SVG coordinate height
  const padding = { top: 20, bottom: 20 };

  const minEle = data.elevationMin;
  const maxEle = data.elevationMax;
  const eleRange = maxEle - minEle || 100; // prevent division by zero
  const maxDist = data.totalDistanceKm;

  // Coordinate transforms
  const getX = (dist: number) => (dist / maxDist) * width;
  const getY = (ele: number) => height - padding.bottom - ((ele - minEle) / eleRange) * (height - padding.top - padding.bottom);

  // Generate SVG Path
  const pathD = useMemo(() => {
    if (chartPoints.length === 0) return "";
    
    const lineCommands = chartPoints.map((p, i) => {
      const x = getX(p.distanceFromStart);
      const y = getY(p.ele);
      return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
    }).join(" ");

    // Close the path for the area fill
    return `${lineCommands} L ${width} ${height} L 0 ${height} Z`;
  }, [chartPoints, minEle, eleRange, maxDist]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    
    const rect = containerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const relativeX = x / rect.width; // 0 to 1

    // Find closest point based on distance
    const targetDist = relativeX * maxDist;
    
    // Binary search or simple find for closest point
    let closestIndex = 0;
    let minDiff = Infinity;

    for(let i=0; i<chartPoints.length; i++) {
        const diff = Math.abs(chartPoints[i].distanceFromStart - targetDist);
        if(diff < minDiff) {
            minDiff = diff;
            closestIndex = i;
        }
    }

    const point = chartPoints[closestIndex];
    
    setHoverX(relativeX * 100); // percentage for CSS positioning
    setHoverInfo({ dist: point.distanceFromStart, ele: point.ele });
    onHoverPoint(closestIndex);
  };

  const handleMouseLeave = () => {
    setHoverX(null);
    setHoverInfo(null);
    onHoverPoint(null);
  };

  return (
    <div 
        ref={containerRef}
        className="w-full h-40 bg-white/90 backdrop-blur-sm border-t border-gray-200 relative cursor-crosshair select-none"
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
    >
      <svg 
        viewBox={`0 0 ${width} ${height}`} 
        preserveAspectRatio="none" 
        className="w-full h-full block"
      >
        <defs>
          <linearGradient id="eleGradient" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.1" />
          </linearGradient>
        </defs>
        
        {/* Area Fill */}
        <path d={pathD} fill="url(#eleGradient)" stroke="none" />
        
        {/* Stroke Line */}
        <path 
            d={chartPoints.map((p, i) => `${i === 0 ? 'M' : 'L'} ${getX(p.distanceFromStart).toFixed(1)} ${getY(p.ele).toFixed(1)}`).join(" ")} 
            fill="none" 
            stroke="#2563eb" 
            strokeWidth="2" 
            strokeLinejoin="round"
        />
      </svg>

      {/* Hover Indicator Line */}
      {hoverX !== null && (
        <div 
            className="absolute top-0 bottom-0 w-0.5 bg-gray-800 pointer-events-none z-10"
            style={{ left: `${hoverX}%` }}
        />
      )}

      {/* Hover Tooltip */}
      {hoverInfo && hoverX !== null && (
        <div 
            className="absolute bottom-full mb-2 bg-gray-900 text-white text-xs rounded px-2 py-1 pointer-events-none transform -translate-x-1/2 whitespace-nowrap z-20 shadow-lg"
            style={{ left: `${hoverX}%` }}
        >
            <div className="font-bold">{hoverInfo.ele.toFixed(0)} m</div>
            <div className="text-gray-300">{hoverInfo.dist.toFixed(2)} km</div>
            {/* Arrow down */}
            <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-gray-900"></div>
        </div>
      )}

      {/* Axis Labels (Simple) */}
      <div className="absolute bottom-1 left-2 text-[10px] text-gray-500 font-medium">0 km</div>
      <div className="absolute bottom-1 right-2 text-[10px] text-gray-500 font-medium">{maxDist.toFixed(1)} km</div>
      <div className="absolute top-1 left-1 text-[10px] text-gray-500 bg-white/50 px-1 rounded">Max: {Math.round(maxEle)}m</div>
      <div className="absolute bottom-1 left-1/2 text-[10px] text-gray-400 -translate-x-1/2 pointer-events-none">Min: {Math.round(minEle)}m</div>
    </div>
  );
};

export default ElevationChart;