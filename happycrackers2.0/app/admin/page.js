"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Package, ShoppingCart, ReceiptText } from "lucide-react";
import { adminApi, getApiError } from "@/lib/api";

export default function AdminDashboard() {
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [billing, setBilling] = useState(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    Promise.all([adminApi.get("/products/admin/all"), adminApi.get("/orders"), adminApi.get("/invoices/dashboard")])
      .then(([productRes, orderRes, billingRes]) => {
        setProducts(productRes.data);
        setOrders(orderRes.data);
        setBilling(billingRes.data);
      })
      .catch((error) => setMessage(getApiError(error, "Unable to load dashboard data")));
  }, []);

  const cards = [
    ["Products", products.length, Package, "/admin/products"],
    ["Orders", orders.length, ShoppingCart, "/admin/orders"],
    ["Today's Sales", `₹${Number(billing?.todaySales || 0).toLocaleString("en-IN")}`, ReceiptText, "/admin/billing"],
  ];

  return (
    <div>
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl tracking-tighter">Admin Dashboard</h1>
          <p className="mt-1 text-sm text-gray-600">Overview of the store.</p>
        </div>
        <Link href="/admin/addproducts" className="border border-black bg-black px-4 py-2 text-center text-sm text-white lg:hover:bg-[#151515]">
          Add Product
        </Link>
      </div>

      {message && <p className="mb-4 border border-black p-3 text-sm">{message}</p>}

      <div className="grid gap-3 sm:grid-cols-3">
        {cards.map(([label, value, Icon, href]) => (
          <Link key={label} href={href} className="border border-black p-4">
            <div className="mb-6 flex justify-between"><Icon size={20} /><span className="text-xs uppercase tracking-widest text-gray-500">Live</span></div>
            <p className="text-xs uppercase tracking-widest text-gray-500">{label}</p>
            <p className="mt-2 text-2xl tracking-tighter">{value}</p>
          </Link>
        ))}
      </div>

      <section className="mt-6 border border-black">
        <div className="flex items-center justify-between border-b border-black p-4">
          <div><h2 className="text-lg tracking-tighter">Recent Orders</h2><p className="text-sm text-gray-600">Latest store activity</p></div>
          <Link href="/admin/orders" className="text-sm underline">View all</Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-sm">
            <thead className="border-b border-black bg-black text-white">
              <tr><th className="p-2 text-left">Order</th><th className="p-2 text-left">Customer</th><th className="p-2 text-left">Total</th><th className="p-2 text-left">Status</th></tr>
            </thead>
            <tbody>
              {orders.slice(0, 5).map((order, index) => {
                const details = order.orderDetails || {};
                const status = details.status || (details.orderStatus?.closed ? "closed" : "pending");
                return <tr key={order._id} className="border-b border-black last:border-b-0"><td className="p-2">#{String(index + 1).padStart(4, "0")}</td><td className="p-2">{order.userDetails?.userName || "Guest"}</td><td className="p-2">₹{Number(details.orderTotal || 0).toLocaleString("en-IN")}</td><td className="p-2"><span className="border border-black px-2 py-1">{status}</span></td></tr>;
              })}
              {!orders.length && <tr><td colSpan="4" className="p-6 text-center text-gray-600">No orders yet.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
