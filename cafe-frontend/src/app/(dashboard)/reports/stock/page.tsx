"use client";

import { useState, useEffect } from "react";
import api from "@/lib/api";
import { getUser } from "@/lib/auth";
import { useRouter } from "next/navigation";
import { Package, ArrowDownRight, ArrowUpRight, ArrowRightLeft, Calendar } from "lucide-react";
import { useLanguage } from "@/lib/LanguageContext";

export default function StockReportPage() {
  const { t } = useLanguage();
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [data, setData] = useState<any[]>([]);
  const [metrics, setMetrics] = useState({ stockIn: 0, stockOut: 0, netFlow: 0 });
  const [loading, setLoading] = useState(true);

  // Date filters
  const [startDate, setStartDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() - 30);
    return d.toISOString().split('T')[0];
  });
  const [endDate, setEndDate] = useState(() => {
    return new Date().toISOString().split('T')[0];
  });

  useEffect(() => {
    const currentUser = getUser();
    if (currentUser?.role !== "ADMIN") {
      router.push("/dashboard");
      return;
    }
    setUser(currentUser);
    fetchData();
  }, [router, startDate, endDate]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/reports/stock/data?startDate=${startDate}&endDate=${endDate}`);
      setMetrics(res.data.metrics);
      setData(res.data.data);
    } catch (err) {
      console.error("Failed to fetch stock report", err);
    } finally {
      setLoading(false);
    }
  };

  if (!user) return null;

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="shrink-0">
          <h1 className="text-3xl font-black text-zinc-900 flex items-center gap-3">
            <Package size={32} className="text-emerald-600" /> 
            {t("Stock Report")}
          </h1>
          <p className="text-zinc-500 font-medium mt-1">{t("Detailed log of all inventory transactions.")}</p>
        </div>
        
        <div className="flex flex-wrap items-center gap-3 bg-white p-2 rounded-xl border border-zinc-200 shadow-sm self-start md:self-auto justify-start md:justify-end">
          <Calendar size={18} className="text-zinc-400 ml-2" />
          <input 
            type="date" 
            value={startDate}
            onChange={e => setStartDate(e.target.value)}
            className="text-sm font-bold text-zinc-700 bg-transparent border-none outline-none cursor-pointer"
          />
          <span className="text-zinc-300 font-medium">{t("to")}</span>
          <input 
            type="date" 
            value={endDate}
            onChange={e => setEndDate(e.target.value)}
            className="text-sm font-bold text-zinc-700 bg-transparent border-none outline-none cursor-pointer pr-2"
          />
        </div>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-zinc-200 shadow-sm flex items-center gap-5">
          <div className="w-14 h-14 rounded-2xl bg-emerald-100 flex items-center justify-center shrink-0">
            <ArrowDownRight size={28} className="text-emerald-600" />
          </div>
          <div>
            <p className="text-sm font-bold text-zinc-500 uppercase tracking-wider mb-1">{t("Total Stock In")}</p>
            <h3 className="text-3xl font-black text-zinc-900">{loading ? '...' : metrics.stockIn.toFixed(2)}</h3>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-zinc-200 shadow-sm flex items-center gap-5">
          <div className="w-14 h-14 rounded-2xl bg-rose-100 flex items-center justify-center shrink-0">
            <ArrowUpRight size={28} className="text-rose-600" />
          </div>
          <div>
            <p className="text-sm font-bold text-zinc-500 uppercase tracking-wider mb-1">{t("Total Stock Out")}</p>
            <h3 className="text-3xl font-black text-zinc-900">{loading ? '...' : metrics.stockOut.toFixed(2)}</h3>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-zinc-200 shadow-sm flex items-center gap-5">
          <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 ${metrics.netFlow >= 0 ? 'bg-indigo-100' : 'bg-orange-100'}`}>
            <ArrowRightLeft size={28} className={metrics.netFlow >= 0 ? 'text-indigo-600' : 'text-orange-600'} />
          </div>
          <div>
            <p className="text-sm font-bold text-zinc-500 uppercase tracking-wider mb-1">{t("Net Flow")}</p>
            <h3 className="text-3xl font-black text-zinc-900">{loading ? '...' : metrics.netFlow.toFixed(2)}</h3>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-zinc-50/50 border-b border-zinc-200">
                <th className="p-5 font-black text-[10px] text-zinc-400 uppercase tracking-widest w-[180px]">{t("Date")}</th>
                <th className="p-5 font-black text-[10px] text-zinc-400 uppercase tracking-widest">{t("Item Name")}</th>
                <th className="p-5 font-black text-[10px] text-zinc-400 uppercase tracking-widest w-[120px]">{t("Type")}</th>
                <th className="p-5 font-black text-[10px] text-zinc-400 uppercase tracking-widest w-[150px] text-right">{t("Quantity")}</th>
                <th className="p-5 font-black text-[10px] text-zinc-400 uppercase tracking-widest w-[250px]">{t("Reason")}</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={5} className="p-12 text-center text-zinc-400 font-medium">{t("Loading report data...")}</td>
                </tr>
              ) : data.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-12 text-center text-zinc-400 font-medium">{t("No inventory transactions found for this period.")}</td>
                </tr>
              ) : (
                data.map((tx) => {
                  const date = new Date(tx.date);
                  const isStockIn = tx.type === 'STOCK_IN';
                  
                  return (
                    <tr key={tx.id} className="border-b border-zinc-100 last:border-0 hover:bg-zinc-50/50 transition-colors">
                      <td className="p-5 text-sm whitespace-nowrap">
                        <span className="font-bold text-zinc-700">{date.toLocaleDateString('en-GB')}</span>
                        <span className="text-zinc-400 font-medium ml-2">{date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      </td>
                      <td className="p-5 font-bold text-zinc-900 text-sm whitespace-nowrap">
                        {tx.itemName}
                      </td>
                      <td className="p-5 text-sm whitespace-nowrap">
                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                          isStockIn ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
                        }`}>
                          {isStockIn ? t('STOCK IN') : t('STOCK OUT')}
                        </span>
                      </td>
                      <td className={`p-5 font-black text-sm whitespace-nowrap text-right ${
                        isStockIn ? 'text-emerald-600' : 'text-rose-600'
                      }`}>
                        {isStockIn ? '+' : '-'}{tx.quantity} {tx.unit}
                      </td>
                      <td className="p-5 text-zinc-600 text-sm max-w-[250px] truncate">
                        {tx.reason}
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
