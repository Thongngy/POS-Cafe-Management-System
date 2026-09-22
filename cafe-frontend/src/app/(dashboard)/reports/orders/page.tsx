"use client";

import { useState, useEffect } from "react";
import api from "@/lib/api";
import { getUser } from "@/lib/auth";
import { useRouter } from "next/navigation";
import { Receipt, DollarSign, Target, Calendar } from "lucide-react";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox";

const statuses = [
  { label: 'All Statuses', value: 'ALL' },
  { label: 'Completed', value: 'COMPLETED' },
  { label: 'Pending', value: 'PENDING' },
  { label: 'In Progress', value: 'IN_PROGRESS' },
  { label: 'Cancelled', value: 'CANCELLED' }
];

const payments = [
  { label: 'All Payments', value: 'ALL' },
  { label: 'Cash', value: 'CASH' },
  { label: 'Card', value: 'CARD' },
  { label: 'Mobile Payment', value: 'MOBILE_PAYMENT' },
  { label: 'ABA PayWay', value: 'ABA_PAYWAY' }
];

export default function OrdersReportPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [data, setData] = useState<any[]>([]);
  const [metrics, setMetrics] = useState({ totalOrders: 0, totalRevenue: 0, averageOrderValue: 0 });
  const [loading, setLoading] = useState(true);

  // Date and type filters
  const [startDate, setStartDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() - 30);
    return d.toISOString().split('T')[0];
  });
  const [endDate, setEndDate] = useState(() => {
    return new Date().toISOString().split('T')[0];
  });
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [paymentFilter, setPaymentFilter] = useState("ALL");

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
      const res = await api.get(`/reports/orders/data?startDate=${startDate}&endDate=${endDate}`);
      setMetrics(res.data.metrics);
      setData(res.data.data);
    } catch (err) {
      console.error("Failed to fetch orders report", err);
    } finally {
      setLoading(false);
    }
  };

  if (!user) return null;

  const filteredData = data.filter(order => {
    if (statusFilter !== 'ALL' && order.status !== statusFilter) return false;
    if (paymentFilter !== 'ALL') {
      const pMethod = order.payments && order.payments.length > 0 ? order.payments[0].method : null;
      if (pMethod !== paymentFilter) return false;
    }
    return true;
  });

  const filteredTotalOrders = filteredData.length;
  const filteredTotalRevenue = filteredData.reduce((sum, o) => sum + o.total, 0);
  const filteredAvgOrderValue = filteredTotalOrders > 0 ? filteredTotalRevenue / filteredTotalOrders : 0;

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-zinc-900 flex items-center gap-3">
            <Receipt size={32} className="text-indigo-600" />
            Orders Report
          </h1>
          <p className="text-zinc-500 font-medium mt-1">Detailed breakdown of your orders based on the selected filters.</p>
        </div>

        <div className="flex items-center gap-2 xl:gap-3 flex-nowrap justify-end">
          <div className="w-[140px] xl:w-[160px] shrink-0">
            <Combobox
              items={statuses}
              value={statuses.find(s => s.value === statusFilter)}
              onChange={(val) => setStatusFilter(val ? val.value : 'ALL')}
              displayValue={(item) => item ? item.label : ""}
            >
              <ComboboxInput placeholder="Select Status" showClear />
              <ComboboxContent>
                <ComboboxEmpty>No status found.</ComboboxEmpty>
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

          <div className="w-[140px] xl:w-[160px] shrink-0">
            <Combobox
              items={payments}
              value={payments.find(p => p.value === paymentFilter)}
              onChange={(val) => setPaymentFilter(val ? val.value : 'ALL')}
              displayValue={(item) => item ? item.label : ""}
            >
              <ComboboxInput placeholder="Select Payment" showClear />
              <ComboboxContent>
                <ComboboxEmpty>No payment found.</ComboboxEmpty>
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
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-zinc-200 shadow-sm flex items-center gap-5">
          <div className="w-14 h-14 rounded-2xl bg-indigo-100 flex items-center justify-center shrink-0">
            <Receipt size={28} className="text-indigo-600" />
          </div>
          <div>
            <p className="text-sm font-bold text-zinc-500 uppercase tracking-wider mb-1">Total Orders</p>
            <h3 className="text-3xl font-black text-zinc-900">{loading ? '...' : filteredTotalOrders}</h3>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-zinc-200 shadow-sm flex items-center gap-5">
          <div className="w-14 h-14 rounded-2xl bg-emerald-100 flex items-center justify-center shrink-0">
            <DollarSign size={28} className="text-emerald-600" />
          </div>
          <div>
            <p className="text-sm font-bold text-zinc-500 uppercase tracking-wider mb-1">Total Revenue</p>
            <h3 className="text-3xl font-black text-zinc-900">{loading ? '...' : `$${filteredTotalRevenue.toFixed(2)}`}</h3>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-zinc-200 shadow-sm flex items-center gap-5">
          <div className="w-14 h-14 rounded-2xl bg-amber-100 flex items-center justify-center shrink-0">
            <Target size={28} className="text-amber-600" />
          </div>
          <div>
            <p className="text-sm font-bold text-zinc-500 uppercase tracking-wider mb-1">Avg Order Value</p>
            <h3 className="text-3xl font-black text-zinc-900">{loading ? '...' : `$${filteredAvgOrderValue.toFixed(2)}`}</h3>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-zinc-50/50 border-b border-zinc-200">
                <th className="p-5 font-black text-[10px] text-zinc-400 uppercase tracking-widest w-[120px]">Order #</th>
                <th className="p-5 font-black text-[10px] text-zinc-400 uppercase tracking-widest w-[180px]">Date</th>
                <th className="p-5 font-black text-[10px] text-zinc-400 uppercase tracking-widest">Cashier</th>
                <th className="p-5 font-black text-[10px] text-zinc-400 uppercase tracking-widest">Location / Table</th>
                <th className="p-5 font-black text-[10px] text-zinc-400 uppercase tracking-widest w-[100px]">Status</th>
                <th className="p-5 font-black text-[10px] text-zinc-400 uppercase tracking-widest w-[120px]">Payment</th>
                <th className="p-5 font-black text-[10px] text-zinc-400 uppercase tracking-widest w-[120px] text-right">Subtotal</th>
                <th className="p-5 font-black text-[10px] text-zinc-400 uppercase tracking-widest w-[120px] text-right">Discount</th>
                <th className="p-5 font-black text-[10px] text-zinc-400 uppercase tracking-widest w-[120px] text-right">Total</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={5} className="p-12 text-center text-zinc-400 font-medium">Loading report data...</td>
                </tr>
              ) : filteredData.length === 0 ? (
                <tr>
                  <td colSpan={9} className="p-12 text-center text-zinc-400 font-medium">No orders found matching criteria.</td>
                </tr>
              ) : (
                filteredData.map((order) => {
                  const date = new Date(order.createdAt);

                  const rawLoc = order.location || order.table?.location;
                  const loc = rawLoc && rawLoc.trim() !== "" ? rawLoc : "-";
                  const tableDisplay = order.table ? `Table ${order.table.number}` : null;

                  return (
                    <tr key={order.id} className="border-b border-zinc-100 last:border-0 hover:bg-zinc-50/50 transition-colors">
                      <td className="p-5 font-bold text-zinc-900 text-sm whitespace-nowrap">
                        #{order.orderNumber || order.id.slice(-4)}
                      </td>
                      <td className="p-5 text-sm whitespace-nowrap">
                        <span className="font-bold text-zinc-700">{date.toLocaleDateString('en-GB')}</span>
                        <span className="text-zinc-400 font-medium ml-2">{date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      </td>
                      <td className="p-5 font-bold text-zinc-700 text-sm whitespace-nowrap">
                        {order.staff?.name || 'Unknown'}
                      </td>
                      <td className="p-5 font-bold text-zinc-700 text-sm whitespace-nowrap">
                        <span className="flex items-center gap-1.5">
                          {loc !== "-" && <span>{loc}</span>}
                          {loc !== "-" && tableDisplay && <span className="text-zinc-300">•</span>}
                          {tableDisplay && <span>{tableDisplay}</span>}
                          {loc === "-" && !tableDisplay && <span className="text-zinc-400">-</span>}
                        </span>
                      </td>
                      <td className="p-5 text-sm whitespace-nowrap">
                        <span className={`px-2 py-1 rounded-md text-[10px] font-black uppercase tracking-wider ${order.status === 'COMPLETED' ? 'bg-emerald-100 text-emerald-700' :
                          order.status === 'PENDING' ? 'bg-amber-100 text-amber-700' :
                            order.status === 'IN_PROGRESS' ? 'bg-blue-100 text-blue-700' :
                              'bg-rose-100 text-rose-700'
                          }`}>
                          {order.status.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="p-5 text-sm whitespace-nowrap">
                        {order.payments && order.payments.length > 0 ? (
                          <span className="bg-zinc-100 text-zinc-600 px-2 py-1 rounded-md text-xs font-bold uppercase tracking-wider">
                            {order.payments[0].method}
                          </span>
                        ) : (
                          <span className="text-zinc-400">-</span>
                        )}
                      </td>
                      <td className="p-5 font-bold text-zinc-500 text-sm whitespace-nowrap text-right">
                        ${(order.total + (order.discount || 0)).toFixed(2)}
                      </td>
                      <td className="p-5 font-bold text-zinc-500 text-sm whitespace-nowrap text-right">
                        ${(order.discount || 0).toFixed(2)}
                      </td>
                      <td className="p-5 font-black text-zinc-900 text-sm whitespace-nowrap text-right">
                        ${order.total.toFixed(2)}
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
