"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import ButtonComp from "@/app/componets/store-components/ButtonComp";
import InputComp from "@/app/componets/store-components/InputComp";
import { adminApi, getApiError } from "@/lib/api";
import { blankInvoiceItem, formatCurrency } from "@/lib/billing/format";
import CheckBox from "@/app/componets/store-components/CheckBox";

const emptyCustomer = {
  partyName: "",
  gstin: "",
  billingAddress: "",
  city: "",
  state: "Tamil Nadu",
  pincode: "",
  phoneNumber: "",
  email: "",
  contactPerson: "",
  transportPreference: "",
  placeOfSupply: "Tamil Nadu",
};

const InvoiceForm = ({ invoiceId }) => {
  const searchParams = useSearchParams();
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [customerSearch, setCustomerSearch] = useState("");
  const [productSearch, setProductSearch] = useState("");
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [newCustomer, setNewCustomer] = useState(emptyCustomer);
  const [showNewCustomer, setShowNewCustomer] = useState(false);
  const [items, setItems] = useState([]);
  const [draftItem, setDraftItem] = useState({ ...blankInvoiceItem(), cases: 1, unit: "case" });
  const [discountPercent, setDiscountPercent] = useState(0);
  const [packagingPercent, setPackagingPercent] = useState(0);
  const [transport, setTransport] = useState("");
  const [dispatchFrom, setDispatchFrom] = useState("");
  const [dispatchTo, setDispatchTo] = useState("");
  const [hsnSacNo, setHsnSacNo] = useState("3604");
  const [lrNumber, setLrNumber] = useState("");
  const [lrDate, setLrDate] = useState("");
  const [vehicleNumber, setVehicleNumber] = useState("");
  const [preparedBy, setPreparedBy] = useState("");
  const [checkedBy, setCheckedBy] = useState("");
  const [invoiceDate, setInvoiceDate] = useState("");
  const [cgstEnabled, setCgstEnabled] = useState(true);
  const [sgstEnabled, setSgstEnabled] = useState(true);
  const [cgstPercent, setCgstPercent] = useState(9);
  const [sgstPercent, setSgstPercent] = useState(9);
  const [sellerState, setSellerState] = useState("Tamil Nadu");
  const [message, setMessage] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [isLoadingInvoice, setIsLoadingInvoice] = useState(Boolean(invoiceId));
  const [invoiceStatus, setInvoiceStatus] = useState("saved");

  useEffect(() => {
    adminApi.get("/products/admin/all").then((res) => setProducts(res.data)).catch(() => setProducts([]));
    adminApi.get("/customers").then((res) => setCustomers(res.data)).catch(() => setCustomers([]));
    adminApi
      .get("/invoices/config")
      .then(({ data }) => setSellerState(data.sellerState || "Tamil Nadu"))
      .catch((error) =>
        setMessage(getApiError(error, "Unable to load invoice tax settings"))
      );
  }, []);

  useEffect(() => {
    if (!invoiceId) return;

    let isActive = true;
    adminApi
      .get(`/invoices/${invoiceId}`)
      .then(({ data }) => {
        if (!isActive) return;
        const invoice = data.invoice;
        const invoiceCustomer = invoice.customer || {};
        const customerId = invoiceCustomer.customerId?._id || invoiceCustomer.customerId;
        setSelectedCustomer({
          ...invoiceCustomer,
          _id: customerId,
          transportPreference: invoice.transport || "",
        });
        setCustomerSearch(invoiceCustomer.partyName || "");
        setItems(invoice.items || []);
        setDiscountPercent(invoice.totals?.discountPercent || 0);
        setPackagingPercent(invoice.totals?.packagingPercent || 0);
        setTransport(invoice.transport || "");
        setDispatchFrom(invoice.dispatchFrom || "");
        setDispatchTo(invoice.dispatchTo || "");
        setHsnSacNo(invoice.hsnSacNo || "3604");
        setLrNumber(invoice.lrNumber || "");
        setLrDate(invoice.lrDate ? new Date(invoice.lrDate).toISOString().slice(0, 10) : "");
        setVehicleNumber(invoice.vehicleNumber || "");
        setPreparedBy(invoice.preparedBy || "");
        setCheckedBy(invoice.checkedBy || "");
        setInvoiceDate(
          invoice.invoiceDate ? new Date(invoice.invoiceDate).toISOString().slice(0, 10) : ""
        );
        setInvoiceStatus(invoice.status || "saved");
        setIsTaxed(invoice.isTaxed ?? true);
        setCgstEnabled(invoice.cgstEnabled ?? true);
        setSgstEnabled(invoice.sgstEnabled ?? true);
        setCgstPercent(invoice.cgstPercent ?? 9);
        setSgstPercent(invoice.sgstPercent ?? 9);
      })
      .catch((error) => {
        if (isActive) setMessage(getApiError(error, "Unable to load invoice for editing"));
      })
      .finally(() => {
        if (isActive) setIsLoadingInvoice(false);
      });

    return () => {
      isActive = false;
    };
  }, [invoiceId]);

  useEffect(() => {
    const customerId = searchParams.get("customerId");
    if (!customerId || !customers.length) return;
    const customer = customers.find((item) => item._id === customerId);
    if (customer) selectCustomer(customer);
  }, [customers, searchParams]);

  const customerMatches = useMemo(() => {
    const term = customerSearch.trim().toLowerCase();
    if (!term) return customers.slice(0, 6);
    return customers
      .filter((customer) =>
        [customer.partyName, customer.gstin, customer.phoneNumber]
          .filter(Boolean)
          .some((value) => value.toLowerCase().includes(term))
      )
      .slice(0, 8);
  }, [customers, customerSearch]);

  const productMatches = useMemo(() => {
    const term = productSearch.trim().toLowerCase();
    if (!term) return products.slice(0, 8);
    return products
      .filter((product) =>
        [product.productName, product.productCode, product.hsnCode]
          .filter(Boolean)
          .some((value) => String(value).toLowerCase().includes(term))
      )
      .slice(0, 8);
  }, [products, productSearch]);
  const [isTaxed,setIsTaxed] = useState(true);
  const draftAmount = Number(draftItem.quantity || 0) * Number(draftItem.rate || 0);
  const basicValue = items.reduce((sum, item) => sum + Number(item.quantity || 0) * Number(item.rate || 0), 0);
  const discountAmount = (basicValue * Number(discountPercent || 0)) / 100;
  const packagingAmount = ((basicValue - discountAmount) * Number(packagingPercent || 0)) / 100;
  const isInterState =
    (selectedCustomer?.placeOfSupply || selectedCustomer?.state || "Tamil Nadu")
      .trim()
      .toLowerCase() !== sellerState.trim().toLowerCase();
  const roughTax = isTaxed
    ? isInterState
      ? items.reduce((sum, item) => {
          const amount = Number(item.quantity || 0) * Number(item.rate || 0);
          const share = basicValue ? amount / basicValue : 0;
          const taxableValue =
            amount - discountAmount * share + packagingAmount * share;
          return sum + (taxableValue * Number(item.gstPercent ?? 18)) / 100;
        }, 0)
      : ((basicValue - discountAmount + packagingAmount) *
          ((cgstEnabled ? Number(cgstPercent || 0) : 0) +
            (sgstEnabled ? Number(sgstPercent || 0) : 0))) /
        100
    : 0;
  const roughTotal = Math.round(
    basicValue - discountAmount + packagingAmount + roughTax
  );

  const selectCustomer = (customer) => {
    setSelectedCustomer(customer);
    setCustomerSearch(customer.partyName);
    setTransport(customer.transportPreference || "");
  };

  const saveNewCustomer = async () => {
    try {
      const res = await adminApi.post("/customers", newCustomer);
      setCustomers((prev) => [res.data, ...prev]);
      selectCustomer(res.data);
      setNewCustomer(emptyCustomer);
      setShowNewCustomer(false);
      setMessage("Customer saved and selected.");
    } catch (error) {
      setMessage(getApiError(error, "Unable to save customer"));
    }
  };

  const selectProduct = (product) => {
    setDraftItem({
      productId: product.productId,
      productCode: product.productCode || "",
      productName: product.productName,
      cases: 1,
      quantity: 1,
      rate: product.productCost || 0,
      unit: product.unit || "case",
      gstPercent: product.gstPercent ?? 18,
    });
    setProductSearch(product.productName);
  };

  const addItem = () => {
    if (!draftItem.productName || Number(draftItem.quantity) <= 0) {
      setMessage("Enter a product name and a positive quantity.");
      return;
    }
    setItems((prev) => [...prev, { ...draftItem, cases: 1 }]);
    setDraftItem({ ...blankInvoiceItem(), cases: 1, unit: "case" });
    setProductSearch("");
    setMessage("");
  };

  const updateItem = (index, field, value) => {
    setItems((prev) =>
      prev.map((item, itemIndex) =>
        itemIndex === index ? { ...item, [field]: value } : item
      )
    );
  };
  const saveInvoice = async () => {
    if (!selectedCustomer) {
      setMessage("Select or add a customer first.");
      return;
    }
    if (!items.length) {
      setMessage("Add at least one product.");
      return;
    }

    setIsSaving(true);
    setMessage("");
    try {
      const customer = selectedCustomer._id
        ? {
            customerId: selectedCustomer._id,
            placeOfSupply:
              selectedCustomer.placeOfSupply || selectedCustomer.state,
          }
        : selectedCustomer;
      const payload = {
        customer,
        items,
        invoiceDate: invoiceDate || undefined,
        discountPercent: Number(discountPercent || 0),
        packagingPercent: Number(packagingPercent || 0),
        transport,
        dispatchFrom,
        dispatchTo,
        hsnSacNo,
        lrNumber,
        lrDate,
        vehicleNumber,
        preparedBy,
        checkedBy,
        isTaxed,
        cgstEnabled,
        sgstEnabled,
        cgstPercent: Number(cgstPercent),
        sgstPercent: Number(sgstPercent),
        status: invoiceStatus,
      };
      const res = invoiceId
        ? await adminApi.put(`/invoices/${invoiceId}`, payload)
        : await adminApi.post("/invoices", payload);
      window.location.href = `/admin/billing/invoices/${res.data._id}`;
    } catch (error) {
      setMessage(getApiError(error, "Unable to save invoice"));
    } finally {
      setIsSaving(false);
    }
  };

  const inputClass = "border border-black p-2 w-full";

  return (
    <div className="max-w-7xl mx-auto p-4 py-8">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 mb-6">
        <h1 className="text-2xl tracking-tighter">
          {invoiceId ? "Edit Invoice" : "Create Invoice"}
        </h1>
        <Link
          className="underline text-sm"
          href={
            invoiceId
              ? `/admin/billing/invoices/${invoiceId}`
              : "/admin/billing"
          }
        >
          {invoiceId ? "Back to invoice" : "Billing dashboard"}
        </Link>
      </div>

      {message && <p className="border border-black p-3 mb-4 text-sm">{message}</p>}

      {isLoadingInvoice ? (
        <p>Loading invoice...</p>
      ) : (
      <div className="grid lg:grid-cols-12 gap-4">
        <section className="lg:col-span-4 border border-black p-4">
          <h2 className="text-lg mb-3">1. Customer</h2>
          <input
            className={inputClass}
            placeholder="Search customer: Mahalakshmi..."
            value={customerSearch}
            onChange={(event) => {
              setCustomerSearch(event.target.value);
              setSelectedCustomer(null);
            }}
          />

          {!selectedCustomer && (
            <>
              <div className="border border-black mt-2 max-h-56 overflow-auto">
                {customerMatches.map((customer) => (
                  <button
                    className="block w-full text-left p-2 border-b border-black hover:bg-gray-100"
                    key={customer._id}
                    onClick={() => selectCustomer(customer)}
                  >
                    <span className="font-bold">{customer.partyName}</span>
                    <span className="block text-xs">{customer.gstin || customer.phoneNumber}</span>
                  </button>
                ))}
                {!customerMatches.length && (
                  <div className="p-2 text-sm">No customer found.</div>
                )}
              </div>

              <button
                className="underline text-sm mt-2"
                onClick={() => setShowNewCustomer(true)}
              >
                + Add New Customer
              </button>
            </>
          )}

          {selectedCustomer && (
            <div className="border border-black p-3 mt-3 text-sm">
              <p className="font-bold">{selectedCustomer.partyName}</p>
              <p>{selectedCustomer.billingAddress}</p>
              <p>{[selectedCustomer.city, selectedCustomer.state, selectedCustomer.pincode].filter(Boolean).join(" - ")}</p>
              <p>GSTIN: {selectedCustomer.gstin || "-"}</p>
              <button className="underline mt-2" onClick={() => setSelectedCustomer(null)}>
                Change customer
              </button>
            </div>
          )}

          {showNewCustomer && (
            <div className="border border-black p-3 mt-3">
              <h3 className="font-bold mb-2">Add New Customer</h3>
              {[
                ["partyName", "Party Name"],
                ["gstin", "GSTIN"],
                ["billingAddress", "Billing Address"],
                ["city", "City"],
                ["state", "State"],
                ["pincode", "Pincode"],
                ["phoneNumber", "Phone"],
                ["placeOfSupply", "Place of Supply"],
                ["transportPreference", "Transport"],
              ].map(([key, label]) => (
                <InputComp
                  key={key}
                  label={label}
                  value={newCustomer[key]}
                  onChange={(event) => setNewCustomer((prev) => ({ ...prev, [key]: event.target.value }))}
                />
              ))}
              <ButtonComp buttonName="Save Customer" onClick={saveNewCustomer} />
            </div>
          )}
        </section>

        <section className="lg:col-span-8 border border-black p-4">
          <h2 className="text-lg mb-3">2. Products</h2>

          <div className="grid md:grid-cols-8 gap-2 items-end">
            <div className="md:col-span-3 relative">
              <label className="text-sm">Product Search</label>
              <input
                className={inputClass}
                value={productSearch}
                placeholder="rock, bomb, gold... or type a new product"
                onChange={(event) => setProductSearch(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && productMatches[0]) {
                    event.preventDefault();
                    selectProduct(productMatches[0]);
                  }
                  if (event.key === "Escape") setProductSearch("");
                }}
              />
              {productSearch && (
                <div className="absolute z-20 bg-white border border-black w-full max-h-56 overflow-auto">
                  {productMatches.map((product) => (
                    <button
                      className="block w-full text-left p-2 border-b border-black hover:bg-gray-100"
                      key={product.productId}
                      onClick={() => selectProduct(product)}
                    >
                      <span className="font-bold">{product.productName}</span>
                      <span className="block text-xs">
                        {product.unit || "case"} | GST {product.gstPercent ?? 18}% | {formatCurrency(product.productCost)}
                      </span>
                    </button>
                  ))}
                  {!productMatches.length && (
                    <div className="p-2 text-sm">
                      No matching product. Fill in the fields below and click
                      Add to use it as a one-off entry.
                    </div>
                  )}
                </div>
              )}
            </div>
            <div>
              <label className="text-sm">Qty</label>
              <input
                className={inputClass}
                type="number"
                value={draftItem.quantity}
                onChange={(event) => setDraftItem((prev) => ({ ...prev, quantity: Number(event.target.value) }))}
              />
            </div>
            <div>
              <label className="text-sm">Rate</label>
              <input
                className={inputClass}
                type="number"
                value={draftItem.rate}
                onChange={(event) => setDraftItem((prev) => ({ ...prev, rate: Number(event.target.value) }))}
              />
            </div>
            <div>
              <label className="text-sm">Per</label>
              <input
                className={inputClass}
                placeholder="case / box / kg"
                value={draftItem.unit}
                onChange={(event) => setDraftItem((prev) => ({ ...prev, unit: event.target.value }))}
              />
            </div>
            <ButtonComp buttonName="Add" onClick={addItem} />
          </div>

          {/* Manual product name — always editable, auto-filled when a search result is picked */}
          <div className="grid md:grid-cols-4 gap-2 mt-2">
            <div className="md:col-span-2">
              <label className="text-sm">Product Name</label>
              <input
                className={inputClass}
                placeholder="Type product name..."
                value={draftItem.productName}
                onChange={(event) => setDraftItem((prev) => ({ ...prev, productName: event.target.value }))}
              />
            </div>
          </div>

          <p className="text-sm mt-2">Draft amount: {formatCurrency(draftAmount)}</p>

          <div className="overflow-x-auto mt-4">
            <table className="w-full text-sm border border-black">
              <thead className="bg-black text-white">
                <tr>
                  <th className="p-2">Carton No</th>
                  <th className="p-2 text-left">Product Name</th>
                  <th className="p-2">Qty</th>
                  <th className="p-2">Rate</th>
                  <th className="p-2">Per</th>
                  <th className="p-2 text-right">Amount</th>
                  <th className="p-2"></th>
                </tr>
              </thead>
              <tbody>
                {items.map((item, index) => (
                  <tr className="border-t border-black" key={`${item.productName}-${index}`}>
                    <td className="p-1">
                      <input
                        className="w-16 border border-black p-1 text-center"
                        type="number"
                        value={item.cases}
                        onChange={(event) => updateItem(index, "cases", Number(event.target.value))}
                      />
                    </td>
                    <td className="p-1">
                      <input
                        className="w-full border border-black p-1"
                        value={item.productName}
                        onChange={(event) => updateItem(index, "productName", event.target.value)}
                      />
                    </td>
                    <td className="p-1">
                      <input
                        className="w-16 border border-black p-1 text-center"
                        type="number"
                        value={item.quantity}
                        onChange={(event) => updateItem(index, "quantity", Number(event.target.value))}
                      />
                    </td>
                    <td className="p-1">
                      <input
                        className="w-20 border border-black p-1 text-center"
                        type="number"
                        value={item.rate}
                        onChange={(event) => updateItem(index, "rate", Number(event.target.value))}
                      />
                    </td>
                    <td className="p-1">
                      <input
                        className="w-20 border border-black p-1 text-center"
                        value={item.unit}
                        onChange={(event) => updateItem(index, "unit", event.target.value)}
                      />
                    </td>
                    <td className="p-2 text-right">{formatCurrency(item.quantity * item.rate)}</td>
                    <td className="p-2">
                      <button
                        className="underline text-red-600"
                        onClick={() => setItems((prev) => prev.filter((_, itemIndex) => itemIndex !== index))}
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
                {!items.length && (
                  <tr>
                    <td className="p-4" colSpan={7}>
                      Add products to build the invoice.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        <section className="lg:col-span-8 border border-black p-4">
          <h2 className="text-lg mb-3">3. Invoice Details</h2>
          <div className="grid sm:grid-cols-3 gap-3">
            <InputComp
              label="Invoice Date"
              type="date"
              value={invoiceDate}
              onChange={(event) => setInvoiceDate(event.target.value)}
            />
            <InputComp label="Dispatch From" value={dispatchFrom} onChange={(event) => setDispatchFrom(event.target.value)} />
            <InputComp label="Dispatch To" value={dispatchTo} onChange={(event) => setDispatchTo(event.target.value)} />
            <InputComp label="Transport" value={transport} onChange={(event) => setTransport(event.target.value)} />
            <InputComp label="HSN/SAC No" value={hsnSacNo} onChange={(event) => setHsnSacNo(event.target.value)} />
            <InputComp label="LR Number" value={lrNumber} onChange={(event) => setLrNumber(event.target.value)} />
            <InputComp label="LR Date" type="date" value={lrDate} onChange={(event) => setLrDate(event.target.value)} />
            <InputComp label="Vehicle Number" value={vehicleNumber} onChange={(event) => setVehicleNumber(event.target.value)} />
            <InputComp label="Prepared By" value={preparedBy} onChange={(event) => setPreparedBy(event.target.value)} />
            <InputComp label="Checked By" value={checkedBy} onChange={(event) => setCheckedBy(event.target.value)} />
          </div>
        </section>

        <section className="lg:col-span-4 border border-black p-4">
          <h2 className="text-lg mb-3">Totals Preview</h2>
          <CheckBox name={"Tax"} setIsChecked={setIsTaxed} value={isTaxed}/>
          {isInterState ? (
            <p className="text-xs text-gray-600 my-2">
              Interstate invoices use IGST based on each product&apos;s GST rate.
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-3 my-3">
              <div>
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={cgstEnabled}
                    onChange={(event) => setCgstEnabled(event.target.checked)}
                    disabled={!isTaxed}
                  />
                  Apply CGST
                </label>
                <label className="block text-xs mt-2">CGST %</label>
                <input
                  className={inputClass}
                  type="number"
                  min="0"
                  max="100"
                  step="0.01"
                  value={cgstPercent}
                  onChange={(event) => setCgstPercent(event.target.value)}
                  disabled={!isTaxed || !cgstEnabled}
                />
              </div>
              <div>
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={sgstEnabled}
                    onChange={(event) => setSgstEnabled(event.target.checked)}
                    disabled={!isTaxed}
                  />
                  Apply SGST
                </label>
                <label className="block text-xs mt-2">SGST %</label>
                <input
                  className={inputClass}
                  type="number"
                  min="0"
                  max="100"
                  step="0.01"
                  value={sgstPercent}
                  onChange={(event) => setSgstPercent(event.target.value)}
                  disabled={!isTaxed || !sgstEnabled}
                />
              </div>
              <p className="col-span-2 text-xs text-gray-600">
                For intra-state invoices, these rates replace the product GST rates.
              </p>
            </div>
          )}
          <InputComp label="Discount %" type="number" value={discountPercent} onChange={(event) => setDiscountPercent(event.target.value)} />
          <InputComp label="Packaging %" type="number" value={packagingPercent} onChange={(event) => setPackagingPercent(event.target.value)} />
          <div className="text-sm space-y-2 border border-black p-3">
            <p className="flex justify-between"><span>Basic Value</span><span>{formatCurrency(basicValue)}</span></p>
            <p className="flex justify-between"><span>Discount</span><span>{formatCurrency(discountAmount)}</span></p>
            <p className="flex justify-between"><span>Packaging</span><span>{formatCurrency(packagingAmount)}</span></p>
            {
              isTaxed && (<p className="flex justify-between"><span>Estimated GST</span><span>{formatCurrency(roughTax)}</span></p>)
            }
            <p className="flex justify-between text-lg font-bold"><span>Total</span><span>{formatCurrency(roughTotal)}</span></p>
          </div>
          <button className="w-full border border-black bg-black text-white py-3 mt-4" onClick={saveInvoice} disabled={isSaving}>
            {isSaving ? "Saving..." : invoiceId ? "Save Changes" : "Save & Preview Invoice"}
          </button>
          <p className="text-xs mt-2 text-gray-600">
            Final GST split, round-off, invoice number, and amount in words are calculated by the backend.
          </p>
        </section>
      </div>
      )}
    </div>
  );
};

export default InvoiceForm;
