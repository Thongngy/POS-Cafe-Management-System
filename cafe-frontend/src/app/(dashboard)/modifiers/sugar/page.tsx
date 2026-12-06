"use client";

import { useState, useEffect } from "react";
import api from "@/lib/api";
import { getUser } from "@/lib/auth";
import { Plus, Trash2, ArrowLeft, Droplets } from "lucide-react";
import toast from "react-hot-toast";
import { useLanguage } from "@/lib/LanguageContext";
import ConfirmModal from "@/components/ConfirmModal";

export default function SugarLevelsPage() {
  const { t } = useLanguage();
  const [levels, setLevels] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [newName, setNewName] = useState("");
  
  const [deleteId, setDeleteId] = useState<string | null>(null);

  useEffect(() => {
    setUser(getUser());
    fetchLevels();
  }, []);

  const fetchLevels = async () => {
    try {
      const res = await api.get("/modifiers");
      setLevels(res.data.sugarLevels);
    } catch (err) {
      console.error("Failed to load sugar levels", err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddLevel = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) {
      return toast.error("Please enter a sugar level name");
    }
    try {
      await api.post("/modifiers/sugar", { name: newName.trim() });
      setNewName("");
      fetchLevels();
      toast.success("Sugar level added successfully");
    } catch (err: any) {
      console.error("Failed to add sugar level", err);
      toast.error(err.response?.data?.message || "Failed to add sugar level");
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await api.delete(`/modifiers/sugar/${deleteId}`);
      toast.success("Sugar level deleted successfully");
      fetchLevels();
    } catch (err: any) {
      console.error("Failed to delete sugar level", err);
      toast.error(err.response?.data?.message || "Failed to delete sugar level");
    } finally {
      setDeleteId(null);
    }
  };

  if (loading) return null;

  const isAdmin = user?.role === "ADMIN";

  return (
    <div className="p-8 max-w-[1400px] mx-auto space-y-6">
      
      {/* Header */}
      <div className="flex justify-between items-end mb-8">
        <div>
          <h1 className="text-3xl font-black text-[#111111] mb-1">{t("Sugar Levels")}</h1>
          <p className="text-zinc-500 font-medium text-sm">{t("Manage sweetness modifiers for your menu items.")}</p>
        </div>
        
        {isAdmin && (
          <form onSubmit={handleAddLevel} className="flex gap-3 items-end">
            <div>
              <label className="text-[10px] font-black uppercase text-zinc-400 tracking-wider block mb-1">{t("Level Name")}</label>
              <input
                type="text"
                placeholder={t("e.g. 100%, Less Sugar")}
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className="text-black placeholder:text-zinc-400 flex-1 p-3 border border-zinc-200 rounded-xl focus:border-zinc-900 outline-none transition-colors"
              />
            </div>
            <button type="submit" className="bg-[#111111] hover:bg-black text-white px-5 py-2.5 rounded-xl font-bold flex items-center gap-2 transition-colors">
              <Plus size={18} /> {t("Add Level")}
            </button>
          </form>
        )}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6">
        {levels.map((level) => (
          <div 
            key={level.id} 
            className="bg-pink-50/50 border border-pink-100 rounded-3xl p-6 flex flex-col justify-between transition-all duration-300 relative overflow-hidden group hover:border-pink-200 hover:shadow-lg"
          >
            <div className="flex justify-between items-start mb-6">
              <span className="bg-pink-100 text-pink-700 px-2.5 py-1 rounded-md text-[10px] font-black tracking-widest uppercase">
                {t("ACTIVE")}
              </span>
              {isAdmin && (
                <button
                  onClick={() => setDeleteId(level.id)}
                  className="w-8 h-8 flex items-center justify-center rounded-full bg-white/60 hover:bg-rose-100 text-zinc-400 hover:text-rose-500 transition-colors shadow-sm border border-black/5 backdrop-blur-sm"
                >
                  <Trash2 size={14} />
                </button>
              )}
            </div>

            <div>
              <h3 className="text-4xl font-black tracking-tighter text-pink-950">
                {level.name}
              </h3>
            </div>
          </div>
        ))}
      </div>
      
      {levels.length === 0 && (
        <div className="text-center bg-white border border-dashed border-zinc-200 rounded-3xl p-12 mt-6">
          <p className="text-zinc-400 font-bold">{t("No sugar levels found. Add your first level to get started.")}</p>
        </div>
      )}

      <ConfirmModal
        isOpen={!!deleteId}
        title={t("Delete Sugar Level?")}
        message={t("Are you sure you want to delete this sugar level? This action cannot be undone.")}
        confirmText={t("Delete")}
        cancelText={t("Cancel")}
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
        isDestructive={true}
      />
    </div>
  );
}
