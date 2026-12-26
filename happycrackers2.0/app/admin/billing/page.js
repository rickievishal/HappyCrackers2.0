"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { adminApi, getApiError } from "@/lib/api";
import { formatCurrency, formatDate } from "@/lib/billing/format";

const BillingDashboard = () => {
  const [dashboard, setDashboard] = useState(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    adminApi
      .get("/invoices/dashboard")
      .then((res) => setDashboard(res.data))
      .catch((error) => setMessage(getApiError(error, "Unable to load billing dashboard")));
  }, []);

  const cards = [
    ["Today's Sales", formatCurrency(dashboard?.todaySales)],
    ["Today's Invoice Count", dashboard?.todayInvoiceCount || 0],
    ["Monthly Sales", formatCurrency(dashboard?.monthlySales)],
    ["Pending Payments", formatCurrency(dashboard?.pendingPayments)],
  ];

  return (
    <div className="max-w-7xl mx-auto p-4 py-8">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 mb-6">
        <div>
          <h1 className="text-2xl tracking-tighter">Billing Dashboard</h1>
          <p className="text-sm text-gray-600">Fast invoice creation, customer reuse, GST, print.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link className="border border-black px-4 py-2 text-sm bg-black text-white" href="/admin/billing/invoices/new">
            Quick Create Invoice
          </Link>
          <Link className="border border-black px-4 py-2 text-sm" href="/admin/billing/customers">
            Customers
          </Link>
          <Link className="border border-black px-4 py-2 text-sm" href="/admin/billing/invoices">
            Invoice History
          </Link>
        </div>
      </div>

      {message && <p className="border border-black p-3 mb-4 text-sm">{message}</p>}

      <div className="grid sm:grid-cols-4 gap-3">
        {cards.map(([label, value]) => (
          <div className="border border-black p-4" key={label}>
            <p className="text-xs uppercase tracking-widest text-gray-500">{label}</p>
            <p className="text-2xl mt-2">{value}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-4 mt-6">
        <section className="lg:col-span-2 border border-black p-4">
          <h2 className="text-lg mb-3">Recent Invoices</h2>
          <div className="space-y-2">
            {(dashboard?.recentInvoices || []).map((invoice) => (
              <Link
                className="grid grid-cols-4 gap-2 border-b border-black pb-2 text-sm"
                href={`/admin/billing/invoices/${invoice._id}`}
                key={invoice._id}
              >
                <span>{invoice.invoiceNumber}</span>
                <span className="col-span-2">{invoice.customer?.partyName}</span>
                <span className="text-right">{formatCurrency(invoice.totals?.grandTotal)}</span>
              </Link>
            ))}
            {!dashboard?.recentInvoices?.length && <p className="text-sm">No invoices yet.</p>}
          </div>
        </section>

        <section className="border border-black p-4">
          <h2 className="text-lg mb-3">Top Customers</h2>
          <div className="space-y-2 text-sm">
            {(dashboard?.topCustomers || []).map((customer) => (
              <div className="flex justify-between border-b border-black pb-2" key={customer._id}>
                <span>{customer._id}</span>
                <span>{formatCurrency(customer.totalBilled)}</span>
              </div>
            ))}
            {!dashboard?.topCustomers?.length && <p>No customer history yet.</p>}
          </div>
        </section>
      </div>
    </div>
  );
};

export default BillingDashboard;
