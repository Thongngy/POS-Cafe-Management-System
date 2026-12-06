"use client";

import { useState, useEffect } from "react";
import api from "@/lib/api";
import { getUser } from "@/lib/auth";
import { useRouter } from "next/navigation";
import { Wifi, Save, ArrowLeft, Trash2, Plus } from "lucide-react";
import Link from "next/link";
import { toast } from "react-hot-toast";
import { useLanguage } from "@/lib/LanguageContext";
import ConfirmModal from "@/components/ConfirmModal";

export default function WifiSettingsPage() {
  const { t } = useLanguage();
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  
  const [networks, setNetworks] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // New network form
  const [newSsid, setNewSsid] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [isAdding, setIsAdding] = useState(false);
  
  const [deleteId, setDeleteId] = useState<string | null>(null);

  useEffect(() => {
    const currentUser = getUser();
    if (currentUser?.role !== "ADMIN") {
      router.push("/dashboard");
      return;
    }
    setUser(currentUser);
    fetchNetworks();
  }, [router]);

  const fetchNetworks = async () => {
    try {
      const res = await api.get('/wifi');
      setNetworks(res.data);
    } catch (err) {
      console.error("Failed to fetch Wi-Fi networks", err);
      toast.error(t("Failed to load Wi-Fi networks."));
    } finally {
      setIsLoading(false);
    }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSsid.trim()) {
      toast.error(t("Network name is required"));
      return;
    }

    setIsAdding(true);
    try {
      const res = await api.post('/wifi', { ssid: newSsid, password: newPassword });
      setNetworks([...networks, res.data]);
      setNewSsid("");
      setNewPassword("");
      toast.success(t("Wi-Fi network added successfully!"));
    } catch (error) {
      console.error("Failed to add Wi-Fi network", error);
      toast.error(t("Failed to add network."));
    } finally {
      setIsAdding(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;

    try {
      await api.delete(`/wifi/${deleteId}`);
      setNetworks(networks.filter(n => n.id !== deleteId));
      toast.success(t("Network deleted"));
    } catch (error) {
      console.error("Failed to delete network", error);
      toast.error(t("Failed to delete network."));
    } finally {
      setDeleteId(null);
    }
  };

  if (!user || isLoading) return null;

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-8 font-sans">
      
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link 
          href="/settings"
          className="w-10 h-10 bg-white border border-zinc-200 rounded-full flex items-center justify-center text-zinc-500 hover:text-zinc-900 hover:bg-zinc-50 transition-colors shadow-sm"
        >
          <ArrowLeft size={18} />
        </Link>
        <div>
          <h1 className="text-3xl font-black text-zinc-900 tracking-tight flex items-center gap-3">
            <Wifi size={32} className="text-teal-500" />
            {t("Wi-Fi Settings")}
          </h1>
          <p className="text-zinc-500 mt-1">{t("Manage the Wi-Fi credentials displayed on customer receipts.")}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Add Network Form */}
        <div className="lg:col-span-1">
          <form onSubmit={handleAdd} className="bg-white border border-zinc-200 rounded-3xl p-6 shadow-sm space-y-5 sticky top-8">
            <h2 className="font-black text-zinc-900 text-lg">{t("Add Network")}</h2>
            
            <div>
              <label className="block text-[10px] font-black uppercase text-zinc-400 tracking-wider mb-2">
                {t("Network Name (SSID)")}
              </label>
              <input 
                type="text" 
                value={newSsid}
                onChange={(e) => setNewSsid(e.target.value)}
                placeholder={t("e.g. Cafe_Guest")}
                className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-2.5 font-bold text-zinc-900 outline-none focus:border-teal-500 transition-colors"
              />
            </div>

            <div>
              <label className="block text-[10px] font-black uppercase text-zinc-400 tracking-wider mb-2">
                {t("Wi-Fi Password")}
              </label>
              <input 
                type="text" 
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder={t("Leave blank if no password")}
                className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-2.5 font-bold text-zinc-900 outline-none focus:border-teal-500 transition-colors"
              />
            </div>

            <button
              type="submit"
              disabled={isAdding || !newSsid.trim()}
              className="w-full bg-teal-500 hover:bg-teal-600 disabled:opacity-50 text-white font-bold py-3 px-4 rounded-xl transition-colors flex items-center justify-center gap-2 shadow-lg shadow-teal-500/25 mt-4"
            >
              <Plus size={18} />
              {isAdding ? t("Adding...") : t("Add Network")}
            </button>
          </form>
        </div>

        {/* Networks Table */}
        <div className="lg:col-span-2">
          <div className="bg-white border border-zinc-200 rounded-3xl shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-zinc-50 border-b border-zinc-200">
                    <th className="px-6 py-4 text-[10px] font-black text-zinc-400 uppercase tracking-widest">{t("Network Name")}</th>
                    <th className="px-6 py-4 text-[10px] font-black text-zinc-400 uppercase tracking-widest">{t("Password")}</th>
                    <th className="px-6 py-4 text-[10px] font-black text-zinc-400 uppercase tracking-widest text-right">{t("Actions")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {networks.length === 0 ? (
                    <tr>
                      <td colSpan={3} className="px-6 py-8 text-center text-zinc-500 font-medium">
                        {t("No Wi-Fi networks added yet.")}
                      </td>
                    </tr>
                  ) : (
                    networks.map((network) => (
                      <tr key={network.id} className="hover:bg-zinc-50/50 transition-colors">
                        <td className="px-6 py-4 font-bold text-zinc-900">
                          {network.ssid}
                        </td>
                        <td className="px-6 py-4 text-zinc-600 font-medium">
                          {network.password || <span className="text-zinc-400 italic">{t("No password")}</span>}
                        </td>
                        <td className="px-6 py-4 text-right">
                          <button
                            onClick={() => setDeleteId(network.id)}
                            className="text-zinc-400 hover:text-rose-500 transition-colors p-2 rounded-lg hover:bg-rose-50"
                            title={t("Delete")}
                          >
                            <Trash2 size={18} />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      <ConfirmModal
        isOpen={!!deleteId}
        title={t("Delete Network?")}
        message={t("Are you sure you want to delete this network? This action cannot be undone.")}
        confirmText={t("Delete")}
        cancelText={t("Cancel")}
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
        isDestructive={true}
      />
    </div>
  );
}
