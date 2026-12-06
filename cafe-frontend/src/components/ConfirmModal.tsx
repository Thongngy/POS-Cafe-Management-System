import { X } from "lucide-react";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

interface ConfirmModalProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  onConfirm: () => void;
  onCancel: () => void;
  isDestructive?: boolean;
}

export default function ConfirmModal({
  isOpen,
  title,
  message,
  confirmText = "Confirm",
  cancelText = "Cancel",
  onConfirm,
  onCancel,
  isDestructive = true
}: ConfirmModalProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!isOpen || !mounted) return null;

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl w-full max-w-sm shadow-2xl overflow-hidden flex flex-col animate-in zoom-in-95 duration-200">
        
        <div className="p-6 pb-2 flex justify-between items-start">
          <h2 className="text-xl font-black text-zinc-900 tracking-tight">{title}</h2>
          <button 
            onClick={onCancel}
            className="w-8 h-8 flex items-center justify-center rounded-full bg-zinc-100 text-zinc-400 hover:text-zinc-900 hover:bg-zinc-200 transition-colors"
          >
            <X size={16} />
          </button>
        </div>

        <div className="p-6 pt-2 text-zinc-500 font-medium">
          {message}
        </div>

        <div className="p-4 border-t border-zinc-100 bg-zinc-50/50 flex gap-3">
          <button 
            onClick={onCancel}
            className="flex-1 py-3 px-4 bg-white border border-zinc-200 text-zinc-600 font-bold rounded-xl hover:bg-zinc-50 transition-colors"
          >
            {cancelText}
          </button>
          <button 
            onClick={onConfirm}
            className={`flex-1 py-3 px-4 text-white font-bold rounded-xl transition-colors ${
              isDestructive 
                ? "bg-rose-500 hover:bg-rose-600 shadow-lg shadow-rose-500/20" 
                : "bg-teal-500 hover:bg-teal-600 shadow-lg shadow-teal-500/20"
            }`}
          >
            {confirmText}
          </button>
        </div>
        
      </div>
    </div>,
    document.body
  );
}
