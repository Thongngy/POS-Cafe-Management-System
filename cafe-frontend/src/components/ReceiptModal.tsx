import { X, Send, Download, Printer, ChevronDown } from "lucide-react";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useLanguage } from "@/lib/LanguageContext";
import api from "@/lib/api";
import { Wifi } from "lucide-react";

export default function ReceiptModal({ order, onClose }: { order: any; onClose: () => void }) {
  const { t } = useLanguage();
  const [mounted, setMounted] = useState(false);
  const [wifiNetworks, setWifiNetworks] = useState<any[]>([]);

  useEffect(() => {
    setMounted(true);

    // Fetch Wi-Fi settings
    const fetchWifi = async () => {
      try {
        const res = await api.get('/wifi');
        setWifiNetworks(res.data);
      } catch (err) {
        console.error("Failed to fetch wifi for receipt", err);
      }
    };
    fetchWifi();
  }, []);

  if (!order || !mounted) return null;

  const date = new Date(order.createdAt);
  const dateStr = date.toLocaleDateString('en-GB');
  const timeStr = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });

  const tableLocation = order.location || (order.table?.location) || "-";
  const tableNumber = order.table ? `Table ${order.table.number}` : "-";

  const subtotal = order.orderItems.reduce((sum: number, item: any) => sum + (item.price * item.quantity), 0);

  return createPortal(
    <div id="receipt-modal-wrapper" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <style>{`
        @media print {
          @page { margin: 0.5cm; }
          body > *:not(#receipt-modal-wrapper) {
            display: none !important;
          }
          html, body {
            height: auto !important;
            background: white !important;
            margin: 0 !important;
            padding: 0 !important;
          }
          * {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          #receipt-modal-wrapper {
            position: relative !important;
            width: 100% !important;
            display: block !important;
            height: auto !important;
            background: white !important;
            padding: 0 !important;
            margin: 0 !important;
          }
          #printable-receipt {
            position: relative !important;
            width: 100% !important;
            max-width: 100% !important;
            max-height: none !important;
            height: auto !important;
            overflow: visible !important;
            box-shadow: none !important;
            background: white !important;
            border-radius: 0 !important;
            margin: 0 !important;
            padding: 0 !important;
            display: block !important;
          }
          #receipt-scrollable {
            display: block !important;
            overflow: visible !important;
            height: auto !important;
            max-height: none !important;
          }
          .break-inside-avoid {
            page-break-inside: avoid !important;
            break-inside: avoid !important;
          }
          .no-print {
            display: none !important;
          }
        }
      `}</style>
      <div id="printable-receipt" className="bg-white rounded-3xl w-full max-w-md shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">

        {/* Header */}
        <div className="p-6 pb-4 flex justify-between items-start border-b border-zinc-100 no-print">
          <div>
            <h2 className="text-xl font-black text-zinc-900">{t("Receipt")}</h2>
            <p className="text-zinc-500 font-bold text-sm mt-0.5">{t("Order #")}{order.orderNumber || order.id.slice(-4)}</p>
          </div>
          <div className="flex items-center gap-3 no-print">
            <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-full border border-zinc-200 text-zinc-400 hover:text-zinc-900 hover:bg-zinc-50 transition-colors">
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div id="receipt-scrollable" className="flex-1 overflow-y-auto p-6 space-y-6">

          {/* Logo Area */}
          <div className="border border-dashed border-zinc-200 bg-zinc-50 rounded-2xl p-3 text-center break-inside-avoid">
            <h1 className="text-3xl font-black text-zinc-900 tracking-tighter mb-2">​អនុវិទ្យាល័យ កាហ្វេ</h1>
            <div className="flex items-center justify-center gap-4 text-zinc-400">
              <span className="w-8 h-[1px] bg-zinc-200"></span>
              <span className="text-[10px] font-black uppercase tracking-widest">{t("Receipt")}</span>
              <span className="w-8 h-[1px] bg-zinc-200"></span>
            </div>
          </div>

          {/* Details Grid */}
          <div className="break-inside-avoid">
            <div className="grid grid-cols-2 gap-y-1 gap-x-4">
              <div>
                <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest mb-1">{t("Order #")}</p>
                <p className="font-bold text-zinc-900 text-sm">#{order.orderNumber || order.id.slice(-4)}</p>
              </div>
              <div className="text-right">
                <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest mb-1">{t("Date & Time")}</p>
                <p className="font-bold text-zinc-900 text-sm">{dateStr}, {timeStr}</p>
              </div>
              <div>
                <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest mb-1">{t("Location")}</p>
                <p className="font-bold text-zinc-900 text-sm">{tableLocation}</p>
              </div>
              <div className="text-right">
                <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest mb-1">{t("Table")}</p>
                <p className="font-bold text-zinc-900 text-sm">{tableNumber}</p>
              </div>
              <div>
                <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest mb-1">{t("Cashier")}</p>
                <p className="font-bold text-zinc-900 text-sm">{order.staff?.name || "Admin User"}</p>
              </div>
              <div className="text-right">
                <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest mb-1">{t("Payment Method")}</p>
                <p className="font-bold text-zinc-900 text-sm">
                  {order.payments && order.payments.length > 0
                    ? (order.payments[0].method === 'MOBILE_PAYMENT' || order.payments[0].method === 'ABA_PAYWAY' ? t('Mobile Payment')
                      : t(order.payments[0].method.charAt(0) + order.payments[0].method.slice(1).toLowerCase()))
                    : t("Cash")}
                </p>
              </div>
            </div>
          </div>

          <div className="border-t border-dashed border-zinc-200"></div>

          {/* Items Summary */}
          <div>
            <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest mb-4">{t("Items Summary")}</p>
            <div className="space-y-4">
              {order.orderItems.map((item: any, idx: number) => (
                <div key={item.id || item.cartItemId || idx} className="break-inside-avoid mb-2">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-bold text-sm text-zinc-900">{(item.name || item.menuItem?.name || 'Unknown Item').replace(' [Deleted]', '')}</h4>
                      <p className="text-xs text-zinc-400 font-medium flex items-center gap-1">
                        <span>{item.quantity} x</span>
                        {(item.menuItem?.discount > 0 || item.discount > 0) && (
                          <span className="line-through text-zinc-300">
                            ${(item.price + (item.menuItem?.discount || item.discount || 0)).toFixed(2)}
                          </span>
                        )}
                        <span className="text-zinc-600">${item.price.toFixed(2)}</span>
                      </p>
                      {(item.sugar || item.ice) && (
                        <div className="flex gap-1 mt-1">
                          {item.sugar && <span className="bg-zinc-100 text-zinc-500 text-[10px] font-bold px-1.5 py-0.5 rounded">🍬 {item.sugar}</span>}
                          {item.ice && <span className="bg-zinc-100 text-zinc-500 text-[10px] font-bold px-1.5 py-0.5 rounded">🧊 {item.ice}</span>}
                        </div>
                      )}
                    </div>
                    <span className="font-black text-sm text-zinc-900">${(item.price * item.quantity).toFixed(2)}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="border-t border-dashed border-zinc-200"></div>

          {/* Totals */}
          <div className="bg-zinc-50 border border-zinc-100 rounded-2xl p-5 space-y-3 break-inside-avoid mt-6">
            <div className="flex justify-between items-center">
              <span className="text-sm font-bold text-zinc-500">{t("Subtotal")}</span>
              <span className="font-black text-zinc-900 text-sm">${subtotal.toFixed(2)}</span>
            </div>
            {order.discount > 0 && (
              <div className="flex justify-between items-center">
                <span className="text-sm font-bold text-rose-500">{t("Discount")}</span>
                <span className="font-black text-rose-500 text-sm">-${order.discount.toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between items-center pt-2">
              <span className="text-xl font-black text-zinc-900">{t("Total Amount")}</span>
              <span className="text-2xl font-black text-zinc-900">${order.total.toFixed(2)}</span>
            </div>
          </div>

          {/* Wi-Fi Details */}
          {wifiNetworks.length > 0 && (
            <div className="bg-zinc-50 border border-zinc-200 border-dashed rounded-2xl p-4 text-center break-inside-avoid mt-4 flex flex-col items-center justify-center space-y-2">
              <div className="flex items-center gap-2 text-zinc-900 font-bold mb-1">
                <Wifi size={16} className="text-zinc-500" />
                <span>{t("Wi-Fi Access")}</span>
              </div>

              {wifiNetworks.map((network, idx) => (
                <p key={network.id || idx} className="text-sm font-bold text-zinc-600 flex flex-wrap items-center justify-center gap-2">
                  <span>
                    {t("Network:")} <span className="text-zinc-900">{network.ssid}</span>
                  </span>
                  {network.password && (
                    <>
                      <span className="text-zinc-300">&bull;</span>
                      <span>
                        {t("Password:")} <span className="text-zinc-900">{network.password}</span>
                      </span>
                    </>
                  )}
                </p>
              ))}
            </div>
          )}

          {/* Footer Message */}
          <div className="text-center pb-4 pt-4">
            <p className="font-bold text-zinc-800 text-sm">{t("Thank you for your visit!")}</p>
            <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest mt-1">{t("Please come again")}</p>
          </div>

        </div>

        {/* Action Buttons */}
        <div className="p-4 border-t border-zinc-100 flex gap-3 bg-white no-print">
          <button className="flex-1 bg-[#00c97b] hover:bg-[#00b36d] text-white py-3 rounded-xl flex items-center justify-center transition-colors">
            <Send size={18} />
          </button>
          <button className="flex-[2] bg-white border border-zinc-200 hover:bg-zinc-50 text-zinc-900 font-bold py-3 rounded-xl flex items-center justify-center gap-2 transition-colors">
            <Download size={18} /> {t("PDF")}
          </button>
          <button onClick={() => window.print()} className="flex-[2] bg-white border border-zinc-200 hover:bg-zinc-50 text-zinc-900 font-bold py-3 rounded-xl flex items-center justify-center gap-2 transition-colors">
            <Printer size={18} /> {t("Print")}
          </button>
        </div>

      </div>
    </div>,
    document.body
  );
}
