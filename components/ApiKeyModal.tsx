
import React from 'react';
import { Key, ExternalLink, ShieldAlert } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSelect: () => void;
}

const ApiKeyModal: React.FC<Props> = ({ isOpen, onClose, onSelect }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-md" onClick={onClose}></div>
      <div className="relative bg-slate-900 border border-slate-800 w-full max-w-md rounded-3xl p-8 shadow-2xl animate-in fade-in zoom-in duration-300">
        <div className="w-16 h-16 bg-amber-500/10 rounded-2xl flex items-center justify-center mx-auto mb-6">
          <Key className="text-amber-500 w-8 h-8" />
        </div>
        
        <h3 className="text-2xl font-bold text-center mb-2">مفتاح API مطلوب</h3>
        <p className="text-slate-400 text-center mb-8 leading-relaxed">
          يتطلب نموذج <span className="text-amber-500 font-bold">Gemini 3 Pro</span> اختيار مفتاح API خاص بك من مشروع مدفوع لتوليد الصور بجودة عالية (1K, 2K, 4K).
        </p>

        <div className="space-y-4">
          <button 
            onClick={onSelect}
            className="w-full py-4 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl transition-all shadow-lg shadow-amber-500/20"
          >
            اختيار مفتاح API
          </button>
          
          <a 
            href="https://ai.google.dev/gemini-api/docs/billing" 
            target="_blank" 
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 text-sm text-slate-400 hover:text-amber-500 transition-colors py-2"
          >
            كيفية تفعيل الفوترة <ExternalLink size={14} />
          </a>
        </div>

        <div className="mt-8 pt-6 border-t border-slate-800 flex items-start gap-3">
          <ShieldAlert className="text-slate-600 shrink-0" size={18} />
          <p className="text-xs text-slate-500 leading-relaxed italic">
            سيتم حفظ اختيارك محلياً لضمان تجربة سلسة. نحن لا نقوم بتخزين مفاتيحك على خوادم خارجية.
          </p>
        </div>
      </div>
    </div>
  );
};

export default ApiKeyModal;
