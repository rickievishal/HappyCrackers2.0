"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  PackagePlus,
  ShoppingCart,
  ReceiptText,
  Users,
  LogOut,
  Store,
  Package,
  Menu,
  X,
} from "lucide-react";
import { adminApi, getApiError } from "@/lib/api";
import ButtonComp from "@/app/componets/store-components/ButtonComp";
import InputComp from "@/app/componets/store-components/InputComp";

const navigation = [
  { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
  { label: "Products", href: "/admin/products", icon: Package },
  { label: "Add Product", href: "/admin/addproducts", icon: PackagePlus },
  { label: "Orders", href: "/admin/orders", icon: ShoppingCart },
  { label: "Billing", href: "/admin/billing", icon: ReceiptText },
  { label: "Customers", href: "/admin/billing/customers", icon: Users },
];

export default function AdminLayout({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    adminApi
      .get("/auth/me")
      .then((res) => setUser(res.data.user))
      .catch(() => setUser(null))
      .finally(() => setChecking(false));
  }, []);

  const login = async (event) => {
    event.preventDefault();
    setLoggingIn(true);
    setMessage("");
    try {
      const res = await adminApi.post("/auth/login", { username, password });
      setUser(res.data.user);
      setPassword("");
      if (pathname === "/admin/login") router.replace("/admin");
    } catch (error) {
      setMessage(getApiError(error, "Login failed"));
    } finally {
      setLoggingIn(false);
    }
  };

  const logout = async () => {
    await adminApi.post("/auth/logout").catch(() => undefined);
    setUser(null);
    router.replace("/admin/login");
  };

  if (checking) {
    return (
      <div className="min-h-screen grid place-items-center bg-white">
        <div className="border border-black px-4 py-3 text-sm">Checking admin session…</div>
      </div>
    );
  }

  if (!user) {
    return (
      <main className="min-h-screen bg-white grid place-items-center px-4 py-10">
        <form onSubmit={login} className="w-full max-w-md border border-black p-5">
          <h1 className="text-2xl tracking-tighter">Admin Login</h1>
          <p className="mt-1 mb-6 text-sm text-gray-600">Sign in to manage the store.</p>
          {message && <p className="mb-4 border border-black p-3 text-sm">{message}</p>}
          <InputComp label="Username" value={username} onChange={(event) => setUsername(event.target.value)} autoComplete="username" required />
          <InputComp label="Password" type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" required />
          <ButtonComp type="submit" disabled={loggingIn} className="w-full">{loggingIn ? "Logging in..." : "Login"}</ButtonComp>
          <Link href="/store" className="mt-4 block text-center text-sm underline">Back to store</Link>
        </form>
      </main>
    );
  }

  const sidebar = (
    <aside className="flex h-full w-64 flex-col border-r border-black bg-black text-white">
      <div className="flex h-20 items-center gap-3 px-4">
        <div className="grid h-10 w-10 place-items-center border border-white"><Store size={20} /></div>
        <div><p className="text-xs uppercase tracking-widest">Happy Crackers</p><p className="mt-1 text-sm">Admin</p></div>
      </div>
      <nav className="flex-1 px-3 py-4">
        {navigation.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href || (item.href !== "/admin" && pathname.startsWith(item.href));
          return <Link key={item.href} href={item.href} onClick={() => setMobileOpen(false)} className={`mb-1 flex h-10 items-center gap-3 border px-3 text-sm ${active ? "border-white bg-white text-black" : "border-black hover:border-gray-600"}`}><Icon size={17} /><span>{item.label}</span></Link>;
        })}
      </nav>
      <div className="border-t border-white p-3">
        <Link href="/store" className="mb-1 flex h-10 items-center gap-3 px-3 text-sm hover:bg-[#151515]"><Store size={17} />View Store</Link>
        <button onClick={logout} className="flex h-10 w-full items-center gap-3 px-3 text-sm hover:bg-[#151515]"><LogOut size={17} />Logout</button>
      </div>
    </aside>
  );

  return (
    <div className="min-h-screen bg-white">
      <div className="fixed inset-y-0 left-0 hidden lg:block">{sidebar}</div>
      {mobileOpen && <div className="fixed inset-0 z-50 lg:hidden"><button className="absolute inset-0 bg-black/40" onClick={() => setMobileOpen(false)} aria-label="Close menu" /><div className="relative h-full w-64">{sidebar}<button onClick={() => setMobileOpen(false)} className="absolute right-3 top-3 grid h-9 w-9 place-items-center border border-white text-white" aria-label="Close menu"><X size={18} /></button></div></div>}
      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-black bg-white px-4 lg:hidden">
          <button onClick={() => setMobileOpen(true)} className="grid h-9 w-9 place-items-center border border-black"><Menu size={19} /></button>
          <span className="text-sm">Happy Crackers</span><div className="w-9" />
        </header>
        <main className="mx-auto min-h-[calc(100vh-4rem)] max-w-7xl px-4 py-6 lg:min-h-screen lg:px-8 lg:py-8">{children}</main>
      </div>
    </div>
  );
}
