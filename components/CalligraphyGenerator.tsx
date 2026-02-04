
import React, { useState, useRef } from 'react';
import { Sparkles, Loader2, Download, Image as ImageIcon, Send, Upload, X, Box, Scroll, Moon, Brush, Layers } from 'lucide-react';
import { CalligraphyStyle, ImageSize, AspectRatio, GeneratedImage } from '../types';
import { GeminiService } from '../services/gemini';

const BACKGROUND_PRESETS = [
  { id: 'none', label: 'تلقائي', icon: <Sparkles size={16} />, prompt: '' },
  { id: 'parchment', label: 'ورق عتيق', icon: <Scroll size={16} />, prompt: 'A textured vintage yellowish parchment paper with subtle ink stains and burnt edges.' },
  { id: 'dark-marble', label: 'رخام ملكي', icon: <Layers size={16} />, prompt: 'Luxury dark charcoal marble with elegant gold and copper veins.' },
  { id: 'islamic', label: 'زخرفة هندسية', icon: <Box size={16} />, prompt: 'Subtle Islamic geometric patterns, blue and turquoise ceramic tiles (Zellij) background.' },
  { id: 'night', label: 'ليلية هادئة', icon: <Moon size={16} />, prompt: 'Deep navy blue night sky with soft moonlight and cosmic dust.' },
  { id: 'oil', label: 'لوحة زيتية', icon: <Brush size={16} />, prompt: 'Heavy oil painting texture with visible brush strokes and rich warm colors.' }
];

interface Props {
  onImageGenerated: (image: GeneratedImage) => void;
}

const CalligraphyGenerator: React.FC<Props> = ({ onImageGenerated }) => {
  const [text, setText] = useState('');
  const [style, setStyle] = useState<CalligraphyStyle>(CalligraphyStyle.THULUTH);
  const [size, setSize] = useState<ImageSize>('1K');
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('1:1');
  const [backgroundImage, setBackgroundImage] = useState<string | null>(null);
  const [selectedPreset, setSelectedPreset] = useState(BACKGROUND_PRESETS[0]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [resultImage, setResultImage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setBackgroundImage(reader.result as string);
        setSelectedPreset(BACKGROUND_PRESETS[0]); // Reset preset if manual image is uploaded
      };
      reader.readAsDataURL(file);
    }
  };

  const removeBackground = (e: React.MouseEvent) => {
    e.stopPropagation();
    setBackgroundImage(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleGenerate = async () => {
    if (!text.trim()) return;
    
    setIsGenerating(true);
    setError(null);
    try {
      const imageUrl = await GeminiService.generateCalligraphy(
        text, 
        style, 
        size, 
        aspectRatio, 
        backgroundImage || undefined,
        selectedPreset.id !== 'none' ? selectedPreset.prompt : undefined
      );
      setResultImage(imageUrl);
      onImageGenerated({
        id: Date.now().toString(),
        url: imageUrl,
        prompt: text,
        style,
        timestamp: Date.now(),
        model: 'gemini-3-pro-image-preview'
      });
    } catch (err: any) {
      console.error(err);
      if (err.message?.includes('entity was not found')) {
        setError("يبدو أن هناك مشكلة في مفتاح API المختار. يرجى إعادة اختياره.");
      } else {
        setError("عذراً، حدث خطأ أثناء توليد اللوحة. حاول مرة أخرى.");
      }
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="flex flex-col lg:flex-row gap-8 h-full">
      {/* Controls */}
      <div className="w-full lg:w-1/3 flex flex-col gap-6">
        <div className="bg-slate-900/50 border border-slate-800 p-6 rounded-3xl backdrop-blur-sm">
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <Sparkles className="text-amber-500" size={20} />
            أبدع لوحتك
          </h2>
          
          <div className="space-y-5">
            <div>
              <label className="block text-sm text-slate-400 mb-2 font-medium">العبارة المراد كتابتها</label>
              <textarea 
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="أدخل عبارة بالعربية (مثلاً: السلام عليكم، العلم نور...)"
                className="w-full h-24 bg-slate-950 border border-slate-700 rounded-xl p-4 focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500 outline-none transition-all resize-none font-amiri text-xl leading-relaxed"
              />
            </div>

            <div>
              <label className="block text-sm text-slate-400 mb-2 font-medium">نمط الخلفية</label>
              <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide no-scrollbar">
                {BACKGROUND_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    onClick={() => {
                      setSelectedPreset(preset);
                      setBackgroundImage(null);
                    }}
                    className={`flex flex-col items-center justify-center min-w-[80px] p-2 rounded-xl border transition-all ${selectedPreset.id === preset.id && !backgroundImage ? 'bg-amber-500/20 border-amber-500 text-amber-500' : 'bg-slate-950 border-slate-800 text-slate-500 hover:border-slate-600'}`}
                  >
                    {preset.icon}
                    <span className="text-[10px] mt-1 whitespace-nowrap">{preset.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-2">
              <label className="block text-sm text-slate-400 mb-2 font-medium">أو ارفع صورتك الخاصة</label>
              {!backgroundImage ? (
                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className="flex items-center justify-center gap-2 p-3 bg-slate-950 border border-dashed border-slate-700 rounded-xl text-slate-500 hover:border-amber-500 hover:text-amber-500 cursor-pointer transition-all text-xs"
                >
                  <Upload size={16} />
                  <span>رفع صورة من جهازك</span>
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    onChange={handleFileChange} 
                    className="hidden" 
                    accept="image/*" 
                  />
                </div>
              ) : (
                <div className="relative group rounded-xl overflow-hidden border border-amber-500">
                  <img src={backgroundImage} alt="Background Preview" className="w-full h-16 object-cover" />
                  <div className="absolute inset-0 bg-slate-950/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <button 
                      onClick={removeBackground}
                      className="bg-red-500 p-1.5 rounded-full text-white shadow-lg"
                    >
                      <X size={14} />
                    </button>
                  </div>
                  <div className="absolute bottom-0 right-0 bg-amber-500 text-slate-950 text-[10px] px-2 font-bold">صورة مخصصة</div>
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm text-slate-400 mb-2 font-medium">نوع الخط العربي</label>
              <div className="grid grid-cols-2 gap-2">
                {Object.values(CalligraphyStyle).map((s) => (
                  <button
                    key={s}
                    onClick={() => setStyle(s)}
                    className={`p-2 text-xs rounded-lg border transition-all ${style === s ? 'bg-amber-500 border-amber-500 text-slate-950 font-bold' : 'bg-slate-950 border-slate-700 text-slate-400 hover:border-slate-500'}`}
                  >
                    {s === CalligraphyStyle.THULUTH ? 'الثلث' : 
                     s === CalligraphyStyle.DIWANI ? 'الديواني' : 
                     s === CalligraphyStyle.KUFIC ? 'الكوفي' : 
                     s === CalligraphyStyle.NASKH ? 'النسخ' : 
                     s === CalligraphyStyle.MODERN ? 'تجريدي حديث' : 
                     'مغربي'}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-slate-400 mb-2 font-medium">الدقة</label>
                <select 
                  value={size}
                  onChange={(e) => setSize(e.target.value as ImageSize)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 outline-none focus:ring-1 focus:ring-amber-500 text-xs"
                >
                  <option value="1K">1K (عادي)</option>
                  <option value="2K">2K (عالي)</option>
                  <option value="4K">4K (فائق)</option>
                </select>
              </div>
              <div>
                <label className="block text-sm text-slate-400 mb-2 font-medium">الأبعاد</label>
                <select 
                  value={aspectRatio}
                  onChange={(e) => setAspectRatio(e.target.value as AspectRatio)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 outline-none focus:ring-1 focus:ring-amber-500 text-xs"
                >
                  <option value="1:1">1:1 مربع</option>
                  <option value="16:9">16:9 عرضي</option>
                  <option value="9:16">9:16 طولي</option>
                </select>
              </div>
            </div>

            <button
              onClick={handleGenerate}
              disabled={isGenerating || !text.trim()}
              className="w-full py-4 bg-amber-500 hover:bg-amber-400 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-bold rounded-xl transition-all flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20 active:scale-95"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="animate-spin" size={20} />
                  جاري التوليد...
                </>
              ) : (
                <>
                  <Send size={20} />
                  توليد اللوحة
                </>
              )}
            </button>

            {error && (
              <p className="text-red-400 text-xs bg-red-400/10 p-3 rounded-lg border border-red-400/20 text-center">
                {error}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Result Display */}
      <div className="flex-1 min-h-[500px] flex flex-col items-center justify-center bg-slate-900/30 rounded-3xl border-2 border-dashed border-slate-800 p-8 relative overflow-hidden">
        {isGenerating ? (
          <div className="flex flex-col items-center gap-4 animate-pulse z-10">
            <div className="w-16 h-16 rounded-full bg-amber-500/20 flex items-center justify-center">
              <Sparkles className="text-amber-500 w-8 h-8" />
            </div>
            <p className="text-slate-400 font-amiri text-lg">الذكاء الاصطناعي يرسم لوحتك الآن...</p>
          </div>
        ) : resultImage ? (
          <div className="relative group w-full h-full flex items-center justify-center z-10">
            <img 
              src={resultImage} 
              alt="Generated Calligraphy" 
              className="max-w-full max-h-[70vh] rounded-2xl shadow-2xl object-contain border border-slate-800"
            />
            <div className="absolute top-4 right-4 flex gap-2">
              <a 
                href={resultImage} 
                download="calligraphy.png"
                className="p-3 bg-amber-500 text-slate-950 rounded-full hover:bg-amber-400 transition-all shadow-xl"
              >
                <Download size={20} />
              </a>
            </div>
          </div>
        ) : (
          <div className="text-center z-10">
            <div className="w-20 h-20 bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-6">
              <ImageIcon className="text-slate-600 w-10 h-10" />
            </div>
            <p className="text-slate-500 text-lg">ستظهر لوحتك الفنية هنا</p>
          </div>
        )}
        
        {/* Background decorative elements */}
        <div className="absolute top-0 left-0 w-64 h-64 bg-amber-500/5 rounded-full -translate-x-1/2 -translate-y-1/2 blur-3xl"></div>
        <div className="absolute bottom-0 right-0 w-64 h-64 bg-amber-500/5 rounded-full translate-x-1/2 translate-y-1/2 blur-3xl"></div>
      </div>
    </div>
  );
};

export default CalligraphyGenerator;
