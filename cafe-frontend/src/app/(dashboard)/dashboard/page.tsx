"use client";

import { useEffect, useState } from "react";
import { getUser } from "@/lib/auth";
import Link from "next/link";
import { useLanguage } from "@/lib/LanguageContext";

export default function DashboardOverview() {
  const [user, setUser] = useState<any>(null);
  const { t } = useLanguage();

  useEffect(() => {
    setUser(getUser());
  }, []);

  if (!user) return null;

  return (
    <div className="flex flex-col items-center justify-center h-full min-h-[70vh]">
      <h1 className="text-4xl font-bold text-gray-800 mb-4">
        {t("Welcome back,")} {user.name}!
      </h1>
      <p className="text-lg text-gray-600 mb-8">
        {t("You are logged in as")} <span className="font-semibold text-blue-600">{user.role}</span>.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-4xl">
        <Link href="/orders" className="block p-6 bg-white border rounded-xl shadow-sm hover:shadow-md hover:border-blue-300 transition-all text-center">
          <div className="text-4xl mb-3">🛒</div>
          <h2 className="text-xl font-bold text-gray-800 mb-2">{t("POS / Orders")}</h2>
          <p className="text-gray-500">{t("Take new orders and manage current ones.")}</p>
        </Link>
        
        <Link href="/tables" className="block p-6 bg-white border rounded-xl shadow-sm hover:shadow-md hover:border-blue-300 transition-all text-center">
          <div className="text-4xl mb-3">🍽️</div>
          <h2 className="text-xl font-bold text-gray-800 mb-2">{t("Tables")}</h2>
          <p className="text-gray-500">{t("Manage seating and table statuses.")}</p>
        </Link>

        {user.role === "ADMIN" && (
          <Link href="/menu" className="block p-6 bg-white border rounded-xl shadow-sm hover:shadow-md hover:border-blue-300 transition-all text-center">
            <div className="text-4xl mb-3">📋</div>
            <h2 className="text-xl font-bold text-gray-800 mb-2">{t("Menu")}</h2>
            <p className="text-gray-500">{t("Add or edit categories and menu items.")}</p>
          </Link>
        )}
      </div>
    </div>
  );
}
