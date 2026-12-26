"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import ButtonComp from "@/app/componets/store-components/ButtonComp";
import InputComp from "@/app/componets/store-components/InputComp";
import { adminApi, getApiError } from "@/lib/api";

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

const CustomersPage = () => {
  const [customers, setCustomers] = useState([]);
  const [form, setForm] = useState(emptyCustomer);
  const [search, setSearch] = useState("");
  const [message, setMessage] = useState("");
  const [deletingCustomerId, setDeletingCustomerId] = useState(null);

  const loadCustomers = async (term = search) => {
    try {
      const res = await adminApi.get("/customers", { params: { search: term } });
      setCustomers(res.data);
    } catch (error) {
      setMessage(getApiError(error, "Unable to load customers"));
    }
  };

  useEffect(() => {
    loadCustomers("");
  }, []);

  const saveCustomer = async (event) => {
    event.preventDefault();
    setMessage("");
    try {
      await adminApi.post("/customers", form);
      setForm(emptyCustomer);
      setMessage("Customer saved.");
      await loadCustomers("");
    } catch (error) {
      setMessage(getApiError(error, "Unable to save customer"));
    }
  };

  const deleteCustomer = async (customer) => {
    if (!window.confirm(`Delete ${customer.partyName}? They will no longer appear in the active customer list.`)) {
      return;
    }

    setMessage("");
    setDeletingCustomerId(customer._id);
    try {
      await adminApi.delete(`/customers/${customer._id}`);
      setCustomers((current) => current.filter((item) => item._id !== customer._id));
      setMessage(`${customer.partyName} was deleted.`);
    } catch (error) {
      setMessage(getApiError(error, "Unable to delete customer"));
    } finally {
      setDeletingCustomerId(null);
    }
  };

  const setField = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  return (
    <div className="max-w-7xl mx-auto p-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl tracking-tighter">Customers / Parties</h1>
        <Link className="underline text-sm" href="/admin/billing">
          Billing dashboard
        </Link>
      </div>

      {message && <p className="border border-black p-3 mb-4 text-sm">{message}</p>}

      <div className="grid lg:grid-cols-2 gap-6">
        <form className="border border-black p-4" onSubmit={saveCustomer}>
          <h2 className="text-lg mb-4">Add Customer</h2>
          {[
            ["partyName", "Party Name"],
            ["gstin", "GSTIN"],
            ["billingAddress", "Billing Address"],
            ["city", "City"],
            ["state", "State"],
            ["pincode", "Pincode"],
            ["phoneNumber", "Phone Number"],
            ["email", "Email"],
            ["contactPerson", "Contact Person"],
            ["transportPreference", "Transport Preference"],
            ["placeOfSupply", "Place of Supply"],
          ].map(([key, label]) => (
            <InputComp
              key={key}
              label={label}
              value={form[key]}
              onChange={(event) => setField(key, event.target.value)}
            />
          ))}
          <ButtonComp buttonName="Save Customer" />
        </form>

        <section className="border border-black p-4">
          <h2 className="text-lg mb-4">Saved Customers</h2>
          <input
            className="border border-black p-2 w-full mb-4"
            placeholder="Search Mahalakshmi, GSTIN, phone..."
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              loadCustomers(event.target.value);
            }}
          />
          <div className="space-y-2">
            {customers.map((customer) => (
              <div className="border border-black p-3 text-sm" key={customer._id}>
                <div className="flex justify-between gap-3">
                  <div>
                    <p className="font-bold">{customer.partyName}</p>
                    <p>{customer.gstin || "No GSTIN"}</p>
                    <p>{[customer.city, customer.state].filter(Boolean).join(", ")}</p>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-2">
                    <Link
                      className="underline"
                      href={`/admin/billing/invoices/new?customerId=${customer._id}`}
                    >
                      Create Invoice
                    </Link>
                    <button
                      type="button"
                      className="text-red-600 underline disabled:opacity-50"
                      disabled={deletingCustomerId === customer._id}
                      onClick={() => deleteCustomer(customer)}
                    >
                      {deletingCustomerId === customer._id ? "Deleting..." : "Delete"}
                    </button>
                  </div>
                </div>
              </div>
            ))}
            {!customers.length && <p className="text-sm">No customers found.</p>}
          </div>
        </section>
      </div>
    </div>
  );
};

export default CustomersPage;
