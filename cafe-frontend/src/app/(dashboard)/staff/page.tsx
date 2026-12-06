"use client";

import { useState, useEffect } from "react";
import api from "@/lib/api";
import { getUser } from "@/lib/auth";
import { useRouter } from "next/navigation";
import { Plus, Users, Shield, Trash2, Edit3, Mail } from "lucide-react";
import toast from "react-hot-toast";
import { Combobox, ComboboxContent, ComboboxEmpty, ComboboxInput, ComboboxItem, ComboboxList } from "@/components/ui/combobox";
import { useLanguage } from "@/lib/LanguageContext";

export default function StaffPage() {
  const { t } = useLanguage();
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [staff, setStaff] = useState<any[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({ name: "", email: "", password: "", role: "WAITER" });

  useEffect(() => {
    const currentUser = getUser();
    if (currentUser?.role !== "ADMIN") {
      router.push("/dashboard");
      return;
    }
    setUser(currentUser);
    fetchStaff();
  }, [router]);

  const fetchStaff = async () => {
    try {
      const res = await api.get("/staff");
      setStaff(res.data);
    } catch (err) {
      console.error("Failed to fetch staff", err);
    }
  };

  const openAddModal = () => {
    setEditingId(null);
    setFormData({ name: "", email: "", password: "", role: "WAITER" });
    setShowModal(true);
  };

  const openEditModal = (member: any) => {
    setEditingId(member.id);
    setFormData({ name: member.name, email: member.email, password: "", role: member.role });
    setShowModal(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.email.trim() || (!editingId && !formData.password.trim())) {
      return toast.error("Please fill in all required fields");
    }
    try {
      if (editingId) {
        await api.put(`/staff/${editingId}`, formData);
      } else {
        await api.post("/staff", formData);
      }
      setShowModal(false);
      toast.success(editingId ? "Staff member updated" : "Staff member added");
      fetchStaff();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to save staff");
    }
  };

  const handleDelete = (id: string) => {
    setDeleteConfirmId(id);
  };

  const confirmDelete = async () => {
    if (!deleteConfirmId) return;
    try {
      await api.delete(`/staff/${deleteConfirmId}`);
      toast.success("Staff member removed");
      fetchStaff();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to delete staff");
    } finally {
      setDeleteConfirmId(null);
    }
  };

  if (!user) return null;

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-black text-zinc-900 flex items-center gap-3">
            <Users size={32} className="text-indigo-600" /> 
            {t("Staff Management")}
          </h1>
          <p className="text-zinc-500 font-medium mt-1">{t("Manage employee access and roles.")}</p>
        </div>
        <button 
          onClick={openAddModal}
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl font-bold flex items-center gap-2 shadow-sm transition-colors w-full sm:w-auto justify-center"
        >
          <Plus size={20} /> {t("Add Staff")}
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-zinc-50 border-b border-zinc-200 text-sm font-bold text-zinc-600 uppercase tracking-wider">
            <tr>
              <th className="p-4">{t("Name")}</th>
              <th className="p-4">{t("Email")}</th>
              <th className="p-4">{t("Role")}</th>
              <th className="p-4">{t("Added On")}</th>
              <th className="p-4 text-right">{t("Actions")}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100">
            {staff.map((member) => (
              <tr key={member.id} className="hover:bg-zinc-50 transition-colors">
                <td className="p-4">
                  <div className="font-bold text-zinc-900">{member.name}</div>
                </td>
                <td className="p-4 text-zinc-600 font-medium flex items-center gap-2">
                  <Mail size={14} className="text-zinc-400" /> {member.email}
                </td>
                <td className="p-4">
                  <span className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                    member.role === 'ADMIN' ? 'bg-indigo-100 text-indigo-700' :
                    member.role === 'CASHIER' ? 'bg-emerald-100 text-emerald-700' :
                    'bg-amber-100 text-amber-700'
                  }`}>
                    {member.role}
                  </span>
                </td>
                <td className="p-4 text-zinc-500 font-medium text-sm">
                  {new Date(member.createdAt).toLocaleDateString()}
                </td>
                <td className="p-4 text-right">
                  <div className="flex justify-end gap-2">
                    <button 
                      onClick={() => openEditModal(member)}
                      className="p-1.5 text-zinc-400 hover:text-blue-600 bg-white rounded-md shadow-sm border border-zinc-200 transition-colors"
                      title={t("Edit Staff")}
                    >
                      <Edit3 size={16} />
                    </button>
                    <button 
                      onClick={() => handleDelete(member.id)}
                      className="p-1.5 text-zinc-400 hover:text-rose-600 bg-white rounded-md shadow-sm border border-zinc-200 transition-colors"
                      title={t("Delete Staff")}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {staff.length === 0 && (
              <tr>
                <td colSpan={5} className="p-8 text-center text-zinc-500 font-medium">
                  {t("No staff members found.")}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-visible">
            <div className="p-6 border-b border-zinc-100 flex justify-between items-center bg-zinc-50/50 rounded-t-2xl">
              <h3 className="font-bold text-xl text-zinc-900 flex items-center gap-2">
                <Shield size={20} className="text-zinc-400" /> 
                {editingId ? t('Edit Staff Member') : t('Add New Staff')}
              </h3>
              <button onClick={() => setShowModal(false)} className="text-zinc-400 hover:text-zinc-600">✕</button>
            </div>
            <form onSubmit={handleSave} className="p-6 space-y-5">
              <div>
                <label className="block text-sm font-bold text-zinc-700 mb-1.5">{t("Full Name")}</label>
                <input
                  type="text"
                  placeholder={t("e.g. John Doe")}
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="text-black placeholder:text-zinc-400 w-full p-3 border border-zinc-200 rounded-xl focus:border-zinc-900 outline-none transition-colors"
                />
              </div>
              
              <div>
                <label className="block text-sm font-bold text-zinc-700 mb-1.5">{t("Email Address")}</label>
                <input
                  type="email"
                  placeholder={t("john@cafe.com")}
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="text-black placeholder:text-zinc-400 w-full p-3 border border-zinc-200 rounded-xl focus:border-zinc-900 outline-none transition-colors"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-zinc-700 mb-1.5">
                  {t("Password")} {editingId && <span className="text-zinc-400 font-normal">{t("(Leave blank to keep current)")}</span>}
                </label>
                <input
                  type="password"
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="text-black placeholder:text-zinc-400 w-full p-3 border border-zinc-200 rounded-xl focus:border-zinc-900 outline-none transition-colors"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-zinc-700 mb-1.5">{t("Role")}</label>
                <Combobox 
                  items={[{id: "WAITER", name: t("Waiter")}, {id: "CASHIER", name: t("Cashier")}, {id: "ADMIN", name: t("Admin")}]}
                  value={{id: formData.role, name: formData.role === "WAITER" ? t("Waiter") : formData.role === "CASHIER" ? t("Cashier") : t("Admin")}}
                  onChange={(val) => setFormData({ ...formData, role: val ? val.id : "WAITER" })}
                  displayValue={(r: any) => r ? r.name : t("Select role")}
                >
                  <ComboboxInput placeholder={t("Select role")} className="!p-3 bg-white border-zinc-200" />
                  <ComboboxContent>
                    <ComboboxEmpty>{t("No role found")}</ComboboxEmpty>
                    <ComboboxList>
                      {(role: any) => <ComboboxItem key={role.id} value={role}>{role.name}</ComboboxItem>}
                    </ComboboxList>
                  </ComboboxContent>
                </Combobox>
              </div>
              
              <div className="pt-2 flex gap-3">
                <button 
                  type="button" 
                  onClick={() => setShowModal(false)}
                  className="flex-1 py-3 font-bold text-zinc-600 bg-zinc-100 rounded-xl hover:bg-zinc-200 transition-colors"
                >
                  {t("Cancel")}
                </button>
                <button 
                  type="submit"
                  className="flex-1 py-3 font-bold text-white bg-indigo-600 rounded-xl hover:bg-indigo-700 transition-colors"
                >
                  {editingId ? t('Save Changes') : t('Add Staff')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deleteConfirmId && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-[60] p-4">
          <div className="bg-white rounded-3xl shadow-xl w-full max-w-sm overflow-hidden text-center p-8 space-y-6 transform transition-all">
            <div className="w-16 h-16 bg-rose-50 border-8 border-rose-50/50 rounded-full flex items-center justify-center mx-auto">
              <Trash2 size={24} className="text-rose-500" />
            </div>
            <div>
              <h3 className="font-black text-xl text-zinc-900 mb-2">{t("Remove Staff Member?")}</h3>
              <p className="text-zinc-500 text-sm font-medium leading-relaxed">
                {t("Are you sure you want to remove this staff member? They will no longer be able to log in.")}
              </p>
            </div>
            <div className="flex gap-3">
              <button 
                onClick={() => setDeleteConfirmId(null)}
                className="flex-1 py-3 font-bold text-zinc-600 bg-zinc-100 rounded-xl hover:bg-zinc-200 transition-colors"
              >
                {t("Cancel")}
              </button>
              <button 
                onClick={confirmDelete}
                className="flex-1 py-3 font-bold text-white bg-rose-500 rounded-xl hover:bg-rose-600 transition-colors shadow-sm"
              >
                {t("Yes, Remove")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
