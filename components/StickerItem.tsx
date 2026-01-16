
import React from 'react';
import { Sticker } from '../types';

interface StickerItemProps {
  sticker: Sticker;
  onAdd: (sticker: Sticker) => void;
}

export const StickerItem: React.FC<StickerItemProps> = ({ sticker, onAdd }) => {
  return (
    <button
      onClick={() => onAdd(sticker)}
      className="p-3 bg-white rounded-full border-2 border-[#D4A373] hover:bg-[#FAEDCD] transition-all hover:scale-110 flex items-center justify-center text-[#5D4037]"
      title={sticker.name}
    >
      <div 
        className="w-8 h-8" 
        dangerouslySetInnerHTML={{ __html: sticker.svg }} 
      />
    </button>
  );
};
