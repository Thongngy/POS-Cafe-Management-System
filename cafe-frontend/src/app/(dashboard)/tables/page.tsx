"use client";

import { useState, useEffect } from "react";
import api from "@/lib/api";
import { getUser } from "@/lib/auth";
import { Plus, LayoutGrid, MapPin, Trash2, Edit2, KeySquare } from "lucide-react";
import toast from "react-hot-toast";
import { useLanguage } from "@/lib/LanguageContext";
import ConfirmModal from "@/components/ConfirmModal";

export default function TablesPage() {
  const { t } = useLanguage();
  const [tables, setTables] = useState<any[]>([]);
  const [selectedTable, setSelectedTable] = useState<any>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [newTableNumber, setNewTableNumber] = useState("");
  const [newTableLocation, setNewTableLocation] = useState("");
  const [locations, setLocations] = useState<any[]>([]);

  useEffect(() => {
    setUser(getUser());
    fetchTables();
    fetchLocations();
  }, []);

  const fetchLocations = async () => {
    try {
      const res = await api.get("/locations");
      setLocations(res.data);
      if (res.data.length > 0) setNewTableLocation(res.data[0].name);
    } catch (err) {
      console.error("Failed to load locations", err);
    }
  };

  const fetchTables = async () => {
    try {
      const res = await api.get("/tables");
      setTables(res.data);
    } catch (err) {
      console.error("Failed to load tables", err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddTable = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTableNumber) {
      return toast.error("Please enter a table number");
    }
    try {
      await api.post("/tables", { 
        number: parseInt(newTableNumber),
        location: newTableLocation
      });
      setNewTableNumber("");
      toast.success("Table added successfully");
      fetchTables();
    } catch (err: any) {
      console.error("Failed to add table", err);
      toast.error(err.response?.data?.message || "Failed to add table");
    }
  };

  const handleDeleteTable = async () => {
    if (!deleteId) return;
    try {
      await api.delete(`/tables/${deleteId}`);
      toast.success("Table deleted successfully");
      fetchTables();
    } catch (err: any) {
      console.error("Failed to delete table", err);
      toast.error(err.response?.data?.message || "Failed to delete table");
    } finally {
      setDeleteId(null);
    }
  };

  if (loading) return null;

  const isAdmin = user?.role === "ADMIN";

  return (
    <div className="p-8 max-w-[1400px] mx-auto space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-black text-[#111111] mb-1">{t("Tables Management")}</h1>
          <p className="text-zinc-500 font-medium text-sm">{t("Manage seating layouts, locations, and table statuses.")}</p>
        </div>
        
        {isAdmin && (
          <form onSubmit={handleAddTable} className="flex gap-3 items-end w-full sm:w-auto">
            <div className="flex-1 sm:flex-none">
              <label className="text-[10px] font-black uppercase text-zinc-400 tracking-wider block mb-1">{t("Table Number")}</label>
              <input
                type="number"
                placeholder={t("e.g. 15")}
                value={newTableNumber}
                onChange={(e) => setNewTableNumber(e.target.value)}
                className="w-full sm:w-24 bg-white border border-zinc-200 rounded-xl px-4 py-2.5 text-sm font-bold text-zinc-900 focus:outline-none focus:border-emerald-500 transition-colors"
              />
            </div>
            <button type="submit" className="bg-[#111111] hover:bg-black text-white px-5 py-2.5 rounded-xl font-bold flex items-center gap-2 transition-colors shrink-0">
              <Plus size={18} /> {t("Add Table")}
            </button>
          </form>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {tables.map((table) => (
          <div 
            key={table.id} 
            className="bg-white rounded-3xl p-6 border border-zinc-200 shadow-sm flex items-center justify-between group hover:shadow-md transition-all hover:border-emerald-200"
          >
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full flex items-center justify-center font-black text-lg bg-emerald-50 text-emerald-600 group-hover:bg-emerald-100 transition-colors">
                {table.number}
              </div>
              <div>
                <h3 className="text-xl font-black text-zinc-900">{t("Table")} {table.number}</h3>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {isAdmin && (
                <button
                  onClick={() => setDeleteId(table.id)}
                  className="p-2 bg-white text-zinc-400 hover:text-rose-500 hover:bg-rose-50 rounded-xl transition-colors border border-zinc-200"
                  title={t("Delete Table")}
                >
                  <Trash2 size={16} />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
      
      {tables.length === 0 && (
        <div className="text-center bg-white border border-dashed border-zinc-200 rounded-3xl p-12 mt-6">
          <p className="text-zinc-400 font-bold">{t("No tables found. Add your first table to get started.")}</p>
        </div>
      )}

      <ConfirmModal
        isOpen={!!deleteId}
        title={t("Delete Table?")}
        message={t("Are you sure you want to delete this table? This action cannot be undone.")}
        confirmText={t("Delete")}
        cancelText={t("Cancel")}
        onConfirm={handleDeleteTable}
        onCancel={() => setDeleteId(null)}
        isDestructive={true}
      />
    </div>
  );
}
