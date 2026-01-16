
import React from 'react';
import { ComicPanelData } from '../types.ts';

interface ComicPanelProps {
  panel: ComicPanelData;
  isLoading: boolean;
  stickers: { instanceId: string, id: string, x: number, y: number, svg: string }[];
  isSelected: boolean;
  onRemoveSticker: (instanceId: string) => void;
}

export const ComicPanel: React.FC<ComicPanelProps> = ({ panel, isLoading, stickers, isSelected, onRemoveSticker }) => {
  return (
    <div className={`relative flex flex-col items-center group transition-all duration-300 ${isSelected ? 'scale-105' : ''}`}>
      <div className={`w-full aspect-square bg-white comic-border relative overflow-hidden transition-all duration-300 ${isSelected ? 'active-panel-border' : 'hover:rotate-1'}`}>
        {isLoading ? (
          <div className="w-full h-full flex flex-col items-center justify-center bg-[#FAEDCD] p-4 text-center">
            <div className="w-10 h-10 border-4 border-[#D4A373] border-t-transparent rounded-full animate-spin mb-4"></div>
            <p className="font-handwriting text-base animate-pulse">正在為您構思第 {panel.id} 格...</p>
          </div>
        ) : (
          <>
            <img 
              src={panel.imageUrl} 
              alt={panel.caption} 
              className="w-full h-full object-cover"
            />
            {/* 疊加貼紙 */}
            {stickers.map((s) => (
              <div 
                key={s.instanceId}
                onClick={(e) => {
                  e.stopPropagation();
                  onRemoveSticker(s.instanceId);
                }}
                className="absolute w-10 h-10 cursor-pointer hover:scale-125 transition-transform text-[#5D4037] drop-shadow-md group/sticker"
                style={{ left: `${s.x}%`, top: `${s.y}%`, transform: 'translate(-50%, -50%)' }}
                title="點擊移除貼紙"
              >
                <div dangerouslySetInnerHTML={{ __html: s.svg }} className="opacity-80 group-hover/sticker:opacity-100" />
                <div className="absolute -top-2 -right-2 bg-red-500 text-white text-[10px] rounded-full w-4 h-4 items-center justify-center hidden group-hover/sticker:flex">✕</div>
              </div>
            ))}
          </>
        )}
      </div>
      <div className="mt-4 p-4 w-full bg-white comic-border font-handwriting text-center min-h-[70px] flex items-center justify-center">
        {isLoading ? (
          <div className="flex flex-col gap-2 w-full items-center">
            <div className="h-3 w-3/4 bg-gray-100 rounded animate-pulse"></div>
            <div className="h-3 w-1/2 bg-gray-100 rounded animate-pulse"></div>
          </div>
        ) : (
          <p className="text-lg leading-relaxed font-medium">{panel.caption}</p>
        )}
      </div>
      
      {/* 序號標記 */}
      <div className={`absolute -top-4 -left-4 w-10 h-10 rounded-full flex items-center justify-center font-bold border-2 border-white shadow-lg transition-colors ${isSelected ? 'bg-[#E0A96D] text-white scale-110' : 'bg-[#5D4037] text-white'}`}>
        {panel.id}
      </div>
    </div>
  );
};
