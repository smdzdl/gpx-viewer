import React, { useRef } from 'react';
import { Upload, Map as MapIcon, Navigation, Ruler, TrendingUp, Mountain, Activity } from 'lucide-react';
import { GpxData } from '../types';

interface InfoPanelProps {
  gpxData: GpxData | null;
  onFileUpload: (file: File) => void;
  error: string | null;
}

const InfoPanel: React.FC<InfoPanelProps> = ({ gpxData, onFileUpload, error }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onFileUpload(e.target.files[0]);
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'Easy': return 'bg-green-100 text-green-700 border-green-200';
      case 'Moderate': return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      case 'Hard': return 'bg-orange-100 text-orange-700 border-orange-200';
      case 'Expert': return 'bg-red-100 text-red-700 border-red-200';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <div className="absolute top-4 left-4 z-[1000] w-80 max-h-[calc(100vh-2rem)] flex flex-col gap-4 overflow-y-auto no-scrollbar">
      {/* Upload Card */}
      <div className="bg-white rounded-xl shadow-xl p-6 border border-gray-100">
        <div className="flex items-center gap-2 mb-4">
          <MapIcon className="text-blue-600 w-6 h-6" />
          <h1 className="text-xl font-bold text-gray-800">GPX Viewer</h1>
        </div>
        
        <p className="text-sm text-gray-500 mb-4">
          Upload a .gpx file to visualize your track and stats.
        </p>

        <input
          type="file"
          accept=".gpx"
          ref={fileInputRef}
          onChange={handleFileChange}
          className="hidden"
        />
        
        <button
          onClick={() => fileInputRef.current?.click()}
          className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white py-2.5 px-4 rounded-lg font-medium transition-colors"
        >
          <Upload className="w-4 h-4" />
          Select GPX File
        </button>

        {error && (
            <div className="mt-3 p-3 bg-red-50 text-red-600 text-sm rounded-lg border border-red-100">
                {error}
            </div>
        )}
      </div>

      {/* Stats Card */}
      {gpxData && (
        <div className="bg-white rounded-xl shadow-xl p-5 border border-gray-100 animate-in slide-in-from-left duration-300">
          <div className="flex justify-between items-start mb-4">
             <h2 className="text-lg font-semibold text-gray-800 truncate flex-1 pr-2" title={gpxData.fileName}>
               {gpxData.stats.name || gpxData.fileName}
             </h2>
             <span className={`px-2 py-1 rounded text-xs font-bold border ${getDifficultyColor(gpxData.stats.difficulty)}`}>
               {gpxData.stats.difficulty}
             </span>
          </div>
          
          <div className="grid grid-cols-2 gap-3">
            {/* Distance */}
            <div className="bg-blue-50 p-3 rounded-lg">
                <div className="flex items-center gap-2 text-blue-600 mb-1">
                    <Ruler className="w-4 h-4" />
                    <span className="text-[10px] font-bold uppercase tracking-wide">Distance</span>
                </div>
                <p className="text-lg font-bold text-gray-900">
                    {gpxData.stats.totalDistanceKm.toFixed(2)}
                    <span className="text-sm text-gray-500 ml-1 font-normal">km</span>
                </p>
            </div>
            
            {/* Elevation Gain */}
            <div className="bg-orange-50 p-3 rounded-lg">
                <div className="flex items-center gap-2 text-orange-600 mb-1">
                    <TrendingUp className="w-4 h-4" />
                    <span className="text-[10px] font-bold uppercase tracking-wide">Elev Gain</span>
                </div>
                <p className="text-lg font-bold text-gray-900">
                    {Math.round(gpxData.stats.elevationGain).toLocaleString()}
                    <span className="text-sm text-gray-500 ml-1 font-normal">m</span>
                </p>
            </div>

            {/* Min/Max Elevation */}
            <div className="bg-purple-50 p-3 rounded-lg col-span-2">
                <div className="flex items-center gap-2 text-purple-600 mb-2">
                    <Mountain className="w-4 h-4" />
                    <span className="text-[10px] font-bold uppercase tracking-wide">Elevation Range</span>
                </div>
                <div className="flex justify-between items-end">
                    <div>
                        <span className="text-xs text-gray-500 block">Min</span>
                        <span className="text-base font-bold text-gray-900">{Math.round(gpxData.stats.elevationMin)} m</span>
                    </div>
                    <div className="h-1 flex-1 mx-3 bg-purple-200 rounded self-center"></div>
                    <div className="text-right">
                        <span className="text-xs text-gray-500 block">Max</span>
                        <span className="text-base font-bold text-gray-900">{Math.round(gpxData.stats.elevationMax)} m</span>
                    </div>
                </div>
            </div>

            {/* Points */}
            <div className="bg-gray-50 p-3 rounded-lg col-span-2 flex items-center justify-between">
                <div className="flex items-center gap-2 text-gray-600">
                    <Navigation className="w-4 h-4" />
                    <span className="text-[10px] font-bold uppercase tracking-wide">Track Points</span>
                </div>
                <p className="text-base font-bold text-gray-900">
                    {gpxData.stats.points.length.toLocaleString()}
                </p>
            </div>
          </div>
          
          <div className="mt-4 pt-4 border-t border-gray-100 text-xs text-gray-400">
             Parsed from {gpxData.fileName}
          </div>
        </div>
      )}
    </div>
  );
};

export default InfoPanel;