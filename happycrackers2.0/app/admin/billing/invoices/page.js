"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { adminApi, getApiError } from "@/lib/api";
import { formatCurrency, formatDate } from "@/lib/billing/format";

const InvoiceHistoryPage = () => {
  const [invoices, setInvoices] = useState([]);
  const [search, setSearch] = useState("");
  const [message, setMessage] = useState("");

  const loadInvoices = async (term = search) => {
    try {
      const res = await adminApi.get("/invoices", { params: { search: term } });
      setInvoices(res.data);
    } catch (error) {
      setMessage(getApiError(error, "Unable to load invoices"));
    }
  };

  useEffect(() => {
    loadInvoices("");
  }, []);

  const duplicateInvoice = async (invoiceId) => {
    try {
      const res = await adminApi.post(`/invoices/${invoiceId}/duplicate`);
      window.location.href = `/admin/billing/invoices/${res.data._id}`;
    } catch (error) {
      setMessage(getApiError(error, "Unable to duplicate invoice"));
    }
  };

  const deleteInvoice = async (invoiceId) => {
    try {
      await adminApi.delete(`/invoices/${invoiceId}`);
      await loadInvoices();
    } catch (error) {
      setMessage(getApiError(error, "Unable to delete invoice"));
    }
  };

  return (
    <div className="max-w-7xl mx-auto p-4 py-8">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 mb-6">
        <h1 className="text-2xl tracking-tighter">Invoice History</h1>
        <div className="flex gap-2">
          <Link className="border border-black px-4 py-2 text-sm" href="/admin/billing">
            Dashboard
          </Link>
          <Link className="border border-black px-4 py-2 text-sm bg-black text-white" href="/admin/billing/invoices/new">
            New Invoice
          </Link>
        </div>
      </div>

      {message && <p className="border border-black p-3 mb-4 text-sm">{message}</p>}

      <input
        className="border border-black p-2 w-full mb-4"
        placeholder="Search invoice number, customer, GSTIN, product..."
        value={search}
        onChange={(event) => {
          setSearch(event.target.value);
          loadInvoices(event.target.value);
        }}
      />

      <div className="border border-black overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-black text-white">
            <tr>
              <th className="p-2 text-left">Invoice</th>
              <th className="p-2 text-left">Customer</th>
              <th className="p-2 text-left">Date</th>
              <th className="p-2 text-right">Amount</th>
              <th className="p-2 text-left">Status</th>
              <th className="p-2 text-left">Actions</th>
            </tr>
          </thead>
          <tbody>
            {invoices.map((invoice) => (
              <tr className="border-t border-black" key={invoice._id}>
                <td className="p-2">{invoice.invoiceNumber}</td>
                <td className="p-2">{invoice.customer?.partyName}</td>
                <td className="p-2">{formatDate(invoice.invoiceDate)}</td>
                <td className="p-2 text-right">{formatCurrency(invoice.totals?.grandTotal)}</td>
                <td className="p-2">{invoice.status}</td>
                <td className="p-2 flex flex-wrap gap-2">
                  <Link className="underline" href={`/admin/billing/invoices/${invoice._id}`}>
                    View
                  </Link>
                  <Link className="underline" href={`/admin/billing/invoices/${invoice._id}/edit`}>
                    Edit
                  </Link>
                  <button className="underline" onClick={() => duplicateInvoice(invoice._id)}>
                    Duplicate
                  </button>
                  <button className="underline text-red-600" onClick={() => deleteInvoice(invoice._id)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
            {!invoices.length && (
              <tr>
                <td className="p-4" colSpan={6}>
                  No invoices found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default InvoiceHistoryPage;
