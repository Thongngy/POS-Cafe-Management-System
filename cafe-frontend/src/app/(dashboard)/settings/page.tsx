"use client";

import Link from "next/link";

export default function SettingsPage() {
  return (
    <div className="p-8 max-w-[1400px] mx-auto space-y-6">
      <div className="mb-8">
        <h1 className="text-3xl font-black text-[#111111] mb-1">Settings</h1>
        <p className="text-zinc-500 font-medium text-sm">Configure your cafe preferences and infrastructure</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Tables Card */}
        <Link 
          href="/tables"
          className="bg-white border border-zinc-200 rounded-3xl p-8 flex flex-col items-center justify-center text-center hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group"
        >
          <div className="w-16 h-16 bg-indigo-50 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-indigo-100 transition-colors">
            <span className="text-3xl">🍽️</span>
          </div>
          <h3 className="text-xl font-black text-zinc-900 mb-2">Tables</h3>
          <p className="text-sm font-medium text-zinc-500">Manage seating, table statuses, and mapping.</p>
        </Link>

        {/* Locations Card */}
        <Link 
          href="/locations"
          className="bg-white border border-zinc-200 rounded-3xl p-8 flex flex-col items-center justify-center text-center hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group"
        >
          <div className="w-16 h-16 bg-emerald-50 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-emerald-100 transition-colors">
            <span className="text-3xl">📍</span>
          </div>
          <h3 className="text-xl font-black text-zinc-900 mb-2">Locations</h3>
          <p className="text-sm font-medium text-zinc-500">Create custom zones and seating areas.</p>
        </Link>

        {/* Sugar Levels Card */}
        <Link 
          href="/modifiers/sugar"
          className="bg-white border border-zinc-200 rounded-3xl p-8 flex flex-col items-center justify-center text-center hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group"
        >
          <div className="w-16 h-16 bg-pink-50 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-pink-100 transition-colors">
            <span className="text-3xl">🍬</span>
          </div>
          <h3 className="text-xl font-black text-zinc-900 mb-2">Sugar Levels</h3>
          <p className="text-sm font-medium text-zinc-500">Manage sweetness modifiers for drinks.</p>
        </Link>

        {/* Ice Levels Card */}
        <Link 
          href="/modifiers/ice"
          className="bg-white border border-zinc-200 rounded-3xl p-8 flex flex-col items-center justify-center text-center hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group"
        >
          <div className="w-16 h-16 bg-sky-50 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-sky-100 transition-colors">
            <span className="text-3xl">🧊</span>
          </div>
          <h3 className="text-xl font-black text-zinc-900 mb-2">Ice Levels</h3>
          <p className="text-sm font-medium text-zinc-500">Manage ice modifiers for drinks.</p>
        </Link>
      </div>
    </div>
  );
}
