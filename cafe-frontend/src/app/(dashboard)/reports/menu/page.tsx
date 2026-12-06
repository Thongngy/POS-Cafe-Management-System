"use client";

import { useState, useEffect } from "react";
import api from "@/lib/api";
import { getUser } from "@/lib/auth";
import { useRouter } from "next/navigation";
import { Coffee, TrendingUp, Award, Calendar, Filter } from "lucide-react";
import {
  Combobox,
  ComboboxInput,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxList,
  ComboboxItem,
} from "@/components/ui/combobox";
import { useLanguage } from "@/lib/LanguageContext";

export default function MenuReportPage() {
  const { t } = useLanguage();
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [data, setData] = useState<any[]>([]);
  const [metrics, setMetrics] = useState({ totalItemsSold: 0, topCategory: '-', highestGrossingItem: '-' });
  const [loading, setLoading] = useState(true);
  const [filterText, setFilterText] = useState("");
  const [statusFilter, setStatusFilter] = useState("COMPLETED");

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
  }, [router, startDate, endDate, statusFilter]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/reports/menu/data?startDate=${startDate}&endDate=${endDate}&status=${statusFilter}`);
      setData(res.data.data);
    } catch (err) {
      console.error("Failed to fetch menu report", err);
    } finally {
      setLoading(false);
    }
  };

  if (!user) return null;

  const statuses = [
    { label: t('All Statuses'), value: 'ALL' },
    { label: t('Completed'), value: 'COMPLETED' },
    { label: t('Pending'), value: 'PENDING' },
    { label: t('In Progress'), value: 'IN_PROGRESS' },
    { label: t('Cancelled'), value: 'CANCELLED' }
  ];

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="shrink-0">
          <h1 className="text-3xl font-black text-zinc-900 flex items-center gap-3">
            <Coffee size={32} className="text-amber-600" />
            {t("Menu Report")}
          </h1>
          <p className="text-zinc-500 font-medium mt-1">{t("Analytics on menu item performance and popularity.")}</p>
        </div>
        
        <div className="flex flex-wrap items-center gap-2 lg:gap-3 justify-start lg:justify-end">
          <div className="w-full md:w-48 shrink-0">
            <Combobox 
              items={[
                { value: "", label: t("All Items") },
                ...Array.from(new Set(data.map(item => item.name))).sort().map(name => ({ value: name, label: name as string }))
              ]}
              value={{ value: filterText, label: filterText || t("All Items") }}
              onChange={(val) => setFilterText(val?.value || "")}
              displayValue={(item) => item ? item.label : ""}
            >
              <ComboboxInput placeholder={t("Filter by item name...")} showClear={true} />
              <ComboboxContent>
                <ComboboxEmpty>{t("No items found.")}</ComboboxEmpty>
                <ComboboxList>
                  {(item) => (
                    <ComboboxItem key={item.value} value={item}>
                      {item.label}
                    </ComboboxItem>
                  )}
                </ComboboxList>
              </ComboboxContent>
            </Combobox>
          </div>

          <div className="w-full md:w-[140px] xl:w-[160px] shrink-0">
            <Combobox
              items={statuses}
              value={statuses.find(s => s.value === statusFilter)}
              onChange={(val) => setStatusFilter(val ? val.value : 'ALL')}
              displayValue={(item) => item ? item.label : ""}
            >
              <ComboboxInput placeholder={t("Select Status")} showClear={true} />
              <ComboboxContent>
                <ComboboxEmpty>{t("No status found.")}</ComboboxEmpty>
                <ComboboxList>
                  {(item) => (
                    <ComboboxItem key={item.value} value={item}>
                      {item.label}
                    </ComboboxItem>
                  )}
                </ComboboxList>
              </ComboboxContent>
            </Combobox>
          </div>

          <div className="flex items-center gap-3 bg-white p-2 rounded-xl border border-zinc-200 shadow-sm md:w-auto self-start md:self-auto">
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
    </div>

    {(() => {
      const filteredData = data.filter(item =>
        filterText === "" || item.name === filterText
      );

      const dynamicTotalItemsSold = filteredData.reduce((sum, item) => sum + item.quantity, 0);

      const categoryMap = new Map();
      let dynamicHighestGrossing = { name: '-', revenue: -1 };
      
      filteredData.forEach(item => {
        categoryMap.set(item.category, (categoryMap.get(item.category) || 0) + item.quantity);
        if (item.revenue > dynamicHighestGrossing.revenue) {
          dynamicHighestGrossing = item;
        }
      });

      const dynamicTopCategory = Array.from(categoryMap.entries()).sort((a, b) => b[1] - a[1])[0]?.[0] || '-';
      const dynamicHighestGrossingItem = dynamicHighestGrossing.revenue >= 0 ? dynamicHighestGrossing.name : '-';

      return (
        <>
          {/* Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-2xl border border-zinc-200 shadow-sm flex items-center gap-5">
              <div className="w-14 h-14 rounded-2xl bg-blue-100 flex items-center justify-center shrink-0">
                <TrendingUp size={28} className="text-blue-600" />
              </div>
              <div>
                <p className="text-sm font-bold text-zinc-500 uppercase tracking-wider mb-1">{t("Items Sold")}</p>
                <h3 className="text-3xl font-black text-zinc-900">{loading ? '...' : dynamicTotalItemsSold}</h3>
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-zinc-200 shadow-sm flex items-center gap-5">
              <div className="w-14 h-14 rounded-2xl bg-purple-100 flex items-center justify-center shrink-0">
                <Coffee size={28} className="text-purple-600" />
              </div>
              <div>
                <p className="text-sm font-bold text-zinc-500 uppercase tracking-wider mb-1">{t("Top Category")}</p>
                <h3 className="text-xl font-black text-zinc-900 leading-tight">{loading ? '...' : dynamicTopCategory}</h3>
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-zinc-200 shadow-sm flex items-center gap-5">
              <div className="w-14 h-14 rounded-2xl bg-emerald-100 flex items-center justify-center shrink-0">
                <Award size={28} className="text-emerald-600" />
              </div>
              <div>
                <p className="text-sm font-bold text-zinc-500 uppercase tracking-wider mb-1">{t("Highest Grossing")}</p>
                <h3 className="text-xl font-black text-zinc-900 leading-tight truncate max-w-[150px]">{loading ? '...' : dynamicHighestGrossingItem}</h3>
              </div>
            </div>
          </div>

          {/* Table */}
          <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-zinc-50/50 border-b border-zinc-200">
                <th className="p-5 font-black text-[10px] text-zinc-400 uppercase tracking-widest w-[60px]">{t("Rank")}</th>
                <th className="p-5 font-black text-[10px] text-zinc-400 uppercase tracking-widest">{t("Item Name")}</th>
                <th className="p-5 font-black text-[10px] text-zinc-400 uppercase tracking-widest">{t("Category")}</th>
                <th className="p-5 font-black text-[10px] text-zinc-400 uppercase tracking-widest w-[150px] text-right">{t("Quantity Sold")}</th>
                <th className="p-5 font-black text-[10px] text-zinc-400 uppercase tracking-widest w-[150px] text-right">{t("Revenue")}</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={5} className="p-12 text-center text-zinc-400 font-medium">{t("Loading report data...")}</td>
                </tr>
              ) : data.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-12 text-center text-zinc-400 font-medium">{t("No menu items sold in this period.")}</td>
                </tr>
              ) : filteredData.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-12 text-center text-zinc-400 font-medium">{t("No items match your filter.")}</td>
                </tr>
              ) : (
                filteredData.map((item, index) => (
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
    </>
    );
    })()}
    </div>
  );
}
