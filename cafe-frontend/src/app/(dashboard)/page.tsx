"use client";

import { useEffect, useState } from "react";
import { getUser } from "@/lib/auth";

export default function DashboardPage() {
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    setUser(getUser());
  }, []);

  if (!user) return null;

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800 mb-6">
        Welcome, {user.name}!
      </h2>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Quick Stats Cards */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
          <h3 className="text-gray-500 text-sm font-medium">Today's Orders</h3>
          <p className="text-3xl font-bold text-gray-800 mt-2">12</p>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
          <h3 className="text-gray-500 text-sm font-medium">Active Tables</h3>
          <p className="text-3xl font-bold text-gray-800 mt-2">4</p>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
          <h3 className="text-gray-500 text-sm font-medium">Low Stock Items</h3>
          <p className="text-3xl font-bold text-red-600 mt-2">3</p>
        </div>
      </div>
    </div>
  );
}
