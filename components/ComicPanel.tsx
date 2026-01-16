
import React from 'react';
import { ComicPanelData } from '../types';

interface ComicPanelProps {
  panel: ComicPanelData;
  isLoading: boolean;
  stickers: { id: string, x: number, y: number, svg: string }[];
}

export const ComicPanel: React.FC<ComicPanelProps> = ({ panel, isLoading, stickers }) => {
  return (
    <div className="relative flex flex-col items-center group">
      <div className="w-full aspect-square bg-[#FFF9F2] comic-border relative overflow-hidden group-hover:rotate-1 transition-transform duration-300">
        {isLoading ? (
          <div className="w-full h-full flex flex-col items-center justify-center bg-[#FAEDCD] p-4 text-center">
            <div className="w-12 h-12 border-4 border-[#D4A373] border-t-transparent rounded-full animate-spin mb-4"></div>
            <p className="font-handwriting text-lg animate-pulse">正在構思第 {panel.id} 格...</p>
          </div>
        ) : (
          <>
            <img 
              src={panel.imageUrl} 
              alt={panel.caption} 
              className="w-full h-full object-cover grayscale-[0.2] hover:grayscale-0 transition-all"
            />
            {/* Overlay Stickers */}
            {stickers.map((s, idx) => (
              <div 
                key={idx}
                className="absolute w-8 h-8 pointer-events-none text-[#5D4037] opacity-80"
                style={{ left: `${s.x}%`, top: `${s.y}%`, transform: 'translate(-50%, -50%)' }}
                dangerouslySetInnerHTML={{ __html: s.svg }}
              />
            ))}
          </>
        )}
      </div>
      <div className="mt-4 p-3 w-full bg-white comic-border font-handwriting text-center min-h-[60px] flex items-center justify-center">
        {isLoading ? (
          <div className="h-4 w-3/4 bg-gray-100 rounded animate-pulse"></div>
        ) : (
          <p className="text-lg leading-tight">{panel.caption}</p>
        )}
      </div>
      
      {/* Panel Number Tag */}
      <div className="absolute -top-3 -left-3 bg-[#5D4037] text-white w-8 h-8 rounded-full flex items-center justify-center font-bold border-2 border-white shadow-md">
        {panel.id}
      </div>
    </div>
  );
};
