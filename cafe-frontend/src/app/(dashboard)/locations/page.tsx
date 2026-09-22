"use client";

import { useState, useEffect } from "react";
import api from "@/lib/api";
import { getUser } from "@/lib/auth";
import { Plus, Trash2, MapPin } from "lucide-react";
import toast from "react-hot-toast";

export default function LocationsPage() {
  const [locations, setLocations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [newLocationName, setNewLocationName] = useState("");

  useEffect(() => {
    setUser(getUser());
    fetchLocations();
  }, []);

  const fetchLocations = async () => {
    try {
      const res = await api.get("/locations");
      setLocations(res.data);
    } catch (err) {
      console.error("Failed to load locations", err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddLocation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLocationName.trim()) {
      return toast.error("Please enter a location name");
    }
    try {
      await api.post("/locations", { name: newLocationName.trim() });
      setNewLocationName("");
      toast.success("Location added successfully");
      fetchLocations();
    } catch (err: any) {
      console.error("Failed to add location", err);
      toast.error(err.response?.data?.message || "Failed to add location");
    }
  };

  const handleDeleteLocation = async (id: string) => {
    if (!confirm("Are you sure you want to delete this location? Tables currently assigned to it will retain the name string, but it won't be selectable for new tables.")) return;

    try {
      await api.delete(`/locations/${id}`);
      toast.success("Location deleted successfully");
    } catch (err: any) {
      console.error("Failed to delete location", err);
      toast.error(err.response?.data?.message || "Failed to delete location");
    }
  };

  if (loading) return null;

  const isAdmin = user?.role === "ADMIN";

  return (
    <div className="p-8 max-w-[1400px] mx-auto space-y-6">

      {/* Header */}
      <div className="flex justify-between items-end mb-8">
        <div>
          <h1 className="text-3xl font-black text-[#111111] mb-1">Locations Management</h1>
          <p className="text-zinc-500 font-medium text-sm">Create and manage custom seating zones and areas.</p>
        </div>

        {isAdmin && (
          <form onSubmit={handleAddLocation} className="flex gap-3 items-end">
            <div>
              <label className="text-[10px] font-black uppercase text-zinc-400 tracking-wider block mb-1">Location Name</label>
              <input
                type="text"
                placeholder="e.g. VIP Room"
                value={newLocationName}
                onChange={(e) => setNewLocationName(e.target.value)}
                className="w-48 bg-white border border-zinc-200 rounded-xl px-4 py-2.5 text-sm font-bold text-zinc-900 focus:outline-none focus:border-emerald-500 transition-colors"
              />
            </div>
            <button type="submit" className="bg-[#111111] hover:bg-black text-white px-5 py-2.5 rounded-xl font-bold flex items-center gap-2 transition-colors">
              <Plus size={18} /> Add Location
            </button>
          </form>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {locations.map((loc) => (
          <div
            key={loc.id}
            className="bg-white rounded-3xl p-6 border border-zinc-200 shadow-sm flex items-center justify-between group hover:shadow-md transition-all hover:border-emerald-200"
          >
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-600 group-hover:bg-emerald-100 transition-colors">
                <MapPin size={20} />
              </div>
              <h3 className="text-xl font-black text-zinc-900">{loc.name}</h3>
            </div>
            {isAdmin && (
              <button
                onClick={() => handleDeleteLocation(loc.id)}
                className="w-10 h-10 rounded-full flex items-center justify-center text-zinc-300 hover:text-rose-500 hover:bg-rose-50 transition-colors"
              >
                <Trash2 size={16} />
              </button>
            )}
          </div>
        ))}
      </div>

      {locations.length === 0 && (
        <div className="text-center bg-white border border-dashed border-zinc-200 rounded-3xl p-12 mt-6">
          <p className="text-zinc-400 font-bold">No locations found. Add your first zone to get started.</p>
        </div>
      )}
    </div>
  );
}
