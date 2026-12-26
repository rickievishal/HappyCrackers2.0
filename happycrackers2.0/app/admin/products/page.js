"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Plus, Search, Pencil, Trash2 } from "lucide-react";
import { adminApi, getApiError } from "@/lib/api";
import { getImageUrl } from "@/lib/image-url";

export default function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try { const res = await adminApi.get("/products/admin/all"); setProducts(res.data); }
    catch (error) { setMessage(getApiError(error, "Unable to load products")); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const remove = async (product) => {
    if (!confirm(`Delete ${product.productName}?`)) return;
    try { await adminApi.delete(`/products/${product.productId}`); setMessage("Product deleted."); await load(); }
    catch (error) { setMessage(getApiError(error, "Unable to delete product")); }
  };

  const filtered = products.filter((product) =>
    `${product.productName} ${product.productCode || ""} ${product.category || ""}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div>
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div><h1 className="text-2xl tracking-tighter">Products</h1><p className="mt-1 text-sm text-gray-600">Catalog management</p></div>
        <Link href="/admin/addproducts" className="border border-black bg-black px-4 py-2 text-center text-sm text-white lg:hover:bg-[#151515]"><Plus size={16} className="mr-2 inline" />Add Product</Link>
      </div>

      {message && <p className="mb-4 border border-black p-3 text-sm">{message}</p>}

      <div className="mb-4 flex h-10 items-center gap-2 border border-black px-3">
        <Search size={17} />
        <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search name, code or category" className="h-full flex-1 outline-none" />
      </div>

      <div className="border border-black overflow-x-auto">
        <table className="w-full min-w-[1000px] table-fixed text-sm">
          <colgroup>
            <col className="w-[30%]" />
            <col className="w-[12%]" />
            <col className="w-[14%]" />
            <col className="w-[20%]" />
            <col className="w-[10%]" />
            <col className="w-[14%]" />
          </colgroup>
          <thead className="border-b border-black bg-black text-white">
            <tr>
              <th className="p-3 text-left">Product</th>
              <th className="p-3 text-left">Code</th>
              <th className="p-3 text-left">Category</th>
              <th className="p-3 text-left">Selling price / MRP</th>
              <th className="p-3 text-left">Status</th>
              <th className="p-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((product) => (
              <tr key={product.productId} className="border-b border-black last:border-b-0">
                <td className="p-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <img src={getImageUrl(product.productImages?.[0] || "/file.svg")} alt="" className="h-12 w-12 shrink-0 border border-black object-cover" />
                    <div className="min-w-0">
                      <p className="break-words font-medium">{product.productName}</p>
                      <p className="text-xs text-gray-500">{product.productOffer?.isOffer ? `${product.productOffer.offerPercent}% offer` : "Regular price"}</p>
                    </div>
                  </div>
                </td>
                <td className="break-words p-3">{product.productCode || "—"}</td>
                <td className="break-words p-3">{product.category || "—"}</td>
                <td className="p-3">
                  <div className="flex flex-col leading-5">
                    <span className="font-semibold">₹{Number(product.productCost || 0).toLocaleString("en-IN")}</span>
                    <span className="text-xs text-gray-500">MRP ₹{Number(product.productPrice || 0).toLocaleString("en-IN")}</span>
                  </div>
                </td>
                <td className="p-3">
                  <span className={`inline-flex rounded-full px-2 py-1 text-xs ${product.status === "inactive" ? "bg-gray-100 text-gray-600" : "bg-green-100 text-green-800"}`}>
                    {product.status || "active"}
                  </span>
                </td>
                <td className="p-3">
                  <div className="flex flex-wrap justify-end gap-x-3 gap-y-1">
                    <Link href={`/admin/addproducts?edit=${encodeURIComponent(product.productId)}`} className="whitespace-nowrap underline" title="Edit"><Pencil size={16} className="mr-1 inline" />Edit</Link>
                    <button onClick={() => remove(product)} className="whitespace-nowrap text-red-600 underline" title="Delete"><Trash2 size={16} className="mr-1 inline" />Delete</button>
                  </div>
                </td>
              </tr>
            ))}
            {loading && <tr><td colSpan="6" className="p-6 text-center">Loading products...</td></tr>}
            {!loading && !filtered.length && <tr><td colSpan="6" className="p-6 text-center text-gray-600">No products found.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
