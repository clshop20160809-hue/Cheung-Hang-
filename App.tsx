
import React, { useState, useCallback } from 'react';
import { STICKERS, COLORS } from './constants';
import { generateComicPlan, generatePanelImage } from './services/geminiService';
import { ComicPanelData, Sticker, GenerationStep } from './types';
import { ComicPanel } from './components/ComicPanel';
import { StickerItem } from './components/StickerItem';

const App: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [panels, setPanels] = useState<ComicPanelData[]>([]);
  const [generationStep, setGenerationStep] = useState<GenerationStep>({ status: 'idle', message: '' });
  const [panelStickers, setPanelStickers] = useState<Record<number, any[]>>({ 1: [], 2: [], 3: [], 4: [] });
  const [activePanel, setActivePanel] = useState<number | null>(null);

  const handleGenerate = async () => {
    if (!prompt.trim()) return;

    setGenerationStep({ status: 'planning', message: '正在為您的故事收集靈感...' });
    setPanels([]); // Clear previous
    setPanelStickers({ 1: [], 2: [], 3: [], 4: [] });

    try {
      const plan = await generateComicPlan(prompt);
      setGenerationStep({ status: 'drawing', message: '正在繪製漫畫分鏡，請稍候...' });

      // Initialize panels with loading states
      const initialPanels: ComicPanelData[] = plan.map(p => ({
        id: p.id || 0,
        caption: p.caption || '',
        description: p.description || '',
        imageUrl: ''
      }));
      setPanels(initialPanels);

      // Generate images one by one or in parallel
      const updatedPanels = [...initialPanels];
      for (let i = 0; i < updatedPanels.length; i++) {
        const imageUrl = await generatePanelImage(updatedPanels[i].description);
        updatedPanels[i].imageUrl = imageUrl;
        setPanels([...updatedPanels]);
      }

      setGenerationStep({ status: 'completed', message: '您的故事已經準備好了！' });
    } catch (error: any) {
      console.error(error);
      setGenerationStep({ status: 'error', message: error.message || '發生了一些錯誤，請再試一次。' });
    }
  };

  const addSticker = useCallback((sticker: Sticker) => {
    if (activePanel === null) {
      alert("請先點擊一個分鏡框，選擇要添加裝飾的位置！");
      return;
    }

    const randomX = 10 + Math.random() * 80;
    const randomY = 10 + Math.random() * 80;

    setPanelStickers(prev => ({
      ...prev,
      [activePanel]: [...(prev[activePanel] || []), { 
        id: sticker.id, 
        svg: sticker.svg, 
        x: randomX, 
        y: randomY 
      }]
    }));
  }, [activePanel]);

  return (
    <div className="min-h-screen pb-12 px-4 md:px-8 max-w-6xl mx-auto">
      {/* Header */}
      <header className="py-12 text-center">
        <h1 className="text-5xl md:text-6xl font-bold text-[#5D4037] mb-4 font-handwriting">心靈畫布</h1>
        <p className="text-xl text-[#8D6E63] italic font-handwriting">將您的心情轉化為溫暖的四格故事。</p>
      </header>

      {/* Input Section */}
      <div className="bg-white p-8 rounded-3xl shadow-xl comic-border mb-12 warm-gradient">
        <h2 className="text-2xl font-bold mb-4 font-handwriting">今天的心情如何？</h2>
        <div className="flex flex-col md:flex-row gap-4">
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="例如：我今天覺得有點壓力，但我發現了一朵漂亮的小花..."
            className="flex-grow p-4 rounded-2xl border-2 border-[#D4A373] focus:ring-4 focus:ring-[#FAEDCD] outline-none text-lg resize-none min-h-[100px]"
          />
          <button
            onClick={handleGenerate}
            disabled={generationStep.status === 'planning' || generationStep.status === 'drawing'}
            className="bg-[#5D4037] text-white px-8 py-4 rounded-2xl font-bold text-xl hover:bg-[#4E342E] transition-all disabled:opacity-50 disabled:cursor-not-allowed h-fit self-end shadow-lg"
          >
            {generationStep.status === 'planning' || generationStep.status === 'drawing' ? '生成中...' : '開始創作'}
          </button>
        </div>
        {generationStep.message && (
          <p className={`mt-4 font-handwriting text-lg ${generationStep.status === 'error' ? 'text-red-500' : 'text-[#5D4037]'}`}>
            ✨ {generationStep.message}
          </p>
        )}
      </div>

      {/* Main Comic Area */}
      {panels.length > 0 && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12">
            {panels.map((panel) => (
              <div 
                key={panel.id} 
                onClick={() => setActivePanel(panel.id)}
                className={`cursor-pointer transition-all ${activePanel === panel.id ? 'ring-4 ring-[#D4A373] rounded-xl' : ''}`}
              >
                <ComicPanel 
                  panel={panel} 
                  isLoading={!panel.imageUrl} 
                  stickers={panelStickers[panel.id] || []}
                />
              </div>
            ))}
          </div>

          {/* Decoration Bar */}
          <div className="fixed bottom-6 left-1/2 transform -translate-x-1/2 bg-white/90 backdrop-blur-md px-6 py-4 rounded-full shadow-2xl border-2 border-[#D4A373] z-50 flex items-center gap-4">
            <span className="hidden md:inline font-handwriting font-bold mr-2">裝飾：</span>
            <div className="flex gap-3">
              {STICKERS.map(s => (
                <StickerItem key={s.id} sticker={s} onAdd={addSticker} />
              ))}
            </div>
            {activePanel && (
              <div className="ml-4 pl-4 border-l border-gray-300">
                <span className="text-sm font-bold bg-[#D4A373] text-white px-2 py-1 rounded">已選擇第 {activePanel} 格</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Footer / Info */}
      <footer className="mt-24 text-center text-[#8D6E63] space-y-4">
        <p className="font-handwriting text-lg">「每一種感受都是有意義的，每一個故事都值得被看見。」</p>
        <div className="flex justify-center gap-6">
          <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center border-2 border-[#FAEDCD] animate-float">☁️</div>
          <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center border-2 border-[#FAEDCD] animate-float" style={{ animationDelay: '0.5s' }}>🌱</div>
          <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center border-2 border-[#FAEDCD] animate-float" style={{ animationDelay: '1s' }}>🎨</div>
        </div>
      </footer>
    </div>
  );
};

export default App;
