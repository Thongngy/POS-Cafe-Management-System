"use client";

import { useState, useEffect, useRef } from "react";
import api from "@/lib/api";
import { ArrowLeft, Upload, CheckCircle2, QrCode } from "lucide-react";
import Link from "next/link";
import toast from "react-hot-toast";
import { useLanguage } from "@/lib/LanguageContext";

export default function PaymentSettingsPage() {
  const { t } = useLanguage();
  const [khqrImage, setKhqrImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const res = await api.get("/settings/KHQR_IMAGE");
      if (res.data && res.data.value) {
        setKhqrImage(res.data.value);
      }
    } catch (err: any) {
      if (err.response?.status !== 404) {
        console.error("Failed to load KHQR setting", err);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("image", file);

    setUploading(true);
    try {
      const res = await api.post("/settings/KHQR_IMAGE/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      setKhqrImage(res.data.value);
      toast.success("KHQR uploaded successfully");
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Upload failed");
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  if (loading) return null;

  return (
    <div className="p-8 max-w-[1400px] mx-auto space-y-6">
      <div className="flex items-center gap-4 mb-8">
        <Link href="/settings" className="w-10 h-10 rounded-full border border-zinc-200 flex items-center justify-center hover:bg-zinc-50 transition-colors">
          <ArrowLeft size={20} className="text-zinc-600" />
        </Link>
        <div>
          <h1 className="text-3xl font-black text-[#111111] mb-1 flex items-center gap-2">
            {t("Payment Setup")}
          </h1>
          <p className="text-zinc-500 font-medium text-sm">{t("Configure KHQR and mobile payments")}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-white border border-zinc-200 rounded-3xl p-8 shadow-sm">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-12 h-12 bg-amber-50 rounded-2xl flex items-center justify-center">
              <QrCode size={24} className="text-amber-600" />
            </div>
            <div>
              <h2 className="text-xl font-black text-zinc-900">{t("KHQR Static Image")}</h2>
              <p className="text-sm font-medium text-zinc-500">{t("Upload your static KHQR for mobile payments")}</p>
            </div>
          </div>

          <div className="bg-zinc-50 rounded-2xl border-2 border-dashed border-zinc-200 p-8 flex flex-col items-center justify-center min-h-[300px]">
            {khqrImage ? (
              <div className="relative group w-full flex flex-col items-center">
                <img 
                  src={`http://localhost:5001${khqrImage}`} 
                  alt="KHQR" 
                  className="max-h-[400px] object-contain rounded-xl shadow-md border border-zinc-100"
                />
                <button 
                  onClick={() => fileInputRef.current?.click()}
                  className="mt-6 bg-[#111111] text-white px-6 py-2.5 rounded-xl font-bold hover:bg-black transition-colors"
                  disabled={uploading}
                >
                  {uploading ? t("Uploading...") : t("Change Image")}
                </button>
              </div>
            ) : (
              <div className="text-center">
                <div className="w-16 h-16 bg-white rounded-full shadow-sm flex items-center justify-center mx-auto mb-4 text-zinc-400">
                  <QrCode size={32} />
                </div>
                <h3 className="text-lg font-bold text-zinc-900 mb-1">{t("No KHQR Uploaded")}</h3>
                <p className="text-zinc-500 text-sm mb-6 max-w-[250px] mx-auto">
                  {t("Upload your bank's static KHQR code image to display it during checkout.")}
                </p>
                <button 
                  onClick={() => fileInputRef.current?.click()}
                  className="bg-[#111111] text-white px-6 py-2.5 rounded-xl font-bold hover:bg-black transition-colors flex items-center gap-2 mx-auto"
                  disabled={uploading}
                >
                  <Upload size={18} />
                  {uploading ? t("Uploading...") : t("Upload Image")}
                </button>
              </div>
            )}
            
            <input 
              type="file" 
              ref={fileInputRef} 
              className="hidden" 
              accept="image/*"
              onChange={handleImageUpload}
            />
          </div>
        </div>

        <div>
          <div className="bg-emerald-50 rounded-3xl p-8 border border-emerald-100">
            <h3 className="text-xl font-black text-emerald-900 mb-4 flex items-center gap-2">
              <CheckCircle2 size={24} className="text-emerald-600" />
              {t("How it works")}
            </h3>
            <ul className="space-y-4 text-emerald-800 font-medium">
              <li className="flex items-start gap-3">
                <span className="bg-emerald-200 text-emerald-900 w-6 h-6 rounded-full flex items-center justify-center font-bold text-sm shrink-0">1</span>
                {t("Upload a screenshot or downloaded image of your KHQR.")}
              </li>
              <li className="flex items-start gap-3">
                <span className="bg-emerald-200 text-emerald-900 w-6 h-6 rounded-full flex items-center justify-center font-bold text-sm shrink-0">2</span>
                <span dangerouslySetInnerHTML={{ __html: t("During checkout, when you select <strong>Mobile Payment</strong>, this image will automatically pop up.") }} />
              </li>
              <li className="flex items-start gap-3">
                <span className="bg-emerald-200 text-emerald-900 w-6 h-6 rounded-full flex items-center justify-center font-bold text-sm shrink-0">3</span>
                {t("Show the screen to the customer to scan and pay.")}
              </li>
              <li className="flex items-start gap-3">
                <span className="bg-emerald-200 text-emerald-900 w-6 h-6 rounded-full flex items-center justify-center font-bold text-sm shrink-0">4</span>
                <span dangerouslySetInnerHTML={{ __html: t("Once you verify the transaction on your bank app, click <strong>Payment Received</strong> to complete the order.") }} />
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
