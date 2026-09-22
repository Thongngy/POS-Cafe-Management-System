"use client";

import { useState, useEffect } from "react";
import api from "@/lib/api";
import { getUser } from "@/lib/auth";
import { useRouter } from "next/navigation";
import { Coffee, TrendingUp, Award, Calendar } from "lucide-react";

export default function MenuReportPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [data, setData] = useState<any[]>([]);
  const [metrics, setMetrics] = useState({ totalItemsSold: 0, topCategory: '-', highestGrossingItem: '-' });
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
      const res = await api.get(`/reports/menu/data?startDate=${startDate}&endDate=${endDate}`);
      setMetrics(res.data.metrics);
      setData(res.data.data);
    } catch (err) {
      console.error("Failed to fetch menu report", err);
    } finally {
      setLoading(false);
    }
  };

  if (!user) return null;

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-zinc-900 flex items-center gap-3">
            <Coffee size={32} className="text-amber-600" /> 
            Menu Report
          </h1>
          <p className="text-zinc-500 font-medium mt-1">Analytics on menu item performance and popularity.</p>
        </div>
        
        <div className="flex items-center gap-3 bg-white p-2 rounded-xl border border-zinc-200 shadow-sm">
          <Calendar size={18} className="text-zinc-400 ml-2" />
          <input 
            type="date" 
            value={startDate}
            onChange={e => setStartDate(e.target.value)}
            className="text-sm font-bold text-zinc-700 bg-transparent border-none outline-none cursor-pointer"
          />
          <span className="text-zinc-300 font-medium">to</span>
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
          <div className="w-14 h-14 rounded-2xl bg-blue-100 flex items-center justify-center shrink-0">
            <TrendingUp size={28} className="text-blue-600" />
          </div>
          <div>
            <p className="text-sm font-bold text-zinc-500 uppercase tracking-wider mb-1">Items Sold</p>
            <h3 className="text-3xl font-black text-zinc-900">{loading ? '...' : metrics.totalItemsSold}</h3>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-zinc-200 shadow-sm flex items-center gap-5">
          <div className="w-14 h-14 rounded-2xl bg-purple-100 flex items-center justify-center shrink-0">
            <Coffee size={28} className="text-purple-600" />
          </div>
          <div>
            <p className="text-sm font-bold text-zinc-500 uppercase tracking-wider mb-1">Top Category</p>
            <h3 className="text-xl font-black text-zinc-900 leading-tight">{loading ? '...' : metrics.topCategory}</h3>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-zinc-200 shadow-sm flex items-center gap-5">
          <div className="w-14 h-14 rounded-2xl bg-emerald-100 flex items-center justify-center shrink-0">
            <Award size={28} className="text-emerald-600" />
          </div>
          <div>
            <p className="text-sm font-bold text-zinc-500 uppercase tracking-wider mb-1">Highest Grossing</p>
            <h3 className="text-xl font-black text-zinc-900 leading-tight truncate max-w-[150px]">{loading ? '...' : metrics.highestGrossingItem}</h3>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-zinc-50/50 border-b border-zinc-200">
                <th className="p-5 font-black text-[10px] text-zinc-400 uppercase tracking-widest w-[60px]">Rank</th>
                <th className="p-5 font-black text-[10px] text-zinc-400 uppercase tracking-widest">Item Name</th>
                <th className="p-5 font-black text-[10px] text-zinc-400 uppercase tracking-widest">Category</th>
                <th className="p-5 font-black text-[10px] text-zinc-400 uppercase tracking-widest w-[150px] text-right">Quantity Sold</th>
                <th className="p-5 font-black text-[10px] text-zinc-400 uppercase tracking-widest w-[150px] text-right">Revenue</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={5} className="p-12 text-center text-zinc-400 font-medium">Loading report data...</td>
                </tr>
              ) : data.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-12 text-center text-zinc-400 font-medium">No menu items sold in this period.</td>
                </tr>
              ) : (
                data.map((item, index) => (
                  <tr key={index} className="border-b border-zinc-100 last:border-0 hover:bg-zinc-50/50 transition-colors">
                    <td className="p-5 font-black text-zinc-400 text-sm whitespace-nowrap">
                      #{index + 1}
                    </td>
                    <td className="p-5 font-bold text-zinc-900 text-sm whitespace-nowrap">
                      {item.name}
                    </td>
                    <td className="p-5 text-sm whitespace-nowrap">
                      <span className="bg-zinc-100 text-zinc-600 px-3 py-1 rounded-full text-xs font-bold">
                        {item.category}
                      </span>
                    </td>
                    <td className="p-5 font-bold text-zinc-700 text-sm whitespace-nowrap text-right">
                      {item.quantity}
                    </td>
                    <td className="p-5 font-black text-emerald-600 text-sm whitespace-nowrap text-right">
                      ${item.revenue.toFixed(2)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
