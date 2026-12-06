"use client";

import { useState, useEffect } from "react";
import api from "@/lib/api";
import { getUser } from "@/lib/auth";
import { useRouter } from "next/navigation";
import { Package, Plus, AlertCircle, AlertTriangle, Trash2, Edit3, Save, History, Box, Search, ChevronRight, ChevronDown, Activity, Link as LinkIcon, Link2, RefreshCw } from "lucide-react";
import toast from "react-hot-toast";
import { Combobox, ComboboxContent, ComboboxEmpty, ComboboxInput, ComboboxItem, ComboboxList } from "@/components/ui/combobox";
import { useLanguage } from "@/lib/LanguageContext";
import ConfirmModal from "@/components/ConfirmModal";

export default function InventoryPage() {
  const { t } = useLanguage();
  const [items, setItems] = useState<any[]>([]);
  const [recipes, setRecipes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState<"ALL" | "RECIPES">("ALL");
  const [expandedRecipeId, setExpandedRecipeId] = useState<string | null>(null);
  const router = useRouter();

  const [showAddModal, setShowAddModal] = useState(false);
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [newItem, setNewItem] = useState({ name: "", quantity: "", unit: "", reorderLevel: "" });

  // Batch state
  const [showBatchModal, setShowBatchModal] = useState(false);
  const [batchItemId, setBatchItemId] = useState<string | null>(null);
  const [newBatch, setNewBatch] = useState({ quantity: "", expiresAt: "" });

  // History state
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [historyItemId, setHistoryItemId] = useState<string | null>(null);
  const [historyData, setHistoryData] = useState<any[]>([]);

  // Recipe linking state
  const [linkIngredientId, setLinkIngredientId] = useState("");
  const [linkQuantity, setLinkQuantity] = useState("");

  // Delete states
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleteRecipeIngredientId, setDeleteRecipeIngredientId] = useState<string | null>(null);

  useEffect(() => {
    const currentUser = getUser();
    if (currentUser?.role !== "ADMIN") {
      router.push("/dashboard");
    } else {
      setUser(currentUser);
      fetchData();
    }
  }, [router]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [invRes, recRes] = await Promise.all([
        api.get("/inventory"),
        api.get("/inventory/recipes")
      ]);
      setItems(invRes.data);
      setRecipes(recRes.data);
    } catch (err) {
      console.error("Failed to load inventory data", err);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItem.name.trim() || !newItem.quantity || !newItem.unit.trim() || !newItem.reorderLevel) {
      return toast.error("Please fill in all required fields");
    }
    try {
      if (editingItemId) {
        await api.put(`/inventory/${editingItemId}`, {
          name: newItem.name,
          quantity: parseFloat(newItem.quantity),
          unit: newItem.unit,
          reorderLevel: parseFloat(newItem.reorderLevel),
        });
      } else {
        await api.post("/inventory", {
          name: newItem.name,
          quantity: parseFloat(newItem.quantity),
          unit: newItem.unit,
          reorderLevel: parseFloat(newItem.reorderLevel),
        });
      }
      toast.success(editingItemId ? "Inventory item updated" : "Inventory item added");
      closeModal();
      fetchData();
    } catch (err: any) {
      console.error("Failed to save inventory item", err);
      toast.error(err.response?.data?.message || "Failed to save inventory item");
    }
  };

  const openEditModal = (item: any) => {
    setEditingItemId(item.id);
    setNewItem({
      name: item.name,
      quantity: item.quantity.toString(),
      unit: item.unit,
      reorderLevel: item.reorderLevel.toString()
    });
    setShowAddModal(true);
  };

  const closeModal = () => {
    setShowAddModal(false);
    setEditingItemId(null);
    setNewItem({ name: "", quantity: "", unit: "", reorderLevel: "" });
  };

  const handleDeleteItem = async () => {
    if (!deleteId) return;
    try {
      await api.delete(`/inventory/${deleteId}`);
      toast.success("Inventory item deleted");
      fetchData();
    } catch (err: any) {
      console.error("Failed to delete item", err);
      toast.error(err.response?.data?.message || "Failed to delete item");
    } finally {
      setDeleteId(null);
    }
  };

  const handleSaveBatch = async (e: React.FormEvent) => {
    e.preventDefault();
    const qty = parseFloat(newBatch.quantity);
    if (!qty || isNaN(qty) || qty <= 0) return toast.error("Invalid quantity");

    try {
      await api.post(`/inventory/${batchItemId}/batches`, {
        quantity: qty,
        expiresAt: newBatch.expiresAt || null
      });
      toast.success("Stock batch added successfully");
      setShowBatchModal(false);
      setNewBatch({ quantity: "", expiresAt: "" });
      fetchData();
    } catch (err: any) {
      console.error("Failed to add batch", err);
      toast.error(err.response?.data?.message || "Failed to add stock batch");
    }
  };

  const openHistoryModal = async (id: string) => {
    setHistoryItemId(id);
    setShowHistoryModal(true);
    setHistoryData([]);
    try {
      const res = await api.get(`/inventory/${id}/history`);
      setHistoryData(res.data);
    } catch (err: any) {
      toast.error("Failed to fetch history");
    }
  };

  const handleLinkIngredient = async (menuItemId: string) => {
    if (!linkIngredientId || !linkQuantity) return;
    try {
      await api.post("/inventory/recipes", {
        menuItemId,
        inventoryItemId: linkIngredientId,
        quantityUsed: parseFloat(linkQuantity)
      });
      setLinkIngredientId("");
      setLinkQuantity("");
      toast.success("Ingredient linked successfully");
      fetchData();
    } catch (err: any) {
      console.error("Failed to link ingredient", err);
      toast.error(err.response?.data?.message || "Failed to link ingredient");
    }
  };

  const handleUnlinkIngredient = async () => {
    if (!deleteRecipeIngredientId) return;
    try {
      await api.delete(`/inventory/recipes/${deleteRecipeIngredientId}`);
      toast.success("Ingredient removed from recipe");
      fetchData();
    } catch (err: any) {
      console.error("Failed to unlink ingredient", err);
      toast.error(err.response?.data?.message || "Failed to unlink ingredient");
    } finally {
      setDeleteRecipeIngredientId(null);
    }
  };

  if (loading || !user) return <div className="p-8">Loading inventory...</div>;

  const totalIngredients = items.length;
  const lowStockCount = items.filter(i => i.quantity > 0 && i.quantity <= i.reorderLevel).length;
  const outOfStockCount = items.filter(i => i.quantity <= 0).length;

  const filteredItems = items.filter(item =>
    item.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto space-y-8 font-sans pb-12">

      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-[28px] font-bold text-zinc-900 tracking-tight">{t("Inventory Manager")}</h2>
          <p className="text-zinc-500 mt-1">{t("Track and manage your cafe's ingredients and supplies")}</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="bg-zinc-900 text-white px-5 py-2.5 rounded-full flex items-center gap-2 text-sm font-medium hover:bg-zinc-800 transition-colors shadow-sm w-full sm:w-auto justify-center"
        >
          <Plus size={18} />
          {t("Add Item")}
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-zinc-200/60 shadow-sm flex flex-col justify-between h-32">
          <div className="flex justify-between items-start">
            <span className="text-xs font-bold text-zinc-500 tracking-wider uppercase">{t("Total Ingredients")}</span>
            <div className="w-10 h-10 rounded-xl bg-zinc-100 flex items-center justify-center text-zinc-600">
              <Package size={20} />
            </div>
          </div>
          <div className="text-3xl font-black text-zinc-900">{totalIngredients}</div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-zinc-200/60 shadow-sm flex flex-col justify-between h-32">
          <div className="flex justify-between items-start">
            <span className="text-xs font-bold text-zinc-500 tracking-wider uppercase">{t("Low Stock Alerts")}</span>
            <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center text-amber-600">
              <AlertTriangle size={20} />
            </div>
          </div>
          <div className="text-3xl font-black text-amber-600">{lowStockCount}</div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-zinc-200/60 shadow-sm flex flex-col justify-between h-32">
          <div className="flex justify-between items-start">
            <span className="text-xs font-bold text-zinc-500 tracking-wider uppercase">{t("Out of Stock")}</span>
            <div className="w-10 h-10 rounded-xl bg-rose-50 flex items-center justify-center text-rose-500">
              <Trash2 size={20} />
            </div>
          </div>
          <div className="text-3xl font-black text-rose-600">{outOfStockCount}</div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 mt-4 bg-zinc-50 p-1.5 w-full sm:w-max overflow-x-auto rounded-full border border-zinc-200 no-scrollbar">
        <button
          onClick={() => setActiveTab("ALL")}
          className={`px-5 py-2 rounded-full text-sm font-bold transition-all whitespace-nowrap ${activeTab === "ALL" ? "bg-white shadow-sm text-zinc-900" : "text-zinc-500 hover:text-zinc-900"}`}
        >
          {t("All Ingredients")}
        </button>
        <button
          onClick={() => setActiveTab("RECIPES")}
          className={`px-5 py-2 rounded-full text-sm font-bold transition-all whitespace-nowrap ${activeTab === "RECIPES" ? "bg-white shadow-sm text-zinc-900" : "text-zinc-500 hover:text-zinc-900"}`}
        >
          {t("Restock by Menu Item")}
        </button>
      </div>

      {activeTab === "ALL" ? (
        /* Main Table Section */
        <div className="bg-white border border-zinc-200/80 rounded-2xl shadow-sm overflow-hidden flex flex-col">
          {/* Table Toolbar */}
          <div className="p-4 sm:p-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-zinc-100">
            <div className="flex items-center gap-3 text-zinc-900 font-bold text-lg">
              <Package size={20} className="text-zinc-400" />
              {t("Inventory")}
            </div>
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" size={16} />
              <input
                type="text"
                placeholder={t("Search...")}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-zinc-200 rounded-xl text-sm focus:outline-none focus:border-zinc-400 transition-colors"
              />
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-zinc-50/50">
                <tr>
                  <th className="px-6 py-4 font-bold text-zinc-900 text-xs tracking-wider">{t("Ingredient")}</th>
                  <th className="px-6 py-4 font-bold text-zinc-900 text-xs tracking-wider">{t("Current Stock")}</th>
                  <th className="px-6 py-4 font-bold text-zinc-900 text-xs tracking-wider">{t("Unit")}</th>
                  <th className="px-6 py-4 font-bold text-zinc-900 text-xs tracking-wider">{t("Status")}</th>
                  <th className="px-6 py-4 font-bold text-zinc-900 text-xs tracking-wider">{t("Receive Stock")}</th>
                  <th className="px-6 py-4 font-bold text-zinc-900 text-xs tracking-wider text-right">{t("Actions")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {filteredItems.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-zinc-500">{t("No ingredients found.")}</td>
                  </tr>
                ) : (
                  filteredItems.map((item) => {
                    const isLowStock = item.quantity > 0 && item.quantity <= item.reorderLevel;
                    const isOutOfStock = item.quantity <= 0;

                    return (
                      <tr key={item.id} className="hover:bg-zinc-50/50 transition-colors group">
                        <td className="px-6 py-5 font-semibold text-zinc-900">{item.name}</td>
                        <td className="px-6 py-5">
                          <div className="font-bold text-zinc-900">{item.quantity.toFixed(2)}</div>
                          <div className="text-[11px] text-zinc-400 font-medium mt-0.5">{t("min:")} {item.reorderLevel.toFixed(2)}</div>
                        </td>
                        <td className="px-6 py-5 text-zinc-500">{item.unit}</td>
                        <td className="px-6 py-5">
                          {isOutOfStock ? (
                            <span className="inline-flex items-center gap-1.5 bg-rose-50 text-rose-600 px-2.5 py-1 rounded-full text-xs font-bold">
                              <span className="w-1.5 h-1.5 rounded-full bg-rose-500"></span> {t("Out of Stock")}
                            </span>
                          ) : isLowStock ? (
                            <span className="inline-flex items-center gap-1.5 bg-amber-50 text-amber-600 px-2.5 py-1 rounded-full text-xs font-bold">
                              <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span> {t("Low Stock")}
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-600 px-2.5 py-1 rounded-full text-xs font-bold">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> {t("In Stock")}
                            </span>
                          )}
                        </td>
                        <td className="px-6 py-5">
                          <div className="flex gap-2">
                            <button
                              onClick={() => {
                                setBatchItemId(item.id);
                                setNewBatch({ quantity: "", expiresAt: "" });
                                setShowBatchModal(true);
                              }}
                              className="text-xs font-bold bg-zinc-900 text-white px-4 py-2 rounded-lg hover:bg-zinc-800 transition-colors shadow-sm flex items-center gap-1.5"
                            >
                              <Plus size={14} /> {t("Add Batch")}
                            </button>
                            <button
                              onClick={() => openHistoryModal(item.id)}
                              className="text-xs font-bold bg-zinc-100 text-zinc-600 px-3 py-2 rounded-lg hover:bg-zinc-200 hover:text-zinc-900 transition-colors"
                            >
                              <History size={14} />
                            </button>
                          </div>
                        </td>
                        <td className="px-6 py-5 text-right">
                          <div className="flex items-center justify-end gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button
                              onClick={() => openEditModal(item)}
                              className="text-zinc-400 hover:text-blue-600 transition-colors"
                            >
                              <Edit3 size={16} />
                            </button>
                            <button
                              onClick={() => setDeleteId(item.id)}
                              className="text-zinc-400 hover:text-rose-600 transition-colors"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Recipes / Menu Item Restock Section */
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-sm text-zinc-500 font-medium px-2 pb-2">
            <AlertTriangle size={16} />
            {t("Click a menu item to see its ingredients, add stock, or link new ingredients — all in one place.")}
          </div>

          {recipes.map(menuItem => {
            const isExpanded = expandedRecipeId === menuItem.id;
            return (
              <div key={menuItem.id} className="bg-white border border-zinc-200 rounded-xl shadow-sm overflow-visible transition-all">
                <button
                  onClick={() => setExpandedRecipeId(isExpanded ? null : menuItem.id)}
                  className={`w-full px-6 py-4 flex items-center gap-3 hover:bg-zinc-50 transition-colors rounded-t-xl ${!isExpanded ? 'rounded-b-xl' : ''}`}
                >
                  {isExpanded ? <ChevronDown size={20} className="text-zinc-400" /> : <ChevronRight size={20} className="text-zinc-400" />}
                  <span className="font-bold text-zinc-900 text-lg">{menuItem.name}</span>
                </button>

                {isExpanded && (
                  <div className="px-6 pb-6 pt-2 border-t border-zinc-100">
                    <div className="border border-zinc-200 rounded-xl overflow-hidden mb-6">
                      <table className="w-full text-left text-sm">
                        <thead className="bg-zinc-50/50">
                          <tr>
                            <th className="px-6 py-3 font-bold text-zinc-900 text-xs">{t("Ingredient")}</th>
                            <th className="px-6 py-3 font-bold text-zinc-900 text-xs">{t("Per Item")}</th>
                            <th className="px-6 py-3 font-bold text-zinc-900 text-xs">{t("Current Stock")}</th>
                            <th className="px-6 py-3 font-bold text-zinc-900 text-xs">{t("Status")}</th>
                            <th className="px-6 py-3 font-bold text-zinc-900 text-xs">{t("Add Stock")}</th>
                            <th className="px-6 py-3 font-bold text-zinc-900 text-xs text-right"></th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-zinc-100">
                          {menuItem.recipe.length === 0 ? (
                            <tr>
                              <td colSpan={6} className="px-6 py-6 text-center text-zinc-500 text-sm">{t("No ingredients linked to this item yet.")}</td>
                            </tr>
                          ) : (
                            menuItem.recipe.map((r: any) => {
                              const invItem = r.inventoryItem;
                              const isLowStock = invItem.quantity <= invItem.reorderLevel;

                              return (
                                <tr key={r.id} className="hover:bg-zinc-50 transition-colors">
                                  <td className="px-6 py-4 font-bold text-zinc-900">{invItem.name}</td>
                                  <td className="px-6 py-4 text-zinc-500 font-medium">{r.quantityUsed.toFixed(2)} {invItem.unit}</td>
                                  <td className="px-6 py-4 font-bold text-zinc-900">{invItem.quantity.toFixed(2)} {invItem.unit}</td>
                                  <td className="px-6 py-4">
                                    <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${isLowStock ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-700'
                                      }`}>
                                      {isLowStock ? t('LOW') : t('OK')}
                                    </span>
                                  </td>
                                  <td className="px-6 py-4">
                                    <div className="flex gap-2">
                                      <button
                                        onClick={() => {
                                          setBatchItemId(invItem.id);
                                          setNewBatch({ quantity: "", expiresAt: "" });
                                          setShowBatchModal(true);
                                        }}
                                        className="text-xs font-bold bg-zinc-900 text-white px-4 py-2 rounded-lg hover:bg-zinc-800 transition-colors shadow-sm flex items-center gap-1.5"
                                      >
                                        <Plus size={14} /> {t("Add Batch")}
                                      </button>
                                      <button
                                        onClick={() => openHistoryModal(invItem.id)}
                                        className="text-xs font-bold bg-zinc-100 text-zinc-600 px-3 py-2 rounded-lg hover:bg-zinc-200 hover:text-zinc-900 transition-colors"
                                      >
                                        <History size={14} />
                                      </button>
                                    </div>
                                  </td>
                                  <td className="px-6 py-4 text-right">
                                      <button
                                        onClick={() => setDeleteRecipeIngredientId(r.id)}
                                        className="text-zinc-400 hover:text-rose-500 transition-colors p-1"
                                      >
                                      <Trash2 size={16} />
                                    </button>
                                  </td>
                                </tr>
                              );
                            })
                          )}
                        </tbody>
                      </table>
                    </div>

                    {/* Link New Ingredient Section */}
                    <div className="bg-zinc-50 border border-zinc-200 rounded-xl p-5">
                      <div className="flex items-center gap-2 text-xs font-bold text-zinc-500 uppercase tracking-wider mb-4">
                        <Link2 size={14} /> {t("Link Ingredient")}
                      </div>
                      <div className="flex items-end gap-4">
                        <div className="flex-1">
                          <Combobox
                            items={items.filter(i => !menuItem.recipe.some((r: any) => r.inventoryItemId === i.id))}
                            value={items.find(i => i.id === linkIngredientId) || null}
                            onChange={(val) => setLinkIngredientId(val ? val.id : "")}
                            displayValue={(i: any) => i ? `${i.name} (${i.unit})` : t("Select ingredient...")}
                          >
                            <ComboboxInput placeholder={t("Select ingredient...")} className="!p-2.5 bg-white border-zinc-200" />
                            <ComboboxContent>
                              <ComboboxEmpty>{t("No ingredient found")}</ComboboxEmpty>
                              <ComboboxList>
                                {(item: any) => <ComboboxItem key={item.id} value={item}>{item.name} ({item.unit})</ComboboxItem>}
                              </ComboboxList>
                            </ComboboxContent>
                          </Combobox>
                        </div>
                        <div className="w-48">
                          <label className="block text-[10px] font-bold text-zinc-500 mb-1">{t("Qty per item")}</label>
                          <input
                            type="number"
                            step="0.01"
                            placeholder={t("e.g. 30")}
                            value={linkQuantity}
                            onChange={(e) => setLinkQuantity(e.target.value)}
                            className="text-black placeholder:text-zinc-400 w-full p-2.5 border border-zinc-200 rounded-lg text-sm bg-white outline-none focus:border-zinc-400"
                          />
                        </div>
                        <button
                          onClick={() => handleLinkIngredient(menuItem.id)}
                          className="bg-zinc-500 hover:bg-zinc-600 text-white px-5 py-2.5 rounded-lg text-sm font-bold transition-colors flex items-center gap-2"
                        >
                          <Plus size={16} /> {t("Link")}
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Add Item Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-visible">
            <div className="p-6 border-b border-zinc-100 flex justify-between items-center rounded-t-2xl">
              <h3 className="font-bold text-xl text-zinc-900">{editingItemId ? t('Edit Ingredient') : t('Add New Ingredient')}</h3>
              <button onClick={closeModal} className="text-zinc-400 hover:text-zinc-600">✕</button>
            </div>
            <form onSubmit={handleSaveItem} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-bold text-zinc-700 mb-1">{t("Ingredient Name")}</label>
                <input
                  type="text"
                  placeholder={t("e.g. Arabica Beans")}
                  value={newItem.name}
                  onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
                  className="text-black placeholder:text-zinc-400 w-full p-3 border border-zinc-200 rounded-xl focus:border-zinc-900 outline-none transition-colors"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-zinc-700 mb-1">{t("Initial Quantity")}</label>
                  <input
                    type="number"
                    step="0.01"
                    value={newItem.quantity}
                    onChange={(e) => setNewItem({ ...newItem, quantity: e.target.value })}
                    className="text-black placeholder:text-zinc-400 w-full p-3 border border-zinc-200 rounded-xl focus:border-zinc-900 outline-none transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-zinc-700 mb-1">{t("Measurement Unit")}</label>
                  <input
                    type="text"
                    placeholder={t("kg, L, bags")}
                    value={newItem.unit}
                    onChange={(e) => setNewItem({ ...newItem, unit: e.target.value })}
                    className="text-black placeholder:text-zinc-400 w-full p-3 border border-zinc-200 rounded-xl focus:border-zinc-900 outline-none transition-colors"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-bold text-zinc-700 mb-1">{t("Reorder Alert Level")}</label>
                <input
                  type="number"
                  step="0.01"
                  value={newItem.reorderLevel}
                  onChange={(e) => setNewItem({ ...newItem, reorderLevel: e.target.value })}
                  className="text-black placeholder:text-zinc-400 w-full p-3 border border-zinc-200 rounded-xl focus:border-zinc-900 outline-none transition-colors"
                />
                <p className="text-xs text-zinc-500 mt-1">{t("You'll be alerted when stock falls below this amount.")}</p>
              </div>

              <div className="pt-4 flex gap-3">
                <button
                  type="button"
                  onClick={closeModal}
                  className="flex-1 py-3 font-bold text-zinc-600 bg-zinc-100 rounded-xl hover:bg-zinc-200 transition-colors"
                >
                  {t("Cancel")}
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 font-bold text-white bg-zinc-900 rounded-xl hover:bg-zinc-800 transition-colors"
                >
                  {editingItemId ? t('Save Changes') : t('Save Ingredient')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Batch Modal */}
      {showBatchModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-visible">
            <div className="p-6 border-b border-zinc-100 flex justify-between items-center rounded-t-2xl">
              <h3 className="font-bold text-xl text-zinc-900">{t("Receive Stock Batch")}</h3>
              <button onClick={() => setShowBatchModal(false)} className="text-zinc-400 hover:text-zinc-600">✕</button>
            </div>
            <form onSubmit={handleSaveBatch} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-bold text-zinc-700 mb-1">{t("Quantity Received")}</label>
                <input
                  type="number"
                  step="0.01"
                  placeholder={t("e.g. 50")}
                  value={newBatch.quantity}
                  onChange={(e) => setNewBatch({ ...newBatch, quantity: e.target.value })}
                  className="text-black placeholder:text-zinc-400 w-full p-3 border border-zinc-200 rounded-xl focus:border-zinc-900 outline-none transition-colors"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-zinc-700 mb-1">{t("Expiration Date (Optional)")}</label>
                <input
                  type="date"
                  value={newBatch.expiresAt}
                  onChange={(e) => setNewBatch({ ...newBatch, expiresAt: e.target.value })}
                  className="text-black placeholder:text-zinc-400 w-full p-3 border border-zinc-200 rounded-xl focus:border-zinc-900 outline-none transition-colors"
                />
              </div>

              <div className="pt-4 flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowBatchModal(false)}
                  className="flex-1 py-3 text-zinc-600 font-bold bg-zinc-100 hover:bg-zinc-200 rounded-xl transition-colors"
                >
                  {t("Cancel")}
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 text-white font-bold bg-zinc-900 hover:bg-zinc-800 rounded-xl transition-colors flex items-center justify-center gap-2"
                >
                  <Save size={18} /> {t("Receive")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* History Modal */}
      {showHistoryModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden flex flex-col max-h-[80vh]">
            <div className="p-6 border-b border-zinc-100 flex justify-between items-center bg-zinc-50/50">
              <div className="flex items-center gap-3">
                <div className="bg-zinc-200/50 p-2 rounded-lg">
                  <History size={20} className="text-zinc-600" />
                </div>
                <h3 className="font-bold text-xl text-zinc-900">{t("Inventory History")}</h3>
              </div>
              <button onClick={() => setShowHistoryModal(false)} className="text-zinc-400 hover:text-zinc-600 transition-colors">✕</button>
            </div>

            <div className="flex-1 overflow-y-auto p-2">
              {historyData.length === 0 ? (
                <div className="p-8 text-center text-zinc-500 font-medium flex flex-col items-center gap-2">
                  <Activity size={32} className="text-zinc-300" />
                  {t("No transactions found for this item.")}
                </div>
              ) : (
                <div className="divide-y divide-zinc-100">
                  {historyData.map((txn, idx) => {
                    const isStockIn = txn.type === 'STOCK_IN';
                    const dateStr = new Date(txn.createdAt).toLocaleDateString();
                    const timeStr = new Date(txn.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

                    return (
                      <div key={txn.id || idx} className="p-4 hover:bg-zinc-50/50 transition-colors flex items-center justify-between">
                        <div>
                          <p className="text-sm font-bold text-zinc-900">{txn.reason || (isStockIn ? t("Received Stock") : t("Stock Consumed"))}</p>
                          <p className="text-xs text-zinc-400 mt-0.5">{dateStr} at {timeStr}</p>
                        </div>
                        <div className={`font-black text-sm px-3 py-1.5 rounded-lg ${isStockIn ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-600"}`}>
                          {isStockIn ? "+" : "-"}{txn.quantity.toFixed(2)}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        isOpen={!!deleteId}
        title={t("Delete Item?")}
        message={t("Are you sure you want to delete this inventory item? This action cannot be undone.")}
        confirmText={t("Delete")}
        cancelText={t("Cancel")}
        onConfirm={handleDeleteItem}
        onCancel={() => setDeleteId(null)}
        isDestructive={true}
      />

      <ConfirmModal
        isOpen={!!deleteRecipeIngredientId}
        title={t("Remove Ingredient?")}
        message={t("Remove this ingredient from the recipe?")}
        confirmText={t("Remove")}
        cancelText={t("Cancel")}
        onConfirm={handleUnlinkIngredient}
        onCancel={() => setDeleteRecipeIngredientId(null)}
        isDestructive={true}
      />
    </div>
  );
}
