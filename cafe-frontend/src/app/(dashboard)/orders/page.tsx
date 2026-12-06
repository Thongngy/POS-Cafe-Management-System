"use client";

import { useState, useEffect, useRef } from "react";
import api from "@/lib/api";
import { useRouter } from "next/navigation";
import { Plus, ChevronDown, Calendar, Search } from "lucide-react";
import Link from "next/link";
import ReceiptModal from "@/components/ReceiptModal";
import { DataTablePagination } from "@/components/ui/data-table-pagination";
import { useLanguage } from "@/lib/LanguageContext";

export default function OrdersManager() {
  const router = useRouter();
  const { t } = useLanguage();
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("Active Orders");
  const [selectedReceipt, setSelectedReceipt] = useState<any>(null);
  const [filterDate, setFilterDate] = useState("");
  const dateInputRef = useRef<HTMLInputElement>(null);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Reset page when filter changes
  useEffect(() => {
    setPage(1);
  }, [filterDate, activeTab]);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const res = await api.get("/orders");
      setOrders(res.data);
    } catch (err) {
      console.error("Failed to load orders", err);
    } finally {
      setLoading(false);
    }
  };

  const filteredOrders = orders.filter(order => {
    if (!filterDate) return true;
    const [year, month, day] = filterDate.split('-');
    const formattedFilterDate = `${day}/${month}/${year}`;
    const orderDate = new Date(order.createdAt);
    return orderDate.toLocaleDateString('en-GB') === formattedFilterDate;
  });

  const paginatedOrders = filteredOrders.slice((page - 1) * pageSize, page * pageSize);

  if (loading) return null;

  return (
    <div className="p-8 max-w-[1400px] mx-auto space-y-6">

      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4 mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-[#111111] mb-1">{t("Order")}</h1>
          <p className="text-zinc-500 font-medium text-sm">{t("View and manage customer Order history")}</p>
        </div>

        <Link
          href="/orders/new"
          className="bg-[#111111] hover:bg-black text-white px-5 py-2.5 rounded-xl font-bold flex items-center gap-2 transition-colors w-full sm:w-auto justify-center"
        >
          <Plus size={18} /> {t("New Order")}
        </Link>
      </div>

      {/* Filters Bar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div className="flex bg-zinc-100/80 p-1 rounded-xl w-full sm:w-auto overflow-x-auto">
          <button
            onClick={() => setActiveTab("Active Orders")}
            className={`px-6 py-2 rounded-lg font-bold text-sm transition-all whitespace-nowrap ${activeTab === "Active Orders" ? "bg-white text-black shadow-sm" : "text-zinc-500 hover:text-zinc-700"
              }`}
          >
            {t("Active Orders")}
          </button>
        </div>

        <div className="flex gap-3 w-full sm:w-auto">
          <div
            className="relative flex items-center gap-3 bg-zinc-50 border border-zinc-200 px-4 py-2.5 rounded-xl cursor-pointer hover:bg-zinc-100 transition-colors group"
            onClick={() => dateInputRef.current?.showPicker()}
          >
            <Calendar size={16} className="text-zinc-600" />
            <span className="text-sm font-bold text-zinc-900 pr-2">
              {filterDate ? (() => {
                const [year, month, day] = filterDate.split('-');
                return `${day}/${month}/${year}`;
              })() : t("All Dates")}
            </span>
            <input
              ref={dateInputRef}
              type="date"
              value={filterDate}
              onChange={(e) => setFilterDate(e.target.value)}
              className="absolute inset-0 w-full h-full opacity-0 pointer-events-none"
            />
            {filterDate && (
              <button
                onClick={(e) => { e.stopPropagation(); setFilterDate(""); }}
                className="relative z-10 p-1 hover:bg-zinc-200 rounded-full text-zinc-400 hover:text-zinc-700 transition-colors"
                title="Clear date filter"
              >
                ✕
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-x-auto overflow-y-hidden">
        <table className="w-full text-left min-w-[1000px]">
          <thead className="border-b border-zinc-100 text-[11px] font-black text-zinc-900 uppercase tracking-wider">
            <tr>
              <th className="p-5 whitespace-nowrap">{t("Order #")}</th>
              <th className="hidden xl:table-cell p-5 whitespace-nowrap">{t("Location / Table")}</th>
              <th className="hidden xl:table-cell p-5 whitespace-nowrap">{t("Date")}</th>
              <th className="p-5 min-w-[300px]">{t("Menu Items")}</th>
              <th className="p-5 whitespace-nowrap">{t("Total Amount")}</th>
              <th className="p-5 whitespace-nowrap">{t("Status")}</th>
              <th className="p-5 text-right whitespace-nowrap">{t("Actions")}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100">
            {paginatedOrders.map((order, idx) => {
              const date = new Date(order.createdAt);
              const dateStr = date.toLocaleDateString('en-GB');
              const timeStr = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
              return (
                <tr
                  key={order.id}
                  onClick={() => {
                    if (order.status === 'PENDING') {
                      router.push(`/orders/new?edit=${order.id}`);
                    }
                  }}
                  className={`border-b border-zinc-100 last:border-0 transition-colors ${order.status === 'PENDING' ? 'cursor-pointer hover:bg-zinc-50' : 'hover:bg-zinc-50/50'
                    }`}
                >
                  <td className="p-5 font-black text-zinc-900 text-sm whitespace-nowrap">
                    #{order.orderNumber || order.id.slice(-4)}
                  </td>
                  <td className="hidden xl:table-cell p-5 font-bold text-zinc-800 text-sm whitespace-nowrap">
                    <span className="flex items-center gap-1.5">
                      {(() => {
                        const loc = order.location || order.table?.location;
                        const hasLoc = loc && loc.trim() !== "";

                        if (hasLoc && order.table) {
                          return <>{loc} <span className="text-zinc-300">•</span> Table {order.table.number}</>;
                        } else if (hasLoc) {
                          return <>{loc}</>;
                        } else if (order.table) {
                          return <>{t("Table")} {order.table.number}</>;
                        } else {
                          return <span className="text-zinc-500">-</span>;
                        }
                      })()}
                    </span>
                  </td>
                  <td className="hidden xl:table-cell p-5 whitespace-nowrap">
                    <div className="text-xs font-bold text-zinc-400">{dateStr}, {timeStr}</div>
                  </td>
                  <td className="p-5 align-top min-w-[300px]">
                    <div className="max-h-[90px] overflow-y-auto pr-2 custom-scrollbar">
                      <div className="flex flex-col">
                        {order.orderItems.map((item: any) => (
                          <div
                            key={item.id}
                            className="flex items-center justify-between gap-8 border-b border-dotted border-zinc-200 pb-1.5 mb-1.5 last:border-0 last:pb-0 last:mb-0"
                          >
                            <div className="text-sm">
                              <span className="font-bold text-zinc-800">{(item.name || item.menuItem?.name || 'Unknown Item').replace(' [Deleted]', '')} </span>
                              <span className="font-bold text-zinc-400">x{item.quantity}</span>
                            </div>
                            <div className="text-sm font-bold text-zinc-400">
                              <div className="flex items-center gap-1.5 justify-end">
                                {item.menuItem?.discount > 0 && (
                                  <span className="text-xs line-through text-zinc-300">
                                    ${(item.price + item.menuItem.discount).toFixed(2)}
                                  </span>
                                )}
                                <span className="text-zinc-900">${item.price.toFixed(2)}</span>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </td>
                  <td className="p-5 font-black text-zinc-900 text-sm">
                    ${order.total.toFixed(2)}
                  </td>
                  <td className="p-5">
                    <span className="bg-zinc-100 text-zinc-600 px-3 py-1.5 rounded-full text-xs font-bold tracking-wide">
                      {order.status === 'COMPLETED' ? t("Completed") :
                        order.status === 'PENDING' ? t("Pending") :
                          order.status === 'IN_PROGRESS' ? t("In Progress") : t("Cancelled")}
                    </span>
                  </td>
                  <td className="p-5 text-right">
                    <button
                      onClick={() => setSelectedReceipt(order)}
                      className="border border-zinc-200 text-zinc-900 bg-white hover:bg-zinc-50 px-4 py-2 rounded-xl text-xs font-bold transition-colors"
                    >
                      {t("View Receipt")}
                    </button>
                  </td>
                </tr>
              )
            })}

            {filteredOrders.length === 0 && (
              <tr>
                <td colSpan={7} className="p-12 text-center text-zinc-400 font-medium">
                  {t("No orders found.")}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <DataTablePagination
        page={page}
        totalItems={filteredOrders.length}
        pageSize={pageSize}
        onPageChange={setPage}
        onPageSizeChange={setPageSize}
      />

      {/* Receipt Modal */}
      {selectedReceipt && (
        <ReceiptModal order={selectedReceipt} onClose={() => setSelectedReceipt(null)} />
      )}

    </div>
  );
}
