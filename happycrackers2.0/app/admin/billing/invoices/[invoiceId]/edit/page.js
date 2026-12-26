"use client";

import { Suspense } from "react";
import { useParams } from "next/navigation";
import InvoiceForm from "@/app/admin/billing/invoices/new/InvoiceForm";

const EditInvoicePage = () => {
  const { invoiceId } = useParams();

  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto p-4 py-8">Loading invoice form...</div>
      }
    >
      <InvoiceForm invoiceId={invoiceId} />
    </Suspense>
  );
};

export default EditInvoicePage;
