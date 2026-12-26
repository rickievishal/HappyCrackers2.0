"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { v4 as uuidv4 } from "uuid";
import { adminApi, getApiError } from "@/lib/api";
import ButtonComp from "@/app/componets/store-components/ButtonComp";
import ImageAdd from "@/app/componets/store-components/ImageAdd";
import InputComp from "@/app/componets/store-components/InputComp";
import { getImageUrl } from "@/lib/image-url";

const initialForm = {
  productId: "", productName: "", productCode: "", category: "", hsnCode: "3604",
  gstPercent: 18, unit: "UNIT", packetSize: "", caseSize: 0,
  productCost: 0, productPrice: 0, productDescription: "", status: "active",
  offerPercent: 0,
};

function calculateSellingPrice(mrp, discountPercent) {
  const price = Number(mrp);
  const discount = Number(discountPercent);
  if (!Number.isFinite(price) || price < 0 || !Number.isFinite(discount)) return 0;
  const safeDiscount = Math.min(100, Math.max(0, discount));
  return Math.round((price * (1 - safeDiscount / 100) + Number.EPSILON) * 100) / 100;
}

function formatCurrency(value) {
  return Number(value || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 });
}

export default function AddProductPage() {
  const [form, setForm] = useState(initialForm);
  const [images, setImages] = useState([]);
  const [contents, setContents] = useState([]);
  const [content, setContent] = useState("");
  const [quantity, setQuantity] = useState("");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(false);
  const [editId, setEditId] = useState("");

  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("edit");
    if (!id) return;
    setEditId(id);
    setLoading(true);
    adminApi.get(`/products/admin/${id}`).then((res) => {
      const p = res.data;
      setForm({
        productId: p.productId, productName: p.productName || "", productCode: p.productCode || "",
        category: p.category || "", hsnCode: p.hsnCode || "3604", gstPercent: p.gstPercent ?? 18,
        unit: p.unit || "UNIT", packetSize: p.packetSize || "", caseSize: p.caseSize ?? 0,
        productCost: p.productCost ?? 0, productPrice: p.productPrice ?? 0,
        productDescription: p.productDescription || "", status: p.status || "active",
        offerPercent: p.productOffer?.offerPercent ?? 0,
      });
      setImages(p.productImages || []);
      setContents(p.productContent || []);
    }).catch((error) => setMessage(getApiError(error, "Unable to load product"))).finally(() => setLoading(false));
  }, []);

  const setField = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const addContent = () => {
    const amount = Number(quantity);
    if (!content.trim() || !amount) { setMessage("Add both content name and quantity."); return; }
    setContents((prev) => [...prev, { item: content.trim(), quantity: amount }]);
    setContent(""); setQuantity(""); setMessage("");
  };

  const addImage = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      if (images.length >= 10) { setMessage("A maximum of 10 images is allowed."); return; }
      const upload = new FormData();
      upload.append("image", file);
      const response = await adminApi.post("/upload-image", upload, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setImages((prev) => [...prev, response.data.imageUrl]);
      setMessage("");
    } catch (error) {
      setMessage(getApiError(error, "Unable to upload image."));
    }
    event.target.value = "";
  };

  const save = async (event) => {
    event.preventDefault();
    setMessage("");
    if (!form.productName.trim() || !form.productDescription.trim()) { setMessage("Product name and description are required."); return; }
    if (!contents.length) { setMessage("Add at least one product content item."); return; }
    if (!images.length) { setMessage("Upload at least one image."); return; }
    const mrp = Number(form.productPrice);
    const discount = Number(form.offerPercent);
    if (!Number.isFinite(mrp) || mrp <= 0) { setMessage("Enter an MRP greater than zero."); return; }
    if (!Number.isFinite(discount) || discount < 0 || discount > 100) { setMessage("Discount must be between 0 and 100 percent."); return; }

    setSaving(true);
    const payload = {
      ...form,
      productId: form.productId || uuidv4(),
      productCost: calculateSellingPrice(mrp, discount), productPrice: mrp,
      gstPercent: Number(form.gstPercent), caseSize: Number(form.caseSize),
      productContent: contents,
      productImages: images,
      productOffer: { isOffer: discount > 0, offerPercent: discount },
    };

    try {
      if (editId) await adminApi.put(`/products/${editId}`, payload);
      else await adminApi.post("/products", payload);
      setMessage(editId ? "Product updated." : "Product saved.");
      if (!editId) { setForm(initialForm); setImages([]); setContents([]); }
    } catch (error) { setMessage(getApiError(error, "Unable to save product")); }
    finally { setSaving(false); }
  };

  const field = (label, key, type = "text", inputProps = {}) => (
    <InputComp
      label={label}
      type={type}
      value={form[key]}
      onChange={(event) => setField(key, event.target.value)}
      required={key === "productName" || key === "productDescription"}
      iscurrency={key === "productPrice"}
      {...inputProps}
    />
  );

  const sellingPrice = calculateSellingPrice(form.productPrice, form.offerPercent);

  return (
    <form onSubmit={save}>
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div><Link href="/admin/products" className="mb-2 inline-block text-sm underline">Back to Products</Link><h1 className="text-2xl tracking-tighter">{editId ? "Edit Product" : "New Product"}</h1></div>
        <ButtonComp type="submit" disabled={saving || loading}>{saving ? "Saving..." : "Save Product"}</ButtonComp>
      </div>

      {message && <p className="mb-4 border border-black p-3 text-sm">{message}</p>}

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.5fr)_minmax(280px,.8fr)]">
        <div className="space-y-4">
          <section className="border border-black p-4">
            <h2 className="mb-4 text-lg">Product Details</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              {field("Product Name", "productName")}{field("Product Code", "productCode")}
              {field("Category", "category")}{field("HSN Code", "hsnCode")}
              {field("Unit", "unit")}
              <label className="mb-4 block text-sm font-medium">Status
                <select
                  value={form.status}
                  onChange={(event) => setField("status", event.target.value)}
                  className="border border-gray-800 p-2 w-full"
                >
                  <option value="active">Active / published</option>
                  <option value="inactive">Inactive / draft</option>
                </select>
              </label>
            </div>
            <label className="mt-4 block text-sm">Description<textarea value={form.productDescription} onChange={(event) => setField("productDescription", event.target.value)} rows="5" className="mt-1 w-full border border-black p-2 outline-none" /></label>
          </section>

          <section className="border border-black p-4">
            <h2 className="mb-4 text-lg">Pricing & Package</h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {field("MRP", "productPrice", "number", { min: "0", step: "0.01" })}
              {field("Discount (%)", "offerPercent", "number", { min: "0", max: "100", step: "0.01" })}
              {field("GST Percent", "gstPercent", "number", { min: "0", max: "100", step: "0.01" })}
              {field("Packet Size", "packetSize")}{field("Case Size", "caseSize", "number", { min: "0", step: "1" })}
            </div>
            <div className="mt-2 flex flex-col gap-1 border border-black bg-gray-50 p-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-xs uppercase tracking-wide text-gray-600">Selling price</p>
                <p className="text-xl font-semibold">₹{formatCurrency(sellingPrice)}</p>
              </div>
              <p className="text-sm text-gray-600">
                {Number(form.offerPercent) > 0
                  ? `${Number(form.offerPercent)}% off MRP of ₹${formatCurrency(form.productPrice)}`
                  : "No discount applied"}
              </p>
            </div>
          </section>

          <section className="border border-black p-4">
            <h2 className="mb-4 text-lg">Product Content</h2>
            <div className="flex flex-col gap-2 sm:flex-row">
              <InputComp label="Content name" value={content} onChange={(event) => setContent(event.target.value)} placeholder="Content name" className="flex-1" />
              <InputComp type="number" label="Quantity" value={quantity} onChange={(event) => setQuantity(event.target.value)} placeholder="Quantity" className="sm:w-28" min="1" />
              <ButtonComp
                type="button"
                onClick={addContent}
                className="self-end mb-4 whitespace-nowrap"
              >
                Add
              </ButtonComp>
            </div>
            <table className="mt-4 w-full border border-black text-sm" border="1" cellPadding="8">
              <thead className="bg-black text-white"><tr><td className="p-2">Item</td><td className="p-2">Quantity</td><td className="p-2 text-right">Action</td></tr></thead>
              <tbody>
                {!contents.length && <tr><td colSpan="3" className="p-3 text-center text-gray-600">Add content</td></tr>}
                {contents.map((row, index) => <tr key={`${row.item}-${index}`} className="border-t border-black"><td className="p-2">{row.item}</td><td className="p-2">{row.quantity}</td><td className="p-2 text-right"><button type="button" onClick={() => setContents((prev) => prev.filter((_, i) => i !== index))} className="text-red-600 underline">Remove</button></td></tr>)}
              </tbody>
            </table>
          </section>
        </div>

        <aside className="h-fit border border-black p-4">
          <h2 className="text-lg">Product Images</h2>
          <p className="mb-4 text-sm text-gray-600">JPEG, PNG or WebP. Maximum 10 images.</p>
          <ImageAdd accept="image/jpeg,image/png,image/webp" onChange={addImage} />
          <div className="mt-4 grid grid-cols-2 gap-3">
            {images.map((image, index) => (
              <div key={index} className="relative border border-black p-2"><img src={getImageUrl(image)} alt={`Product ${index + 1}`} className="h-28 w-full object-contain" /><button type="button" onClick={() => setImages((prev) => prev.filter((_, i) => i !== index))} className="absolute right-1 top-1 border border-black bg-white px-2 text-sm">×</button></div>
            ))}
          </div>
        </aside>
      </div>
    </form>
  );
}
