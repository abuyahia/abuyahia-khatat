
import React, { useState, useEffect, useCallback } from 'react';
import { 
  Palette, 
  Image as ImageIcon, 
  History, 
  Wand2, 
  Layers, 
  Download, 
  Trash2, 
  Settings,
  ChevronLeft,
  ChevronRight,
  Info,
  Key
} from 'lucide-react';
import { CalligraphyStyle, ImageSize, AspectRatio, GeneratedImage, GenerationConfig } from './types';
import { GeminiService } from './services/gemini';
import CalligraphyGenerator from './components/CalligraphyGenerator';
import ImageEditor from './components/ImageEditor';
import ApiKeyModal from './components/ApiKeyModal';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'generate' | 'edit' | 'history'>('generate');
  const [history, setHistory] = useState<GeneratedImage[]>([]);
  const [hasApiKey, setHasApiKey] = useState<boolean>(false);
  const [isApiKeyModalOpen, setIsApiKeyModalOpen] = useState<boolean>(false);

  // Check if API key has been selected (needed for Gemini 3 Pro Image)
  useEffect(() => {
    const checkKey = async () => {
      if (window.aistudio?.hasSelectedApiKey) {
        const selected = await window.aistudio.hasSelectedApiKey();
        setHasApiKey(selected);
        if (!selected) setIsApiKeyModalOpen(true);
      } else {
        // Fallback for environment variables during dev
        setHasApiKey(!!process.env.API_KEY);
      }
    };
    checkKey();
  }, []);

  const addToHistory = (image: GeneratedImage) => {
    setHistory(prev => [image, ...prev]);
  };

  const handleOpenKeySelection = async () => {
    if (window.aistudio?.openSelectKey) {
      await window.aistudio.openSelectKey();
      setHasApiKey(true);
      setIsApiKeyModalOpen(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 selection:bg-amber-500/30">
      {/* Sidebar / Navigation */}
      <div className="flex flex-col md:flex-row min-h-screen">
        <nav className="w-full md:w-64 bg-slate-900 border-l border-slate-800 p-6 flex flex-col gap-8 shrink-0">
          <div className="flex items-center gap-3 px-2">
            <div className="w-10 h-10 bg-amber-500 rounded-xl flex items-center justify-center shadow-lg shadow-amber-500/20">
              <Palette className="text-slate-950 w-6 h-6" />
            </div>
            <h1 className="text-2xl font-bold font-kufi bg-gradient-to-l from-amber-200 to-amber-500 bg-clip-text text-transparent">
              خـطّـاط
            </h1>
          </div>

          <div className="flex flex-col gap-2">
            <button 
              onClick={() => setActiveTab('generate')}
              className={`flex items-center gap-3 p-3 rounded-lg transition-all ${activeTab === 'generate' ? 'bg-amber-500/10 text-amber-500 font-semibold border-r-4 border-amber-500' : 'hover:bg-slate-800 text-slate-400'}`}
            >
              <Wand2 size={20} />
              <span className="font-medium">توليد لوحة</span>
            </button>
            <button 
              onClick={() => setActiveTab('edit')}
              className={`flex items-center gap-3 p-3 rounded-lg transition-all ${activeTab === 'edit' ? 'bg-amber-500/10 text-amber-500 font-semibold border-r-4 border-amber-500' : 'hover:bg-slate-800 text-slate-400'}`}
            >
              <Layers size={20} />
              <span className="font-medium">تعديل فني</span>
            </button>
            <button 
              onClick={() => setActiveTab('history')}
              className={`flex items-center gap-3 p-3 rounded-lg transition-all ${activeTab === 'history' ? 'bg-amber-500/10 text-amber-500 font-semibold border-r-4 border-amber-500' : 'hover:bg-slate-800 text-slate-400'}`}
            >
              <History size={20} />
              <span className="font-medium">المعرض</span>
            </button>
          </div>

          <div className="mt-auto pt-6 border-t border-slate-800 flex flex-col gap-4">
            {!hasApiKey && (
              <button 
                onClick={handleOpenKeySelection}
                className="flex items-center gap-2 p-3 text-sm rounded-lg bg-amber-600/20 text-amber-500 hover:bg-amber-600/30 transition-all border border-amber-600/30"
              >
                <Key size={16} />
                تفعيل المفتاح (API Key)
              </button>
            )}
            <div className="flex items-center gap-2 p-3 text-sm text-slate-500 italic font-amiri text-center leading-relaxed">
              "الخط الحسن يزيد الحق وضوحاً"
            </div>
          </div>
        </nav>

        {/* Main Content Area */}
        <main className="flex-1 p-4 md:p-8 lg:p-12 overflow-y-auto">
          <div className="max-w-6xl mx-auto h-full">
            {activeTab === 'generate' && (
              <CalligraphyGenerator onImageGenerated={addToHistory} />
            )}
            {activeTab === 'edit' && (
              <ImageEditor />
            )}
            {activeTab === 'history' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 animate-fadeIn">
                {history.length === 0 ? (
                  <div className="col-span-full flex flex-col items-center justify-center py-20 text-slate-500">
                    <ImageIcon size={64} className="mb-4 opacity-20" />
                    <p className="text-xl">لم تقم بتوليد أي صور بعد</p>
                  </div>
                ) : (
                  history.map((img) => (
                    <div key={img.id} className="group relative bg-slate-900 rounded-2xl overflow-hidden border border-slate-800 transition-all hover:scale-[1.02] hover:shadow-2xl hover:shadow-amber-500/10">
                      <img src={img.url} alt={img.prompt} className="w-full aspect-square object-cover" />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent opacity-0 group-hover:opacity-100 transition-opacity p-4 flex flex-col justify-end">
                        <p className="text-sm font-amiri line-clamp-2 mb-2">{img.prompt}</p>
                        <div className="flex gap-2">
                          <a 
                            href={img.url} 
                            download={`khattat-${img.id}.png`}
                            className="p-2 bg-amber-500 rounded-lg text-slate-950 hover:bg-amber-400 transition-colors"
                          >
                            <Download size={18} />
                          </a>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </main>
      </div>

      <ApiKeyModal 
        isOpen={isApiKeyModalOpen} 
        onClose={() => setIsApiKeyModalOpen(false)} 
        onSelect={handleOpenKeySelection} 
      />
    </div>
  );
};

export default App;
