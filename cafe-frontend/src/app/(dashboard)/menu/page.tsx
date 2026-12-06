"use client";

import { useState, useEffect } from "react";
import api from "@/lib/api";
import { getUser } from "@/lib/auth";
import { Plus, Edit3, Trash2, Tag, Coffee, Settings2, Image as ImageIcon, Grid, List, UploadCloud, AlertCircle, AlertTriangle } from "lucide-react";
import toast from "react-hot-toast";
import { Combobox, ComboboxContent, ComboboxEmpty, ComboboxInput, ComboboxItem, ComboboxList } from "@/components/ui/combobox";
import { useLanguage } from "@/lib/LanguageContext";

export default function MenuPage() {
  const { t } = useLanguage();
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);

  const [activeCategoryId, setActiveCategoryId] = useState<string>("ALL");
  const [viewMode, setViewMode] = useState<"GRID" | "LIST">("GRID");

  // Modals state
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [showItemModal, setShowItemModal] = useState(false);

  const [newCatName, setNewCatName] = useState("");
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null);
  const [categoryToDelete, setCategoryToDelete] = useState<string | null>(null);
  const [itemToDelete, setItemToDelete] = useState<string | null>(null);

  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [newItem, setNewItem] = useState({ name: "", price: "", discount: "", categoryId: "", isAvailable: true, imageUrl: "" });
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    setUser(getUser());
    fetchMenu();
  }, []);

  const fetchMenu = async () => {
    try {
      const res = await api.get("/menu");
      setCategories(res.data);
    } catch (err) {
      console.error("Failed to load menu", err);
    } finally {
      setLoading(false);
    }
  };

  const isAdmin = user?.role === "ADMIN";

  // Category Actions
  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return toast.error("Please enter a category name");
    try {
      if (editingCategoryId) {
        await api.put(`/menu/categories/${editingCategoryId}`, { name: newCatName });
        toast.success("Category updated successfully");
      } else {
        await api.post("/menu/categories", { name: newCatName });
        toast.success("Category added successfully");
      }
      setNewCatName("");
      setShowCategoryModal(false);
      setEditingCategoryId(null);
      fetchMenu();
    } catch (err: any) {
      console.error("Failed to save category", err);
      toast.error(err.response?.data?.message || "Failed to save category");
    }
  };

  const openEditCategory = (cat: any) => {
    setEditingCategoryId(cat.id);
    setNewCatName(cat.name);
    setShowCategoryModal(true);
  };

  const handleDeleteCategory = async () => {
    if (!categoryToDelete) return;
    try {
      await api.delete(`/menu/categories/${categoryToDelete}`);
      toast.success("Category deleted successfully");
      if (activeCategoryId === categoryToDelete) setActiveCategoryId("ALL");
      setCategoryToDelete(null);
      fetchMenu();
    } catch (err: any) {
      console.error("Failed to delete category", err);
      toast.error(err.response?.data?.message || "Failed to delete category");
    }
  };

  // Item Actions
  const openAddItemModal = () => {
    setEditingItemId(null);
    setNewItem({
      name: "",
      price: "",
      discount: "",
      categoryId: activeCategoryId === "ALL" ? (categories[0]?.id || "") : activeCategoryId,
      isAvailable: true,
      imageUrl: ""
    });
    setImageFile(null);
    setShowItemModal(true);
  };

  const openEditItemModal = (item: any) => {
    setEditingItemId(item.id);
    setNewItem({
      name: item.name,
      price: item.price.toString(),
      discount: (item.discount || 0).toString(),
      categoryId: item.categoryId,
      isAvailable: item.isAvailable,
      imageUrl: item.imageUrl || ""
    });
    setImageFile(null);
    setShowItemModal(true);
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setImageFile(e.target.files[0]);
    }
  };

  const handleSaveItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItem.name.trim() || !newItem.price || !newItem.categoryId) {
      return toast.error("Please fill in all required fields");
    }

    try {
      setIsUploading(true);
      let finalImageUrl = newItem.imageUrl;

      // Upload image if a new file is selected
      if (imageFile) {
        const formData = new FormData();
        formData.append("image", imageFile);
        const uploadRes = await api.post("/menu/upload", formData, {
          headers: { "Content-Type": "multipart/form-data" }
        });
        finalImageUrl = uploadRes.data.imageUrl;
      }

      const payload = {
        name: newItem.name,
        price: parseFloat(newItem.price),
        discount: parseFloat(newItem.discount) || 0,
        categoryId: newItem.categoryId,
        isAvailable: newItem.isAvailable,
        imageUrl: finalImageUrl
      };

      if (editingItemId) {
        await api.put(`/menu/${editingItemId}`, payload);
      } else {
        await api.post("/menu", payload);
      }

      setShowItemModal(false);
      setImageFile(null);
      toast.success(editingItemId ? "Item updated successfully" : "Item added successfully");
      fetchMenu();
    } catch (err: any) {
      console.error("Failed to save item", err);
      toast.error(err.response?.data?.message || "Failed to save item");
    } finally {
      setIsUploading(false);
    }
  };

  const handleDeleteItem = async () => {
    if (!itemToDelete) return;
    try {
      await api.delete(`/menu/${itemToDelete}`);
      toast.success("Item deleted successfully");
      setItemToDelete(null);
      fetchMenu();
    } catch (err: any) {
      console.error("Failed to delete item", err);
      toast.error(err.response?.data?.message || "Failed to delete item");
    }
  };

  if (loading) return <div className="p-8 text-zinc-500 font-medium">Loading menu data...</div>;

  const displayCategories = activeCategoryId === "ALL"
    ? categories
    : categories.filter(c => c.id === activeCategoryId);

  return (
    <div className="max-w-7xl mx-auto space-y-8 font-sans pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-[28px] font-bold text-zinc-900 tracking-tight">{t("Menu Management")}</h2>
          <p className="text-zinc-500 mt-1">{t("Organize your offerings and update pricing in real-time.")}</p>
        </div>

        {isAdmin && (
          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                setEditingCategoryId(null);
                setNewCatName("");
                setShowCategoryModal(true);
              }}
              className="bg-white border border-zinc-200 text-zinc-700 px-4 py-2.5 rounded-xl flex items-center gap-2 text-sm font-bold hover:bg-zinc-50 transition-colors shadow-sm"
            >
              <Plus size={16} /> {t("New Category")}
            </button>
            <button
              onClick={openAddItemModal}
              className="bg-zinc-900 text-white px-5 py-2.5 rounded-xl flex items-center gap-2 text-sm font-bold hover:bg-zinc-800 transition-colors shadow-sm"
            >
              <Plus size={16} /> {t("Add Item")}
            </button>
          </div>
        )}
      </div>

      {/* Tabs and Controls */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-4 border-b border-zinc-200 pb-4">
        <div className="flex items-center gap-2 overflow-x-auto w-full no-scrollbar pb-2 md:pb-0">
          <button
            onClick={() => setActiveCategoryId("ALL")}
            className={`px-5 py-2 rounded-full text-sm font-bold whitespace-nowrap transition-all ${activeCategoryId === "ALL"
                ? "bg-zinc-900 text-white shadow-sm"
                : "bg-white border border-zinc-200 text-zinc-600 hover:bg-zinc-50"
              }`}
          >
            {t("All Items")}
          </button>
          {categories.map(cat => (
            <div key={cat.id} className={`flex items-center rounded-full transition-all border ${activeCategoryId === cat.id
                ? "bg-zinc-900 border-zinc-900 shadow-sm"
                : "bg-white border-zinc-200 hover:bg-zinc-50"
              }`}>
              <button
                onClick={() => setActiveCategoryId(cat.id)}
                className={`px-5 py-2 text-sm font-bold whitespace-nowrap transition-all ${activeCategoryId === cat.id ? "text-white" : "text-zinc-600"
                  }`}
              >
                {cat.name}
              </button>
              {isAdmin && activeCategoryId === cat.id && (
                <div className="flex items-center gap-0 pr-2">
                  <button onClick={() => openEditCategory(cat)} className="p-1.5 text-zinc-400 hover:text-white rounded-full hover:bg-zinc-800 transition-colors">
                    <Edit3 size={14} />
                  </button>
                  <button onClick={() => setCategoryToDelete(cat.id)} className="p-1.5 text-zinc-400 hover:text-rose-400 rounded-full hover:bg-zinc-800 transition-colors">
                    <Trash2 size={14} />
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="flex items-center gap-2 bg-white border border-zinc-200 rounded-lg p-1 shrink-0">
          <button
            onClick={() => setViewMode("GRID")}
            className={`p-1.5 rounded-md transition-colors ${viewMode === "GRID" ? "bg-zinc-100 text-zinc-900" : "text-zinc-400 hover:text-zinc-600"}`}
          >
            <Grid size={18} />
          </button>
          <button
            onClick={() => setViewMode("LIST")}
            className={`p-1.5 rounded-md transition-colors ${viewMode === "LIST" ? "bg-zinc-100 text-zinc-900" : "text-zinc-400 hover:text-zinc-600"}`}
          >
            <List size={18} />
          </button>
        </div>
      </div>

      {/* Menu Display */}
      <div className="space-y-12">
        {displayCategories.map((category) => (
          <div key={category.id} className="space-y-6">
            <div className="flex items-center gap-3">
              <h3 className="text-xl font-bold text-zinc-900">{category.name}</h3>
              <span className="bg-zinc-100 text-zinc-500 text-xs font-bold px-2.5 py-1 rounded-full">
                {category.menuItems.length} {t("items")}
              </span>
            </div>

            {category.menuItems.length === 0 ? (
              <div className="p-8 border-2 border-dashed border-zinc-200 rounded-2xl text-center">
                <Coffee size={32} className="mx-auto text-zinc-300 mb-3" />
                <p className="text-zinc-500 font-medium">{t("No items in this category yet.")}</p>
                {isAdmin && (
                  <button
                    onClick={openAddItemModal}
                    className="text-blue-600 font-bold text-sm mt-2 hover:underline"
                  >
                    {t("Add the first item")}
                  </button>
                )}
              </div>
            ) : (
              <div className={viewMode === "GRID"
                ? "grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5"
                : "flex flex-col gap-3"
              }>
                {category.menuItems.map((item: any) => (
                  <div
                    key={item.id}
                    className={`bg-white border border-zinc-200 rounded-2xl hover:border-zinc-300 hover:shadow-md transition-all group overflow-hidden ${viewMode === "GRID" ? "flex flex-col h-40" : "flex items-center justify-between p-4"
                      }`}
                  >
                    {viewMode === "GRID" ? (
                      <>
                        <div className="relative h-40 bg-zinc-100 flex items-center justify-center overflow-hidden border-b border-zinc-100">
                          {item.imageUrl ? (
                            <img src={`http://localhost:5001${item.imageUrl}`} alt={item.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                          ) : (
                            <ImageIcon size={32} className="text-zinc-300" />
                          )}
                          {!item.isAvailable && (
                            <div className="absolute top-3 left-3 bg-rose-100/90 backdrop-blur-sm text-rose-700 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase shadow-sm">
                              {t("Sold Out")}
                            </div>
                          )}
                        </div>
                        <div className="p-4 flex-1">
                          <h4 className="font-bold text-zinc-800 leading-tight mb-1">{item.name}</h4>
                          <div className="flex items-center gap-2">
                            <p className="text-emerald-600 font-black text-lg">${(item.price - (item.discount || 0)).toFixed(2)}</p>
                            {item.discount > 0 && (
                              <p className="text-zinc-400 font-bold text-sm line-through">${item.price.toFixed(2)}</p>
                            )}
                          </div>
                        </div>
                        {isAdmin && (
                          <div className="bg-zinc-50 px-4 py-3 border-t border-zinc-100 flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button onClick={() => openEditItemModal(item)} className="p-1.5 text-zinc-400 hover:text-blue-600 bg-white rounded-md shadow-sm border border-zinc-200">
                              <Edit3 size={14} />
                            </button>
                            <button onClick={() => setItemToDelete(item.id)} className="p-1.5 text-zinc-400 hover:text-rose-600 bg-white rounded-md shadow-sm border border-zinc-200">
                              <Trash2 size={14} />
                            </button>
                          </div>
                        )}
                      </>
                    ) : (
                      <>
                        <div className="flex items-center gap-4">
                          <div className="w-14 h-14 bg-zinc-50 rounded-xl flex items-center justify-center border border-zinc-100 overflow-hidden shrink-0">
                            {item.imageUrl ? (
                              <img src={`http://localhost:5001${item.imageUrl}`} alt={item.name} className="w-full h-full object-cover" />
                            ) : (
                              <Coffee size={20} className="text-zinc-400" />
                            )}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <h4 className="font-bold text-zinc-800">{item.name}</h4>
                              {!item.isAvailable && (
                                <span className="bg-rose-100 text-rose-700 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase">{t("Sold Out")}</span>
                              )}
                            </div>
                            <div className="flex items-center gap-2">
                              <p className="text-emerald-600 font-bold">${(item.price - (item.discount || 0)).toFixed(2)}</p>
                              {item.discount > 0 && (
                                <p className="text-zinc-400 font-bold text-xs line-through">${item.price.toFixed(2)}</p>
                              )}
                            </div>
                          </div>
                        </div>
                        {isAdmin && (
                          <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button onClick={() => openEditItemModal(item)} className="p-2 text-zinc-400 hover:text-blue-600 bg-zinc-50 rounded-lg hover:bg-blue-50 transition-colors">
                              <Edit3 size={16} />
                            </button>
                            <button onClick={() => setItemToDelete(item.id)} className="p-2 text-zinc-400 hover:text-rose-600 bg-zinc-50 rounded-lg hover:bg-rose-50 transition-colors">
                              <Trash2 size={16} />
                            </button>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Add Category Modal */}
      {showCategoryModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm overflow-visible">
            <div className="p-5 border-b border-zinc-100 flex justify-between items-center bg-zinc-50/50 rounded-t-2xl">
              <h3 className="font-bold text-lg text-zinc-900 flex items-center gap-2">
                <Tag size={18} className="text-zinc-400" /> {editingCategoryId ? t("Edit Category") : t("New Category")}
              </h3>
              <button onClick={() => { setShowCategoryModal(false); setEditingCategoryId(null); }} className="text-zinc-400 hover:text-zinc-600">✕</button>
            </div>
            <form onSubmit={handleAddCategory} className="p-6">
              <label className="block text-sm font-bold text-zinc-700 mb-2">{t("Category Name")}</label>
              <input
                type="text"
                placeholder={t("e.g. Hot Beverages")}
                value={newCatName}
                onChange={(e) => setNewCatName(e.target.value)}
                className="text-black placeholder:text-zinc-400 w-full p-3 border border-zinc-200 rounded-xl focus:border-zinc-900 outline-none transition-colors mb-6"
              />
              <button type="submit" className="w-full py-3 font-bold text-white bg-zinc-900 rounded-xl hover:bg-zinc-800 transition-colors">
                {editingCategoryId ? t("Update Category") : t("Create Category")}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Delete Category Confirmation Modal */}
      {categoryToDelete && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-xl w-full max-w-[400px] overflow-hidden p-6 border-t-[6px] border-rose-600">
            <div className="flex items-start gap-4 mb-6">
              <div className="w-12 h-12 rounded-full bg-rose-50 flex items-center justify-center shrink-0">
                <AlertTriangle className="text-rose-600" size={24} />
              </div>
              <div>
                <h3 className="font-extrabold text-xl text-zinc-900 mb-1">{t("Delete Category?")}</h3>
                <p className="text-zinc-500 font-medium">{t("Items in this category will become uncategorized.")}</p>
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => setCategoryToDelete(null)}
                className="px-6 py-2.5 rounded-[14px] border-2 border-zinc-300 text-zinc-800 font-bold hover:bg-zinc-50 transition-colors"
              >
                {t("Cancel")}
              </button>
              <button
                onClick={handleDeleteCategory}
                className="px-6 py-2.5 rounded-[14px] bg-[#e60000] text-white font-bold hover:bg-red-700 transition-colors"
              >
                {t("Delete")}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Item Confirmation Modal */}
      {itemToDelete && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-xl w-full max-w-[400px] overflow-hidden p-6 border-t-[6px] border-rose-600">
            <div className="flex items-start gap-4 mb-6">
              <div className="w-12 h-12 rounded-full bg-rose-50 flex items-center justify-center shrink-0">
                <AlertTriangle className="text-rose-600" size={24} />
              </div>
              <div>
                <h3 className="font-extrabold text-xl text-zinc-900 mb-1">{t("Delete Menu Item?")}</h3>
                <p className="text-zinc-500 font-medium">{t("Are you sure you want to delete this menu item?")}</p>
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <button 
                onClick={() => setItemToDelete(null)}
                className="px-6 py-2.5 rounded-[14px] border-2 border-zinc-300 text-zinc-800 font-bold hover:bg-zinc-50 transition-colors"
              >
                {t("Cancel")}
              </button>
              <button 
                onClick={handleDeleteItem}
                className="px-6 py-2.5 rounded-[14px] bg-[#e60000] text-white font-bold hover:bg-red-700 transition-colors"
              >
                {t("Delete")}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add/Edit Item Modal */}
      {showItemModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-visible">
            <div className="p-6 border-b border-zinc-100 flex justify-between items-center bg-zinc-50/50 rounded-t-2xl">
              <h3 className="font-bold text-xl text-zinc-900 flex items-center gap-2">
                <Coffee size={20} className="text-zinc-400" />
                {editingItemId ? t('Edit Menu Item') : t('New Menu Item')}
              </h3>
              <button onClick={() => setShowItemModal(false)} className="text-zinc-400 hover:text-zinc-600">✕</button>
            </div>
            <form onSubmit={handleSaveItem} className="p-6 space-y-5">
              <div>
                <label className="block text-sm font-bold text-zinc-700 mb-1.5">{t("Item Name")}</label>
                <input
                  type="text"
                  placeholder={t("e.g. Cappuccino")}
                  value={newItem.name}
                  onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
                  className="text-black placeholder:text-zinc-400 w-full p-3 border border-zinc-200 rounded-xl focus:border-zinc-900 outline-none transition-colors"
                />
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-bold text-zinc-700 mb-1.5">{t("Price")} ($)</label>
                  <div className="relative">
                    <span className="absolute left-3 top-3.5 text-zinc-400 text-sm">$</span>
                    <input
                      type="number"
                      step="0.01"
                      placeholder="0.00"
                      value={newItem.price}
                      onChange={(e) => setNewItem({ ...newItem, price: e.target.value })}
                      className="text-black placeholder:text-zinc-400 w-full p-3 pl-8 border border-zinc-200 rounded-xl focus:border-zinc-900 outline-none transition-colors"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-bold text-zinc-700 mb-1.5">{t("Discount")} ($)</label>
                  <div className="relative">
                    <span className="absolute left-3 top-3.5 text-zinc-400 text-sm">$</span>
                    <input
                      type="number"
                      step="0.01"
                      placeholder="0.00"
                      value={newItem.discount}
                      onChange={(e) => setNewItem({ ...newItem, discount: e.target.value })}
                      className="text-black placeholder:text-zinc-400 w-full p-3 pl-8 border border-zinc-200 rounded-xl focus:border-zinc-900 outline-none transition-colors"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-bold text-zinc-700 mb-1.5">{t("Category")}</label>
                  <Combobox 
                    items={categories}
                    value={categories.find(c => c.id === newItem.categoryId) || null}
                    onChange={(val) => setNewItem({ ...newItem, categoryId: val ? val.id : "" })}
                    displayValue={(c: any) => c ? c.name : t("Select category")}
                  >
                    <ComboboxInput placeholder={t("Select category")} className="!p-3 bg-white border-zinc-200" />
                    <ComboboxContent>
                      <ComboboxEmpty>{t("No category found")}</ComboboxEmpty>
                      <ComboboxList>
                        {(c: any) => <ComboboxItem key={c.id} value={c}>{c.name}</ComboboxItem>}
                      </ComboboxList>
                    </ComboboxContent>
                  </Combobox>
                </div>
              </div>

              {/* Image Upload */}
              <div>
                <label className="block text-sm font-bold text-zinc-700 mb-1.5">{t("Item Image")}</label>
                <div className="relative border-2 border-dashed border-zinc-200 rounded-xl hover:border-zinc-400 transition-colors bg-zinc-50 group cursor-pointer overflow-hidden">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                  />
                  {imageFile ? (
                    <div className="p-4 flex items-center gap-3">
                      <div className="w-12 h-12 rounded-lg bg-zinc-200 overflow-hidden">
                        <img src={URL.createObjectURL(imageFile)} className="w-full h-full object-cover" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold text-zinc-900 truncate">{imageFile.name}</p>
                        <p className="text-xs text-zinc-500">{(imageFile.size / 1024).toFixed(1)} KB</p>
                      </div>
                    </div>
                  ) : newItem.imageUrl ? (
                    <div className="p-4 flex items-center gap-3">
                      <div className="w-12 h-12 rounded-lg bg-zinc-200 overflow-hidden">
                        <img src={`http://localhost:5001${newItem.imageUrl}`} className="w-full h-full object-cover" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold text-zinc-900 truncate">{t("Current Image")}</p>
                        <p className="text-xs text-zinc-500">{t("Click or drag to change")}</p>
                      </div>
                    </div>
                  ) : (
                    <div className="p-6 flex flex-col items-center justify-center text-zinc-400 group-hover:text-zinc-600">
                      <UploadCloud size={28} className="mb-2" />
                      <p className="text-sm font-bold">{t("Click to upload image")}</p>
                      <p className="text-xs">{t("JPG, PNG, GIF")}</p>
                    </div>
                  )}
                </div>
              </div>

              <label className="flex items-center gap-3 p-4 border border-zinc-200 rounded-xl cursor-pointer hover:bg-zinc-50 transition-colors">
                <input
                  type="checkbox"
                  checked={newItem.isAvailable}
                  onChange={(e) => setNewItem({ ...newItem, isAvailable: e.target.checked })}
                  className="w-5 h-5 accent-zinc-900"
                />
                <span className="font-bold text-zinc-700 text-sm">{t("Item is available for sale")}</span>
              </label>

              <div className="pt-2 flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowItemModal(false)}
                  className="flex-1 py-3 font-bold text-zinc-600 bg-zinc-100 rounded-xl hover:bg-zinc-200 transition-colors"
                >
                  {t("Cancel")}
                </button>
                <button
                  type="submit"
                  disabled={isUploading}
                  className="flex-1 py-3 font-bold text-white bg-zinc-900 rounded-xl hover:bg-zinc-800 transition-colors disabled:opacity-50"
                >
                  {isUploading ? t('Saving...') : editingItemId ? t('Save Changes') : t('Create Item')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
