import { X, CheckCircle2, QrCode } from "lucide-react";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useLanguage } from "@/lib/LanguageContext";

interface KHQRModalProps {
  khqrImage: string;
  amount: number;
  onClose: () => void;
  onPaymentReceived: () => void;
}

export default function KHQRModal({ khqrImage, amount, onClose, onPaymentReceived }: KHQRModalProps) {
  const { t } = useLanguage();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-white rounded-3xl w-full max-w-sm shadow-2xl overflow-hidden flex flex-col animate-in fade-in zoom-in duration-200">
        
        {/* Header */}
        <div className="bg-[#111111] p-5 flex justify-between items-center text-white">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center backdrop-blur-md">
              <QrCode size={20} className="text-white" />
            </div>
            <div>
              <h2 className="text-lg font-black tracking-tight leading-none mb-1">{t("KHQR Payment")}</h2>
              <p className="text-[10px] text-white/60 font-bold uppercase tracking-widest">{t("Scan to Pay")}</p>
            </div>
          </div>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-full bg-white/10 text-white/60 hover:text-white hover:bg-white/20 transition-colors">
            <X size={16} />
          </button>
        </div>

        {/* Amount Box */}
        <div className="px-6 pt-6 pb-2 text-center">
          <p className="text-sm font-bold text-zinc-500 mb-1">{t("Total Amount Due")}</p>
          <div className="text-4xl font-black text-rose-500">${amount.toFixed(2)}</div>
        </div>

        {/* QR Code */}
        <div className="p-6 pt-4 flex flex-col items-center">
          <div className="bg-zinc-50 p-4 rounded-3xl border-2 border-dashed border-zinc-200 w-full max-w-[280px] aspect-square flex items-center justify-center mb-6 shadow-inner relative overflow-hidden group">
            <img 
              src={`http://localhost:5001${khqrImage}`} 
              alt="KHQR"
              className="w-full h-full object-contain rounded-2xl relative z-10"
            />
          </div>
          
          <div className="w-full space-y-3">
            <button 
              onClick={onPaymentReceived}
              className="w-full bg-emerald-500 hover:bg-emerald-600 text-white py-4 rounded-2xl font-black text-lg transition-colors flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/25 group"
            >
              <CheckCircle2 size={24} className="group-hover:scale-110 transition-transform" />
              {t("Payment Received")}
            </button>
            <button 
              onClick={onClose}
              className="w-full bg-white border border-zinc-200 hover:bg-zinc-50 text-zinc-600 py-3 rounded-2xl font-bold transition-colors"
            >
              {t("Cancel Payment")}
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
