"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { getUser, logout } from "@/lib/auth";
import { useLanguage } from "@/lib/LanguageContext";
import Link from "next/link";
import {
  Languages,
  LayoutDashboard,
  Package,
  Coffee,
  PlusCircle,
  Receipt,
  Users,
  TrendingUp,
  Settings,
  LogOut,
  Store,
  ChevronDown,
  FileText,
  Menu
} from "lucide-react";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [user, setUser] = useState<any>(null);
  const [expandedMenus, setExpandedMenus] = useState<string[]>([]);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const { language, setLanguage, t } = useLanguage();

  useEffect(() => {
    const currentUser = getUser();
    if (!currentUser) {
      router.push("/login");
    } else {
      setUser(currentUser);
    }
  }, [router]);

  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [pathname]);

  if (!user) return null; // or a loading spinner

  const toggleMenu = (name: string) => {
    setExpandedMenus(prev => prev.includes(name) ? prev.filter(n => n !== name) : [...prev, name]);
  };

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  const navItems = [
    { name: "Dashboard", path: "/dashboard", icon: <LayoutDashboard size={20} /> },
    { name: "Inventory", path: "/inventory", icon: <Package size={20} />, adminOnly: true },
    { name: "Menu", path: "/menu", icon: <Coffee size={20} /> },
    { name: "New Order", path: "/orders/new", icon: <PlusCircle size={20} /> },
    { name: "Orders", path: "/orders", icon: <Receipt size={20} /> },
    { name: "Staff", path: "/staff", icon: <Users size={20} />, adminOnly: true },
    {
      name: "Reports",
      icon: <TrendingUp size={20} />,
      adminOnly: true,
      subItems: [
        { name: "Orders", path: "/reports/orders", icon: <FileText size={16} /> },
        { name: "Menu", path: "/reports/menu", icon: <FileText size={16} /> },
        { name: "Stock In / Out", path: "/reports/stock", icon: <FileText size={16} /> },
      ]
    },
    { name: "Settings", path: "/settings", icon: <Settings size={20} /> },
  ];

  const isNewOrderPage = pathname === "/orders/new";

  return (
    <div className="h-screen overflow-hidden bg-zinc-50 flex font-sans w-full relative">
      {/* Mobile menu overlay */}
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      {!isNewOrderPage && (
        <aside className={`
          fixed lg:relative 
          w-64 bg-white border-r border-zinc-200 flex flex-col h-full flex-shrink-0 shadow-sm z-50
          transition-transform duration-300 ease-in-out
          ${isMobileMenuOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
        `}>
          <div className="p-6 flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center shadow-sm border border-zinc-200 overflow-hidden shrink-0">
              <img src="/logo.png" alt="Logo" className="w-full h-full object-cover" />
            </div>
            <div>
              <h1 className="text-lg font-black text-zinc-900 tracking-tight leading-none">អនុវិទ្យាល័យ កាហ្វេ</h1>
              <p className="text-[10px] text-zinc-500 mt-1 uppercase tracking-widest font-bold">{user.role}</p>
            </div>
          </div>

          <nav className="flex-1 px-4 py-4 space-y-1 overflow-y-auto custom-scrollbar">
            <div className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider mb-4 px-3">{t('Navigation')}</div>

            {navItems.map((item) => {
              if (item.adminOnly && user.role !== "ADMIN") return null;

              if (item.subItems) {
                const isActive = pathname.startsWith('/reports');
                const isExpanded = expandedMenus.includes(item.name) || isActive;

                return (
                  <div key={item.name} className="flex flex-col space-y-1">
                    <button
                      onClick={() => toggleMenu(item.name)}
                      className={`flex items-center justify-between px-3 py-2.5 rounded-xl transition-all duration-200 group w-full ${isActive || isExpanded
                        ? "bg-indigo-50 text-indigo-700 font-bold shadow-sm border border-indigo-100/50"
                        : "text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900 font-medium"
                        }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`transition-colors duration-200 ${isActive || isExpanded ? "text-indigo-600" : "text-zinc-400 group-hover:text-zinc-600"}`}>
                          {item.icon}
                        </div>
                        {t(item.name)}
                      </div>
                      <ChevronDown size={16} className={`transition-transform duration-200 ${isExpanded ? "rotate-180 text-indigo-600" : "text-zinc-400 group-hover:text-zinc-600"}`} />
                    </button>

                    {/* Sub Items */}
                    {isExpanded && (
                      <div className="pl-5 pt-1 space-y-1 flex flex-col relative before:content-[''] before:absolute before:left-7 before:top-2 before:bottom-2 before:w-px before:bg-zinc-200">
                        {item.subItems.map((sub) => {
                          const isSubActive = pathname === sub.path;
                          return (
                            <Link
                              key={sub.name}
                              href={sub.path}
                              className={`flex items-center gap-3 pl-6 pr-3 py-2 rounded-xl transition-all duration-200 text-sm ${isSubActive
                                ? "text-indigo-700 font-bold"
                                : "text-zinc-500 hover:text-zinc-900 font-medium hover:bg-zinc-50"
                                }`}
                            >
                              <div className={`transition-colors duration-200 ${isSubActive ? "text-indigo-600" : "text-zinc-400"}`}>
                                {sub.icon}
                              </div>
                              {t(sub.name)}
                            </Link>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              }

              const isActive = pathname === item.path;

              return (
                <Link
                  key={item.name}
                  href={item.path!}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group ${isActive
                    ? "bg-indigo-50 text-indigo-700 font-bold shadow-sm border border-indigo-100/50"
                    : "text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900 font-medium"
                    }`}
                >
                  <div className={`transition-colors duration-200 ${isActive ? "text-indigo-600" : "text-zinc-400 group-hover:text-zinc-600"}`}>
                    {item.icon}
                  </div>
                  {t(item.name)}
                </Link>
              );
            })}
          </nav>

          <div className="p-4 mt-auto border-t border-zinc-100">
            <div className="bg-zinc-50 rounded-xl p-4 mb-4 flex items-center gap-3 border border-zinc-100">
              <div className="w-10 h-10 rounded-full bg-zinc-200 flex items-center justify-center text-zinc-600 font-bold shrink-0">
                {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-zinc-900 truncate">{user.name || 'User'}</p>
                <p className="text-xs text-zinc-500 truncate">{user.email || 'user@example.com'}</p>
              </div>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setLanguage(language === 'en' ? 'km' : 'en')}
                className="flex items-center justify-center p-2.5 rounded-xl text-zinc-600 bg-white border border-zinc-200 hover:bg-indigo-50 hover:text-indigo-600 hover:border-indigo-200 transition-colors shadow-sm"
                title="Toggle Language"
              >
                <Languages size={18} />
              </button>
              <button
                onClick={handleLogout}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-zinc-600 font-bold bg-white border border-zinc-200 hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200 transition-colors shadow-sm"
              >
                <LogOut size={18} />
                <span>{t('Logout')}</span>
              </button>
            </div>
          </div>
        </aside>
      )}

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-full overflow-hidden w-full">
        {/* Mobile Header */}
        {!isNewOrderPage && (
          <div className="lg:hidden flex items-center justify-between p-4 border-b border-zinc-200 bg-white shadow-sm flex-shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center shadow-sm border border-zinc-200 overflow-hidden shrink-0">
                <img src="/logo.png" alt="Logo" className="w-full h-full object-cover" />
              </div>
              <h1 className="text-base font-black text-zinc-900 tracking-tight">អនុវិទ្យាល័យ កាហ្វេ</h1>
            </div>
            <button
              onClick={() => setIsMobileMenuOpen(true)}
              className="p-2 bg-zinc-100 rounded-lg text-zinc-600 hover:bg-zinc-200 transition-colors"
            >
              <Menu size={20} />
            </button>
          </div>
        )}

        <div className={`flex-1 overflow-y-auto custom-scrollbar ${isNewOrderPage ? '' : 'p-4 md:p-6 lg:p-8'}`}>
          {children}
        </div>
      </main>
    </div>
  );
}

