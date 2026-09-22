"use client";

import { useState, useEffect } from "react";
import api from "@/lib/api";
import { useRouter } from "next/navigation";
import { Plus, Minus, Search, Trash2, CheckCircle2, ChevronRight, Filter, ChefHat, ArrowLeft, Banknote, CreditCard, Smartphone, X, ShoppingCart } from "lucide-react";
import toast from "react-hot-toast";
import Link from "next/link";
import ReceiptModal from "@/components/ReceiptModal";
import ABAPayWayModal from "@/components/ABAPayWayModal";
import { Combobox, ComboboxContent, ComboboxEmpty, ComboboxInput, ComboboxItem, ComboboxList } from "@/components/ui/combobox";
import { QRCodeSVG } from "qrcode.react";

export default function NewOrderPage() {
  const router = useRouter();
  const [categories, setCategories] = useState<any[]>([]);
  const [tables, setTables] = useState<any[]>([]);
  const [menuItems, setMenuItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState<string>("All Categories");

  const [cart, setCart] = useState<any[]>([]);
  const [location, setLocation] = useState("");
  const [selectedTableId, setSelectedTableId] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("Cash");
  const [pendingPayWay, setPendingPayWay] = useState<any>(null);
  const [discount, setDiscount] = useState<number | string>("");
  const [notes, setNotes] = useState("");
  const [locations, setLocations] = useState<any[]>([]);
  const [sugarLevels, setSugarLevels] = useState<any[]>([]);
  const [iceLevels, setIceLevels] = useState<any[]>([]);
  const [editingOrder, setEditingOrder] = useState<any>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [isCartOpen, setIsCartOpen] = useState(false);

  useEffect(() => {
    fetchData();
    const params = new URLSearchParams(window.location.search);
    const editId = params.get('edit');
    if (editId) {
      api.get('/orders').then(res => {
        const order = res.data.find((o: any) => o.id === editId);
        if (order) {
          setEditingOrder(order);
          setLocation(order.location || "");
          setSelectedTableId(order.tableId || "");
          setDiscount(order.discount || "");
          setNotes(order.notes || "");
          if (order.payments && order.payments.length > 0) {
            let method = order.payments[0].method;
            if (method === 'ABA_PAYWAY') setPaymentMethod('ABA_PAYWAY');
            else if (method === 'CARD') setPaymentMethod('Card');
            else setPaymentMethod('Cash');
          }

          const newCart = order.orderItems.map((oi: any) => ({
            cartItemId: Date.now().toString() + Math.random().toString(),
            menuItemId: oi.menuItemId,
            name: oi.menuItem?.name || "Unknown Item",
            price: oi.price,
            originalPrice: oi.menuItem?.price || oi.price,
            discount: 0,
            quantity: oi.quantity,
            sugar: "100%",
            ice: "100%"
          }));
          setCart(newCart);
        }
      });
    }
  }, []);

  const fetchData = async () => {
    try {
      const [menuRes, tablesRes, locationsRes, modifiersRes] = await Promise.all([
        api.get("/menu"),
        api.get("/tables"),
        api.get("/locations"),
        api.get("/modifiers")
      ]);
      setCategories(menuRes.data);

      // Flatten menu items for easy filtering
      const items = menuRes.data.reduce((acc: any[], cat: any) => [...acc, ...cat.menuItems], []);
      setMenuItems(items);
      setTables(tablesRes.data);
      setLocations(locationsRes.data);
      setSugarLevels(modifiersRes.data.sugarLevels);
      setIceLevels(modifiersRes.data.iceLevels);
    } catch (err) {
      console.error("Failed to load data", err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = (item: any) => {
    setCart(prev => [
      ...prev,
      {
        cartItemId: Date.now().toString() + Math.random().toString(),
        menuItemId: item.id,
        name: item.name,
        price: item.price - (item.discount || 0),
        originalPrice: item.price,
        discount: item.discount || 0,
        quantity: 1,
        sugar: "100%",
        ice: "100%"
      }
    ]);
  };

  const updateQuantity = (cartItemId: string, delta: number) => {
    setCart(prev => {
      return prev.map(item => {
        if (item.cartItemId === cartItemId) {
          const newQ = item.quantity + delta;
          return newQ > 0 ? { ...item, quantity: newQ } : item;
        }
        return item;
      });
    });
  };

  const updateModifier = (cartItemId: string, key: "sugar" | "ice", value: string) => {
    setCart(prev => prev.map(item =>
      item.cartItemId === cartItemId ? { ...item, [key]: value } : item
    ));
  };

  const removeItem = (cartItemId: string) => {
    setCart(prev => prev.filter(item => item.cartItemId !== cartItemId));
  };

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (pendingPayWay) {
      interval = setInterval(async () => {
        try {
          // Poll the dedicated check-status endpoint
          const res = await api.get(`/payway/check-status/${pendingPayWay.order.id}`);
          if (res.data.paid) {
            toast.success("Payment received via ABA PayWay!");

            // Mark as complete and show receipt
            const completedOrderData = {
              ...pendingPayWay.order,
              status: 'COMPLETED',
              payments: [{ method: 'ABA_PAYWAY' }],
              orderItems: cart // Pass the rich cart items which have names
            };
            setPendingPayWay(null);
            setCompletedOrder(completedOrderData);
          }
        } catch (e) {
          console.error("Failed to check PayWay status", e);
        }
      }, 3000);
    }
    return () => clearInterval(interval);
  }, [pendingPayWay, cart]);

  const [completedOrder, setCompletedOrder] = useState<any>(null);

  const handlePlaceOrder = async () => {
    if (cart.length === 0) return toast.error("Cart is empty");
    if (isSubmitting) return;

    setIsSubmitting(true);
    try {
      const orderPayload = {
        tableId: selectedTableId || null,
        location: location || null,
        items: cart.map(i => ({ 
          menuItemId: i.menuItemId, 
          quantity: i.quantity,
          sugar: i.sugar,
          ice: i.ice
        })),
        paymentMethod,
        discount: Number(discount) || 0,
        notes
      };

      let res;
      if (editingOrder) {
        res = await api.put(`/orders/${editingOrder.id}`, orderPayload);
      } else {
        res = await api.post('/orders', orderPayload);
      }

      if (paymentMethod === 'ABA_PAYWAY' && res.data.payway?.qrString) {
        setPendingPayWay({ order: res.data, qrString: res.data.payway.qrString });
        return;
      }

      // Set the completed order to show the receipt modal
      setCompletedOrder({
        ...res.data,
        orderItems: cart // Pass the rich cart items which have names
      });
      toast.success("Order placed successfully!");
    } catch (err: any) {
      console.error("Checkout failed:", err);
      toast.error(err.response?.data?.message || "Failed to place order.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCloseReceipt = () => {
    setCompletedOrder(null);
    setCart([]);
    setDiscount(0);
    setNotes("");
    setSelectedTableId("");
    setLocation("");
    setPaymentMethod("Cash");
    if (editingOrder) {
      router.push('/orders');
    }
  };

  const filteredItems = menuItems.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = activeCategory === "All Categories" || categories.find(c => c.id === item.categoryId)?.name === activeCategory;
    return matchesSearch && matchesCategory && item.isAvailable;
  });

  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const total = Math.max(0, subtotal - (Number(discount) || 0));
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
  };

  if (loading) return null;

  return (
    <div className="flex flex-col lg:flex-row h-[100dvh] bg-white relative">

      {/* Left Area - Catalog */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden h-full">
        {/* Header */}
        <div className="p-4 md:p-6 pb-2 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link href="/orders" className="w-10 h-10 rounded-full border border-zinc-200 flex items-center justify-center hover:bg-zinc-50 flex-shrink-0">
              <ArrowLeft size={20} className="text-zinc-600" />
            </Link>
            <div>
              <h1 className="text-xl md:text-2xl font-black text-zinc-900 flex items-center gap-2">
                {editingOrder ? (
                  <>
                    <span className="bg-amber-500 text-white px-2 py-0.5 rounded text-lg hidden sm:inline-block">Edit</span>
                    Order #{editingOrder.orderNumber}
                  </>
                ) : (
                  <>
                    <span className="bg-blue-600 text-white px-2 py-0.5 rounded text-lg hidden sm:inline-block">New</span>
                    Order
                  </>
                )}
              </h1>
              <p className="text-xs md:text-sm font-medium text-zinc-500 hidden sm:block">
                {editingOrder ? 'Update pending order details below' : 'Build your order by selecting items from the catalog below'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 sm:gap-3 w-full sm:w-auto">
            <button
              onClick={handlePlaceOrder}
              disabled={cart.length === 0 || isSubmitting}
              className="bg-[#111111] hover:bg-black disabled:opacity-50 disabled:cursor-not-allowed text-white px-4 md:px-5 py-2.5 rounded-xl font-bold transition-colors flex-1 sm:flex-none text-center"
            >
              {isSubmitting ? "..." : "Confirm Order"}
            </button>
            <button
              onClick={() => setIsCartOpen(true)}
              className="lg:hidden bg-indigo-50 px-4 md:px-4 py-2.5 rounded-xl font-bold text-sm text-indigo-700 flex items-center justify-center gap-2 border border-indigo-100 flex-1 sm:flex-none relative"
            >
              <ShoppingCart size={18} />
              <span>Cart</span>
              {totalItems > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-rose-500 text-white text-[10px] w-5 h-5 rounded-full flex items-center justify-center font-black shadow-sm">
                  {totalItems}
                </span>
              )}
            </button>
            <div className="hidden lg:flex bg-zinc-100 px-4 py-2.5 rounded-xl font-bold text-sm text-zinc-800 items-center gap-2 border border-zinc-200">
              <ShoppingCart size={16} /> {totalItems} Items Selected
            </div>
          </div>
        </div>

        {/* Search & Categories */}
        <div className="px-6 py-4 space-y-4">
          <div className="relative max-w-md">
            <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400" />
            <input
              type="text"
              placeholder="Search..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-zinc-50 border border-zinc-200 rounded-xl text-sm font-medium focus:outline-none focus:border-zinc-300 text-zinc-900 placeholder:text-zinc-400"
            />
          </div>

          <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
            <button
              onClick={() => setActiveCategory("All Categories")}
              className={`px-5 py-2 rounded-full text-sm font-bold whitespace-nowrap transition-colors ${activeCategory === "All Categories" ? "bg-[#111111] text-white" : "border border-zinc-200 text-zinc-600 hover:bg-zinc-50"
                }`}
            >
              All Categories
            </button>
            {categories.map(cat => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.name)}
                className={`px-5 py-2 rounded-full text-sm font-bold whitespace-nowrap transition-colors ${activeCategory === cat.name ? "bg-[#111111] text-white" : "border border-zinc-200 text-zinc-600 hover:bg-zinc-50"
                  }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        {/* Menu Grid */}
        <div className="flex-1 overflow-y-auto px-6 pb-20">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {filteredItems.map(item => (
              <div key={item.id} className="group cursor-pointer" onClick={() => handleAddToCart(item)}>
                <div className="bg-zinc-100 rounded-3xl aspect-square mb-3 flex items-center justify-center relative overflow-hidden transition-transform group-hover:scale-[1.02]">
                  {item.imageUrl ? (
                    <img src={`http://localhost:5001${item.imageUrl}`} alt={item.name} className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-4xl font-black text-zinc-300 tracking-tighter">{getInitials(item.name)}</span>
                  )}
                </div>
                <div className="px-1">
                  <h3 className="font-bold text-sm text-zinc-900 leading-tight mb-1">{item.name}</h3>
                  {item.discount > 0 ? (
                    <div className="flex justify-between items-end mt-2">
                      <div className="flex flex-col">
                        <span className="text-xs line-through text-zinc-400 mb-0.5">${item.price.toFixed(2)}</span>
                        <span className="font-black text-rose-500 text-sm leading-none">${(item.price - item.discount).toFixed(2)}</span>
                      </div>
                      <button className="w-8 h-8 rounded-full bg-[#111111] flex items-center justify-center text-white transition-colors hover:scale-105">
                        <Plus size={16} />
                      </button>
                    </div>
                  ) : (
                    <div className="flex justify-between items-center mt-2">
                      <span className="font-black text-rose-500 text-sm">${item.price.toFixed(2)}</span>
                      <button className="w-8 h-8 rounded-full bg-[#111111] flex items-center justify-center text-white transition-colors hover:scale-105">
                        <Plus size={16} />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Area - Order Summary Sidebar */}
      {/* Mobile Overlay */}
      {isCartOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setIsCartOpen(false)}
        />
      )}

      <div className={`
        fixed lg:static top-0 right-0 bottom-0 z-50 lg:z-auto
        w-[320px] sm:w-[400px] lg:w-[400px] border-l border-zinc-200 bg-white flex-col h-full shrink-0
        transition-transform duration-300 ease-in-out shadow-2xl lg:shadow-none
        ${isCartOpen ? "translate-x-0 flex" : "translate-x-full lg:translate-x-0 hidden lg:flex"}
      `}>
        <div className="p-5 border-b border-zinc-100 flex justify-between items-center bg-white">
          <h2 className="text-lg font-black text-zinc-900 flex items-center gap-2">
            <ShoppingCart size={20} /> Order Summary
          </h2>
          <div className="flex items-center gap-2">
            <span className="bg-[#111111] text-white text-xs font-bold px-2 py-1 rounded-md">{totalItems} items</span>
            <button
              onClick={() => setIsCartOpen(false)}
              className="lg:hidden w-8 h-8 flex items-center justify-center rounded-full bg-zinc-100 text-zinc-600 hover:bg-zinc-200"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          {cart.length === 0 ? (
            <div className="text-center text-zinc-400 font-medium py-10">Cart is empty</div>
          ) : (
            cart.map((item) => (
              <div key={item.cartItemId} className="flex flex-col gap-3">
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-bold text-sm text-zinc-900">{item.name}</h4>
                    <p className="font-black text-xs text-zinc-500">${item.price.toFixed(2)}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex items-center border border-zinc-200 rounded-full bg-white p-0.5">
                      <button onClick={() => updateQuantity(item.cartItemId, -1)} className="w-6 h-6 flex items-center justify-center text-zinc-500 hover:text-black">
                        <Minus size={14} />
                      </button>
                      <span className="w-6 text-center text-sm font-bold text-zinc-900">{item.quantity}</span>
                      <button onClick={() => updateQuantity(item.cartItemId, 1)} className="w-6 h-6 flex items-center justify-center text-zinc-500 hover:text-black">
                        <Plus size={14} />
                      </button>
                    </div>
                    <button onClick={() => removeItem(item.cartItemId)} className="w-7 h-7 flex items-center justify-center rounded-full bg-rose-50 text-rose-500 hover:bg-rose-100 transition-colors">
                      <X size={14} />
                    </button>
                  </div>
                </div>

                {/* Mock Modifiers */}
                <div className="flex gap-3">
                  <div className="flex-1">
                    <label className="text-[9px] font-black uppercase text-zinc-400 tracking-widest block mb-1">Sugar Level</label>
                    <Combobox
                      items={[{ id: "default", name: "Default" }, ...sugarLevels]}
                      value={item.sugar ? sugarLevels.find(l => l.name === item.sugar) || { id: "default", name: "Default" } : { id: "default", name: "Default" }}
                      onChange={val => updateModifier(item.cartItemId, "sugar", val.id === "default" ? "" : val.name)}
                      displayValue={val => val?.name || "Default"}
                    >
                      <ComboboxInput className="!p-1.5 !pr-7 !text-xs !rounded-lg bg-zinc-50 border-zinc-200" placeholder="Default" />
                      <ComboboxContent>
                        <ComboboxEmpty>No match</ComboboxEmpty>
                        <ComboboxList>
                          {(lvl: any) => (
                            <ComboboxItem key={lvl.id} value={lvl}>{lvl.name}</ComboboxItem>
                          )}
                        </ComboboxList>
                      </ComboboxContent>
                    </Combobox>
                  </div>
                  <div className="flex-1">
                    <label className="text-[9px] font-black uppercase text-zinc-400 tracking-widest block mb-1">Ice Level</label>
                    <Combobox
                      items={[{ id: "default", name: "Default" }, ...iceLevels]}
                      value={item.ice ? iceLevels.find(l => l.name === item.ice) || { id: "default", name: "Default" } : { id: "default", name: "Default" }}
                      onChange={val => updateModifier(item.cartItemId, "ice", val.id === "default" ? "" : val.name)}
                      displayValue={val => val?.name || "Default"}
                    >
                      <ComboboxInput className="!p-1.5 !pr-7 !text-xs !rounded-lg bg-zinc-50 border-zinc-200" placeholder="Default" />
                      <ComboboxContent>
                        <ComboboxEmpty>No match</ComboboxEmpty>
                        <ComboboxList>
                          {(lvl: any) => (
                            <ComboboxItem key={lvl.id} value={lvl}>{lvl.name}</ComboboxItem>
                          )}
                        </ComboboxList>
                      </ComboboxContent>
                    </Combobox>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Form Controls */}
        <div className="p-5 border-t border-zinc-100 bg-white space-y-4">
          <div className="flex gap-4">
            <div className="flex-1">
              <label className="text-[10px] font-black uppercase text-zinc-400 tracking-wider block mb-2">Location</label>
              <Combobox
                items={locations}
                value={locations.find(l => l.name === location) || (location ? { id: "custom", name: location } : null)}
                onChange={val => {
                  if (val) {
                    setLocation(val.name);
                    setSelectedTableId(""); // Reset table when location changes
                  }
                }}
                displayValue={loc => loc ? loc.name : "Select Location"}
              >
                <ComboboxInput placeholder="Select Location" className="!p-2.5 bg-white border-zinc-200" />
                <ComboboxContent>
                  <ComboboxEmpty>No location found.</ComboboxEmpty>
                  <ComboboxList>
                    {(loc: any) => (
                      <ComboboxItem key={loc.id} value={loc}>
                        {loc.name}
                      </ComboboxItem>
                    )}
                  </ComboboxList>
                </ComboboxContent>
              </Combobox>
            </div>
            <div className="flex-1">
              <label className="text-[10px] font-black uppercase text-zinc-400 tracking-wider block mb-2">Table Number</label>
              <Combobox
                items={location.toLowerCase().includes("takeaway") ? [] : tables}
                value={tables.find(t => t.id === selectedTableId) || null}
                onChange={val => {
                  if (val) {
                    setSelectedTableId(val.id);
                  }
                }}
                displayValue={(t: any) => t ? `Table ${t.number}` : (location.toLowerCase().includes("takeaway") ? "N/A (Takeaway)" : "Select Table")}
              >
                <ComboboxInput placeholder={location.toLowerCase().includes("takeaway") ? "N/A (Takeaway)" : "Select Table"} disabled={location.toLowerCase().includes("takeaway")} className="!p-2.5 bg-white border-zinc-200" />
                <ComboboxContent>
                  <ComboboxEmpty>No table found.</ComboboxEmpty>
                  <ComboboxList>
                    {(t: any) => (
                      <ComboboxItem key={t.id} value={t}>
                        Table {t.number}
                      </ComboboxItem>
                    )}
                  </ComboboxList>
                </ComboboxContent>
              </Combobox>
            </div>
          </div>

          <div>
            <label className="text-[10px] font-black uppercase text-zinc-400 tracking-wider block mb-2">Payment Method</label>
            <div className="grid grid-cols-3 gap-2 mb-2">
              <button
                onClick={() => setPaymentMethod('Cash')}
                className={`py-3 rounded-xl border flex flex-col items-center justify-center gap-1 transition-all ${paymentMethod === 'Cash' ? 'border-zinc-900 shadow-sm bg-zinc-50 text-zinc-900' : 'border-zinc-200 text-zinc-400 hover:bg-zinc-50'
                  }`}
              >
                <Banknote size={18} />
                <span className="text-[10px] font-bold">Cash</span>
              </button>
              <button
                onClick={() => setPaymentMethod('Card')}
                className={`py-3 rounded-xl border flex flex-col items-center justify-center gap-1 transition-all ${paymentMethod === 'Card' ? 'border-zinc-900 shadow-sm bg-zinc-50 text-zinc-900' : 'border-zinc-200 text-zinc-400 hover:bg-zinc-50'
                  }`}
              >
                <CreditCard size={18} />
                <span className="text-[10px] font-bold">Card</span>
              </button>
              <button
                onClick={() => setPaymentMethod('Mobile Payment')}
                className={`py-3 rounded-xl border flex flex-col items-center justify-center gap-1 transition-all ${paymentMethod === 'Mobile Payment' ? 'border-zinc-900 shadow-sm bg-zinc-50 text-zinc-900' : 'border-zinc-200 text-zinc-400 hover:bg-zinc-50'
                  }`}
              >
                <Smartphone size={18} />
                <span className="text-[10px] font-bold text-center leading-tight">Mobile<br />Payment</span>
              </button>
            </div>
            <button
              onClick={() => setPaymentMethod('ABA_PAYWAY')}
              className={`w-full py-2.5 rounded-xl border flex items-center justify-center gap-2 transition-all ${paymentMethod === 'ABA_PAYWAY' ? 'border-zinc-900 shadow-sm bg-zinc-50 text-zinc-900' : 'border-zinc-200 text-zinc-400 hover:bg-zinc-50'} font-bold text-[11px]`}
            >
              <Smartphone size={14} /> ABA PayWay
            </button>
          </div>

          <div className="flex gap-4">
            <div className="w-1/3">
              <label className="text-[10px] font-black uppercase text-zinc-400 tracking-wider block mb-2">Discount ($)</label>
              <input
                type="number"
                value={discount}
                onChange={e => setDiscount(e.target.value)}
                className="w-full text-sm font-bold text-rose-500 border border-zinc-200 rounded-xl p-2.5 focus:outline-none placeholder:text-zinc-300"
                placeholder="$ 0.00"
              />
            </div>
            <div className="flex-1">
              <label className="text-[10px] font-black uppercase text-zinc-400 tracking-wider block mb-2">Special Instructions</label>
              <input
                type="text"
                value={notes} onChange={e => setNotes(e.target.value)}
                className="w-full text-sm font-bold text-zinc-900 border border-zinc-200 rounded-xl p-2.5 focus:outline-none placeholder:text-zinc-300"
                placeholder="e.g. No sugar, extra ice..."
              />
            </div>
          </div>
        </div>

        {/* Footer Checkout */}
        <div className="p-5 pt-0 bg-white">
          <div className="bg-[#111111] rounded-2xl p-4 flex justify-between items-center shadow-lg mb-3">
            <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-widest">Total Amount</span>
            <span className="text-2xl font-black text-white">${total.toFixed(2)}</span>
          </div>
          <button
            onClick={handlePlaceOrder}
            disabled={cart.length === 0 || isSubmitting}
            className="w-full bg-[#111111] hover:bg-black disabled:bg-zinc-300 disabled:text-zinc-500 text-white py-4 rounded-2xl font-black text-lg transition-colors shadow-sm"
          >
            {isSubmitting ? "Processing..." : "Confirm Order"}
          </button>
        </div>
      </div>

      {/* Receipt Modal */}
      {completedOrder && (
        <ReceiptModal order={completedOrder} onClose={handleCloseReceipt} />
      )}

      {/* ABA PayWay QR Modal */}
      {pendingPayWay && (
        <ABAPayWayModal
          qrString={pendingPayWay.qrString}
          amount={total}
          merchantName="Yem Thongngy"
          onClose={() => setPendingPayWay(null)}
        />
      )}
    </div>
  );
}
