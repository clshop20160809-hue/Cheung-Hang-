
import React, { useState, useCallback } from 'react';
import { STICKERS } from './constants.tsx';
import { generateComicPlan, generatePanelImage } from './services/geminiService.ts';
import { ComicPanelData, Sticker, GenerationStep } from './types.ts';
import { ComicPanel } from './components/ComicPanel.tsx';
import { StickerItem } from './components/StickerItem.tsx';

const App: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [panels, setPanels] = useState<ComicPanelData[]>([]);
  const [generationStep, setGenerationStep] = useState<GenerationStep>({ status: 'idle', message: '' });
  const [panelStickers, setPanelStickers] = useState<Record<number, any[]>>({ 1: [], 2: [], 3: [], 4: [] });
  const [activePanel, setActivePanel] = useState<number | null>(null);

  const handleGenerate = async () => {
    if (!prompt.trim()) return;

    setGenerationStep({ status: 'planning', message: '正在深入了解您的感受，構思故事中...' });
    setPanels([]); 
    setPanelStickers({ 1: [], 2: [], 3: [], 4: [] });
    setActivePanel(null);

    try {
      const plan = await generateComicPlan(prompt);
      setGenerationStep({ status: 'drawing', message: '正在繪製漫畫，請給畫家一點點時間...' });

      const initialPanels: ComicPanelData[] = plan.map(p => ({
        id: p.id || 0,
        caption: p.caption || '',
        description: p.description || '',
        imageUrl: ''
      }));
      setPanels(initialPanels);

      const updatedPanels = [...initialPanels];
      for (let i = 0; i < updatedPanels.length; i++) {
        try {
          const imageUrl = await generatePanelImage(updatedPanels[i].description);
          updatedPanels[i].imageUrl = imageUrl;
          setPanels([...updatedPanels]);
        } catch (imgError) {
          console.error(`Panel ${i+1} drawing failed`, imgError);
        }
      }

      setGenerationStep({ status: 'completed', message: '故事繪製完成！您可以點擊分鏡框來添加裝飾喔。' });
    } catch (error: any) {
      console.error(error);
      setGenerationStep({ status: 'error', message: error.message || '連線似乎有點不穩，請再試一次。' });
    }
  };

  const addSticker = useCallback((sticker: Sticker) => {
    if (activePanel === null) {
      alert("💡 小撇步：請先點擊下方的漫畫框（選取後會變大），再點選貼紙來裝飾喔！");
      return;
    }

    const instanceId = `${sticker.id}-${Date.now()}`;
    const randomX = 20 + Math.random() * 60;
    const randomY = 20 + Math.random() * 60;

    setPanelStickers(prev => ({
      ...prev,
      [activePanel]: [...(prev[activePanel] || []), { 
        instanceId,
        id: sticker.id, 
        svg: sticker.svg, 
        x: randomX, 
        y: randomY 
      }]
    }));
  }, [activePanel]);

  const removeSticker = (instanceId: string) => {
    if (!activePanel) return;
    setPanelStickers(prev => ({
      ...prev,
      [activePanel]: prev[activePanel].filter(s => s.instanceId !== instanceId)
    }));
  };

  const handleClear = () => {
    if (confirm("確定要清除目前所有的內容重新開始嗎？")) {
      setPanels([]);
      setPrompt('');
      setGenerationStep({ status: 'idle', message: '' });
      setPanelStickers({ 1: [], 2: [], 3: [], 4: [] });
      setActivePanel(null);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen pb-24 px-4 md:px-8 max-w-6xl mx-auto">
      {/* 標題區 */}
      <header className="py-12 text-center no-print">
        <h1 className="text-5xl md:text-7xl font-bold text-[#5D4037] mb-4 font-handwriting tracking-tight">心靈畫布</h1>
        <p className="text-xl text-[#8D6E63] italic font-handwriting">傾聽內心的聲音，畫出專屬於您的療癒篇章。</p>
      </header>

      {/* 輸入區 */}
      <div className="bg-white p-6 md:p-10 rounded-3xl shadow-xl comic-border mb-12 warm-gradient no-print">
        <h2 className="text-2xl font-bold mb-4 font-handwriting flex items-center gap-2">
          <span>✍️</span> 您現在在想什麼？
        </h2>
        <div className="flex flex-col gap-4">
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="例如：今天雖然下雨了，但我煮了一杯好喝的咖啡，感覺心情平靜了一些..."
            className="w-full p-5 rounded-2xl border-2 border-[#D4A373] focus:ring-4 focus:ring-[#FAEDCD] outline-none text-lg resize-none min-h-[120px] transition-all"
          />
          <div className="flex justify-end gap-3">
            {panels.length > 0 && (
              <button 
                onClick={handleClear}
                className="px-6 py-3 rounded-xl border-2 border-[#D4A373] text-[#5D4037] font-bold hover:bg-white/50 transition-all"
              >
                清除重新開始
              </button>
            )}
            <button
              onClick={handleGenerate}
              disabled={generationStep.status === 'planning' || generationStep.status === 'drawing'}
              className="bg-[#5D4037] text-white px-10 py-4 rounded-2xl font-bold text-xl hover:bg-[#4E342E] hover:scale-105 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
            >
              {generationStep.status === 'planning' || generationStep.status === 'drawing' ? '故事生成中...' : '開始創作故事'}
            </button>
          </div>
        </div>
        {generationStep.message && (
          <div className={`mt-6 p-4 rounded-xl border-l-4 font-handwriting text-lg ${generationStep.status === 'error' ? 'bg-red-50 border-red-400 text-red-700' : 'bg-white/40 border-[#D4A373] text-[#5D4037]'}`}>
            ✨ {generationStep.message}
          </div>
        )}
      </div>

      {/* 漫畫展示區 */}
      {panels.length > 0 && (
        <div className="space-y-12 animate-in fade-in slide-in-from-bottom-8 duration-700">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-16">
            {panels.map((panel) => (
              <div 
                key={panel.id} 
                onClick={() => setActivePanel(panel.id)}
                className="relative"
              >
                <ComicPanel 
                  panel={panel} 
                  isLoading={!panel.imageUrl} 
                  stickers={panelStickers[panel.id] || []}
                  isSelected={activePanel === panel.id}
                  onRemoveSticker={removeSticker}
                />
              </div>
            ))}
          </div>

          <div className="flex justify-center no-print">
            <button 
              onClick={handlePrint}
              className="bg-[#D4A373] text-white px-8 py-3 rounded-full font-bold shadow-md hover:bg-[#C29262] transition-colors flex items-center gap-2"
            >
              <span>🖼️</span> 儲存為圖片 / 列印漫畫
            </button>
          </div>

          {/* 裝飾工具列 */}
          <div className="fixed bottom-8 left-1/2 transform -translate-x-1/2 bg-white/95 backdrop-blur-md px-8 py-5 rounded-full shadow-2xl border-2 border-[#D4A373] z-50 flex items-center gap-6 no-print max-w-[95vw] overflow-x-auto">
            <div className="hidden sm:block text-[#5D4037] whitespace-nowrap">
              <p className="font-bold font-handwriting text-lg leading-tight">裝飾空間</p>
              <p className="text-xs opacity-60">點擊分鏡框後加貼紙</p>
            </div>
            <div className="h-10 w-[1px] bg-gray-200 hidden sm:block"></div>
            <div className="flex gap-4">
              {STICKERS.map(s => (
                <StickerItem key={s.id} sticker={s} onAdd={addSticker} />
              ))}
            </div>
            {activePanel && (
              <div className="ml-2 pl-4 border-l border-gray-200 animate-in fade-in zoom-in">
                <span className="text-sm font-bold bg-[#5D4037] text-white px-3 py-1.5 rounded-full whitespace-nowrap">
                  編輯中：第 {activePanel} 格
                </span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 頁尾 */}
      <footer className="mt-32 text-center text-[#8D6E63] space-y-6 no-print">
        <p className="font-handwriting text-xl tracking-wide opacity-80">「每一種感受都值得被溫柔對待，每一段故事都有其光芒。」</p>
        <div className="flex justify-center gap-8">
          <div className="w-14 h-14 bg-white rounded-full flex items-center justify-center border-2 border-[#FAEDCD] animate-float shadow-sm text-2xl">☁️</div>
          <div className="w-14 h-14 bg-white rounded-full flex items-center justify-center border-2 border-[#FAEDCD] animate-float shadow-sm text-2xl" style={{ animationDelay: '0.5s' }}>🌱</div>
          <div className="w-14 h-14 bg-white rounded-full flex items-center justify-center border-2 border-[#FAEDCD] animate-float shadow-sm text-2xl" style={{ animationDelay: '1s' }}>🎨</div>
        </div>
        <p className="text-sm pt-8 opacity-40">SoulCanvas © 2025 • 心靈療癒空間</p>
      </footer>
    </div>
  );
};

export default App;
