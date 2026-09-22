"use client";

import { useState, useEffect } from "react";
import api from "@/lib/api";
import { getUser } from "@/lib/auth";
import { useRouter } from "next/navigation";
import { TrendingUp, DollarSign, ShoppingBag, Coffee, Award } from "lucide-react";
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer,
  BarChart, Bar, Cell
} from 'recharts';

export default function ReportsPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [summary, setSummary] = useState({ revenueToday: 0, ordersCountToday: 0, activeTables: 0 });
  const [trend, setTrend] = useState<any[]>([]);
  const [topItems, setTopItems] = useState<any[]>([]);

  useEffect(() => {
    const currentUser = getUser();
    if (currentUser?.role !== "ADMIN") {
      router.push("/dashboard");
      return;
    }
    setUser(currentUser);
    fetchData();
  }, [router]);

  const fetchData = async () => {
    try {
      const [sumRes, trendRes, topRes] = await Promise.all([
        api.get("/reports/summary"),
        api.get("/reports/sales-trend"),
        api.get("/reports/top-items")
      ]);
      setSummary(sumRes.data);
      
      // format trend dates for display (e.g. "Mon", "Tue")
      const formattedTrend = trendRes.data.map((item: any) => {
        const date = new Date(item.date);
        return {
          ...item,
          dayName: date.toLocaleDateString('en-US', { weekday: 'short' })
        };
      });
      setTrend(formattedTrend);
      
      setTopItems(topRes.data);
    } catch (err) {
      console.error("Failed to fetch reports", err);
    }
  };

  if (!user) return null;

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-black text-zinc-900 flex items-center gap-3">
          <TrendingUp size={32} className="text-indigo-600" /> 
          Reports & Analytics
        </h1>
        <p className="text-zinc-500 font-medium mt-1">Track your cafe's performance and sales trends.</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-zinc-200 shadow-sm flex items-center gap-5">
          <div className="w-14 h-14 rounded-2xl bg-emerald-100 flex items-center justify-center shrink-0">
            <DollarSign size={28} className="text-emerald-600" />
          </div>
          <div>
            <p className="text-sm font-bold text-zinc-500 uppercase tracking-wider mb-1">Today's Revenue</p>
            <h3 className="text-3xl font-black text-zinc-900">${summary.revenueToday.toFixed(2)}</h3>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-zinc-200 shadow-sm flex items-center gap-5">
          <div className="w-14 h-14 rounded-2xl bg-blue-100 flex items-center justify-center shrink-0">
            <ShoppingBag size={28} className="text-blue-600" />
          </div>
          <div>
            <p className="text-sm font-bold text-zinc-500 uppercase tracking-wider mb-1">Orders Today</p>
            <h3 className="text-3xl font-black text-zinc-900">{summary.ordersCountToday}</h3>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-zinc-200 shadow-sm flex items-center gap-5">
          <div className="w-14 h-14 rounded-2xl bg-purple-100 flex items-center justify-center shrink-0">
            <Coffee size={28} className="text-purple-600" />
          </div>
          <div>
            <p className="text-sm font-bold text-zinc-500 uppercase tracking-wider mb-1">Active Tables</p>
            <h3 className="text-3xl font-black text-zinc-900">{summary.activeTables}</h3>
          </div>
        </div>
      </div>

      {/* Charts Area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Revenue Trend Chart */}
        <div className="lg:col-span-2 bg-white p-6 rounded-3xl border border-zinc-200 shadow-sm">
          <h3 className="font-bold text-xl text-zinc-900 mb-6 flex items-center gap-2">
            <TrendingUp size={20} className="text-indigo-500" />
            7-Day Revenue Trend
          </h3>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e4e4e7" />
                <XAxis dataKey="dayName" axisLine={false} tickLine={false} tick={{fill: '#71717a', fontSize: 12, fontWeight: 600}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#71717a', fontSize: 12, fontWeight: 600}} tickFormatter={(value) => `$${value}`} />
                <RechartsTooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)' }}
                  itemStyle={{ color: '#18181b', fontWeight: 'bold' }}
                  formatter={(value: any) => [`$${Number(value).toFixed(2)}`, 'Revenue']}
                />
                <Area type="monotone" dataKey="revenue" stroke="#4f46e5" strokeWidth={3} fillOpacity={1} fill="url(#colorRevenue)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top Selling Items */}
        <div className="bg-white p-6 rounded-3xl border border-zinc-200 shadow-sm flex flex-col">
          <h3 className="font-bold text-xl text-zinc-900 mb-6 flex items-center gap-2">
            <Award size={20} className="text-amber-500" />
            Top Selling Items (30 Days)
          </h3>
          
          <div className="flex-1">
            {topItems.length > 0 ? (
              <div className="space-y-5">
                {topItems.map((item, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center font-black text-sm ${
                        index === 0 ? 'bg-amber-100 text-amber-700' :
                        index === 1 ? 'bg-zinc-100 text-zinc-600' :
                        index === 2 ? 'bg-orange-100 text-orange-700' :
                        'bg-zinc-50 text-zinc-400'
                      }`}>
                        #{index + 1}
                      </div>
                      <div>
                        <p className="font-bold text-zinc-900 leading-tight">{item.name}</p>
                        <p className="text-xs font-bold text-zinc-500">{item.quantity} sold</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-black text-emerald-600">${item.revenue.toFixed(2)}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-zinc-400">
                <Coffee size={32} className="mb-2 opacity-50" />
                <p className="font-medium text-sm text-center">No sales data available for the last 30 days.</p>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
