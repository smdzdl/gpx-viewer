import React, { useState } from 'react';
import MapViewer from './components/MapViewer';
import InfoPanel from './components/InfoPanel';
import ElevationChart from './components/ElevationChart';
import { parseGpxContent } from './utils/geoUtils';
import { GpxData } from './types';

const App: React.FC = () => {
  const [gpxData, setGpxData] = useState<GpxData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [hoveredPointIndex, setHoveredPointIndex] = useState<number | null>(null);

  const handleFileUpload = async (file: File) => {
    setError(null);
    setHoveredPointIndex(null);
    try {
      const text = await file.text();
      const stats = parseGpxContent(text);
      setGpxData({
        fileName: file.name,
        stats,
      });
    } catch (err) {
      console.error(err);
      setError("Failed to parse GPX file. Please ensure it is a valid format.");
      setGpxData(null);
    }
  };

  return (
    <div className="relative w-full h-full flex flex-col">
      {/* Map Area */}
      <div className="flex-1 relative">
        <MapViewer 
            data={gpxData ? gpxData.stats : null} 
            hoveredPointIndex={hoveredPointIndex}
        />
        
        {/* Floating Info Panel */}
        <InfoPanel 
            gpxData={gpxData} 
            onFileUpload={handleFileUpload}
            error={error}
        />
      </div>

      {/* Bottom Elevation Chart */}
      {gpxData && (
        <div className="h-40 w-full z-20 shrink-0 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)] relative">
            <ElevationChart 
                data={gpxData.stats} 
                onHoverPoint={setHoveredPointIndex}
            />
        </div>
      )}
    </div>
  );
};

export default App;