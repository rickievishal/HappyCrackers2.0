"use client";

import { Suspense } from "react";
import InvoiceForm from "./InvoiceForm";

const NewInvoicePage = () => (
  <Suspense
    fallback={
      <div className="max-w-7xl mx-auto p-4 py-8">Loading invoice form...</div>
    }
  >
    <InvoiceForm />
  </Suspense>
);

export default NewInvoicePage;
