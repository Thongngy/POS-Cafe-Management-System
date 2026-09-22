import { QRCodeSVG } from 'qrcode.react';

interface ABAPayWayModalProps {
  qrString: string;
  amount: number;
  merchantName?: string;
  onClose: () => void;
}

export default function ABAPayWayModal({ qrString, amount, merchantName = "Coffee Khlaing", onClose }: ABAPayWayModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
      <div className="flex flex-col items-center">
        
        {/* ABA PAY Top Logo */}
        <div className="flex items-center gap-1 mb-6 drop-shadow-md">
          <span className="text-[#00597A] font-black text-[42px] tracking-tighter">ABA</span>
          <span className="text-[#E82329] font-black text-[42px] translate-y-[-8px] mx-1">'</span>
          <span className="text-[#00B3E4] font-black text-[42px] tracking-tighter leading-none">PAY</span>
        </div>

        {/* Main Card */}
        <div className="bg-white rounded-[24px] w-[320px] shadow-2xl overflow-hidden flex flex-col relative">
          
          {/* Red KHQR Header */}
          <div className="relative bg-[#E82329] h-[56px] flex items-center justify-center">
            <div className="text-white font-bold tracking-widest text-xl flex items-center gap-1">
              KH<span className="border border-white px-1 rounded-sm text-[11px] leading-tight mt-0.5">QR</span>
            </div>
            {/* Diagonal cut bottom right */}
            <div className="absolute bottom-0 right-0 w-0 h-0 border-b-[24px] border-l-[24px] border-b-white border-l-transparent"></div>
          </div>

          {/* Merchant Details */}
          <div className="px-6 pt-5 pb-4 text-left bg-white">
            <p className="text-zinc-800 text-[14px] mb-1">{merchantName}</p>
            <p className="text-[28px] text-black tracking-tight">$ {amount.toFixed(2)}</p>
          </div>

          {/* Dashed line */}
          <div className="w-full h-0 border-t-[1.5px] border-dashed border-zinc-200"></div>

          {/* QR Code */}
          <div className="p-6 flex justify-center pb-8 bg-white relative">
            <div className="relative flex items-center justify-center">
              <QRCodeSVG value={qrString} size={220} />
              
              {/* Custom KHQR Red Center Logo */}
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="w-14 h-14 bg-white rounded-full flex items-center justify-center">
                  <div className="w-[44px] h-[44px] bg-[#E82329] rounded-full flex items-center justify-center text-white">
                    <div className="border-[2px] border-white w-5 h-5 rounded-sm"></div>
                  </div>
                </div>
              </div>
            </div>
          </div>

        </div>

        {/* Cancel Button underneath */}
        <button
          onClick={onClose}
          className="mt-8 px-6 py-2.5 rounded-full bg-white/20 hover:bg-white/30 text-white font-bold text-sm backdrop-blur-md transition-all shadow-sm"
        >
          Cancel Payment
        </button>
        
      </div>
    </div>
  );
}
