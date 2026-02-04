
import React, { useState, useRef } from 'react';
import { Upload, Loader2, Wand2, Download, Image as ImageIcon, RotateCcw } from 'lucide-react';
import { GeminiService } from '../services/gemini';

const ImageEditor: React.FC = () => {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [editedImage, setEditedImage] = useState<string | null>(null);
  const [prompt, setPrompt] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage(reader.result as string);
        setEditedImage(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleEdit = async () => {
    if (!selectedImage || !prompt.trim()) return;

    setIsProcessing(true);
    setError(null);
    try {
      const result = await GeminiService.editImage(selectedImage, prompt);
      setEditedImage(result);
    } catch (err) {
      console.error(err);
      setError("حدث خطأ أثناء تعديل الصورة. يرجى التأكد من حجم الصورة ومحاولة وصف بسيط.");
    } finally {
      setIsProcessing(false);
    }
  };

  const reset = () => {
    setSelectedImage(null);
    setEditedImage(null);
    setPrompt('');
    setError(null);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-fadeIn">
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-bold font-kufi">المحرّر الذكي</h2>
        <p className="text-slate-400">ارفع لوحة أو صورة وأضف لمساتك الفنية بالذكاء الاصطناعي</p>
      </div>

      {!selectedImage ? (
        <div 
          onClick={() => fileInputRef.current?.click()}
          className="border-2 border-dashed border-slate-800 rounded-3xl p-16 flex flex-col items-center gap-6 cursor-pointer hover:border-amber-500/50 hover:bg-slate-900/50 transition-all group"
        >
          <div className="w-20 h-20 bg-slate-900 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
            <Upload className="text-amber-500 w-10 h-10" />
          </div>
          <div className="text-center">
            <p className="text-xl font-medium mb-1">اضغط لرفع صورة</p>
            <p className="text-slate-500 text-sm">PNG, JPG تصل إلى 5 ميجابايت</p>
          </div>
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileChange} 
            className="hidden" 
            accept="image/*" 
          />
        </div>
      ) : (
        <div className="flex flex-col md:flex-row gap-8">
          {/* Comparison / Display */}
          <div className="flex-1 flex flex-col gap-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">الأصلية</p>
                <div className="aspect-square bg-slate-900 rounded-2xl overflow-hidden border border-slate-800">
                  <img src={selectedImage} alt="Original" className="w-full h-full object-contain" />
                </div>
              </div>
              <div className="space-y-2">
                <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">النتيجة المعدلة</p>
                <div className="aspect-square bg-slate-900 rounded-2xl overflow-hidden border border-slate-800 flex items-center justify-center relative">
                  {isProcessing ? (
                    <div className="flex flex-col items-center gap-2">
                      <Loader2 className="animate-spin text-amber-500" size={32} />
                      <p className="text-xs text-slate-500">جاري المعالجة...</p>
                    </div>
                  ) : editedImage ? (
                    <img src={editedImage} alt="Edited" className="w-full h-full object-contain" />
                  ) : (
                    <div className="text-slate-700">تنتظر أوامرك...</div>
                  )}
                </div>
              </div>
            </div>
            
            <div className="flex gap-4">
              <button 
                onClick={reset}
                className="flex items-center gap-2 px-6 py-3 rounded-xl bg-slate-900 border border-slate-800 hover:bg-slate-800 transition-all"
              >
                <RotateCcw size={18} />
                تغيير الصورة
              </button>
              {editedImage && (
                <a 
                  href={editedImage} 
                  download="edited-art.png"
                  className="flex items-center gap-2 px-6 py-3 rounded-xl bg-amber-500 text-slate-950 font-bold hover:bg-amber-400 transition-all ml-auto"
                >
                  <Download size={18} />
                  تحميل النتيجة
                </a>
              )}
            </div>
          </div>

          {/* Controls */}
          <div className="w-full md:w-80 space-y-4">
            <div className="bg-slate-900 border border-slate-800 p-6 rounded-3xl space-y-4">
              <div>
                <label className="block text-sm text-slate-400 mb-2">أدخل أمر التعديل</label>
                <textarea 
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="مثال: أضف تأثيراً عتيقاً (Retro)، حوّلها إلى لوحة زيتية، أضف بريقاً ذهبياً..."
                  className="w-full h-40 bg-slate-950 border border-slate-700 rounded-xl p-4 outline-none focus:ring-2 focus:ring-amber-500/50 transition-all font-amiri text-lg"
                />
              </div>
              
              <button
                onClick={handleEdit}
                disabled={isProcessing || !prompt.trim()}
                className="w-full py-4 bg-amber-500 hover:bg-amber-400 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-bold rounded-xl transition-all flex items-center justify-center gap-2"
              >
                {isProcessing ? (
                  <Loader2 className="animate-spin" size={20} />
                ) : (
                  <Wand2 size={20} />
                )}
                تعديل ذكي
              </button>

              {error && (
                <p className="text-red-400 text-xs text-center">{error}</p>
              )}
            </div>

            <div className="bg-amber-500/5 border border-amber-500/10 p-4 rounded-2xl flex items-start gap-3">
              <ImageIcon className="text-amber-500 shrink-0" size={18} />
              <p className="text-xs text-slate-400 leading-relaxed">
                <span className="text-amber-500 font-bold">نصيحة:</span> عبّر عن التعديلات المطلوبة بدقة للحصول على أفضل النتائج، مثل "اجعل الإضاءة درامية" أو "حوّل الخلفية إلى سماء ليلية".
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ImageEditor;
