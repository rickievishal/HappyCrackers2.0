"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getApiError, publicApi } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";

export default function CustomerOrdersPage() {
  const router = useRouter();
  const { user, isChecking, checkError, signOut } = useAuth();
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isChecking) return;
    if (!user) {
      router.replace("/account/login");
      return;
    }

    let active = true;
    publicApi
      .get("/orders/mine")
      .then((response) => {
        if (active) setOrders(response.data);
      })
      .catch((requestError) => {
        if (active) setError(getApiError(requestError, "Could not load your orders."));
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [isChecking, router, user]);

  function handleSignOut() {
    signOut();
    router.replace("/");
  }

  if (isChecking || !user) {
    return <p className="text-sm text-center py-16">Checking your account...</p>;
  }

  return (
    <section className="max-w-5xl mx-auto px-4 py-12">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-black pb-5">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">My account</h1>
          <p className="mt-1 text-sm">{user.name} · {user.email}</p>
        </div>
        <button className="border border-black px-3 py-2 text-sm hover:bg-gray-100" onClick={handleSignOut}>
          Sign out
        </button>
      </div>

      <h2 className="mt-8 text-xl font-bold">My orders</h2>
      {checkError && <p className="mt-3 text-sm text-red-700" role="alert">{checkError}</p>}
      {error && <p className="mt-3 text-sm text-red-700" role="alert">{error}</p>}
      {isLoading ? (
        <p className="py-8 text-sm">Loading your orders...</p>
      ) : orders.length ? (
        <div className="mt-4 flex flex-col gap-4">
          {orders.map((order) => (
            <article className="border border-black p-4" key={order._id}>
              <div className="flex flex-wrap justify-between gap-2 border-b border-black pb-3 text-sm">
                <p>Order placed {new Date(order.orderDetails.createdAt).toLocaleString()}</p>
                <p className="capitalize">{order.orderDetails.status}</p>
              </div>
              <ul className="py-3 text-sm">
                {order.orderDetails.orderContent.map((item) => (
                  <li className="flex justify-between gap-4 py-1" key={item.productId}>
                    <span>{item.productName} × {item.quantity}</span>
                    <span>₹{item.productCost * item.quantity}</span>
                  </li>
                ))}
              </ul>
              <p className="border-t border-black pt-3 text-right font-bold">
                Total: ₹{order.orderDetails.orderTotal}
              </p>
            </article>
          ))}
        </div>
      ) : (
        <div className="mt-4 border border-black p-6">
          <p className="text-sm">No orders are linked to your account yet.</p>
          <Link className="mt-3 inline-block underline text-sm" href="/store">Browse the store</Link>
        </div>
      )}
    </section>
  );
}
