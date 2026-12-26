"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import InvoicePrint from "@/app/componets/billing-components/InvoicePrint";
import { adminApi, getApiError } from "@/lib/api";

const InvoiceDetailPage = () => {
  const params = useParams();

  const [invoice, setInvoice] = useState(null);
  const [company, setCompany] = useState(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!params?.invoiceId) return;

    adminApi
      .get(`/invoices/${params.invoiceId}`)
      .then((res) => {
        setInvoice(res.data.invoice);
        setCompany(res.data.company);
      })
      .catch((error) => {
        setMessage(getApiError(error, "Unable to load invoice"));
      });
  }, [params?.invoiceId]);

  const duplicateInvoice = async () => {
    try {
      const res = await adminApi.post(
        `/invoices/${params.invoiceId}/duplicate`
      );

      window.location.href = `/admin/billing/invoices/${res.data._id}`;
    } catch (error) {
      setMessage(getApiError(error, "Unable to duplicate invoice"));
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="invoice-page">

  <style jsx global>{`
        /* =========================================================
           INVOICE PAGE
        ========================================================= */

        .invoice-page {
          min-height: 100vh;
          background: #f3f4f6;
          padding: 32px;
          
          color: #111827;
          font-family:
            "Poppins",
            -apple-system,
            BlinkMacSystemFont,
            "Segoe UI",
            sans-serif;
        }

        /* =========================================================
           TOOLBAR
        ========================================================= */

        .invoice-toolbar {
          width: 100%;
          max-width: 1100px;
          margin: 0 auto 28px;

          display: flex;
          align-items: center;
          justify-content: space-between;

          gap: 20px;
        }

        .toolbar-title {
          display: flex;
          flex-direction: column;
          gap: 3px;
        }

        .toolbar-title h1 {
          margin: 0;

          font-size: 24px;
          line-height: 1.2;
          font-weight: 600;

          color: #111827;
        }

        .toolbar-title p {
          margin: 0;

          font-size: 13px;
          color: #6b7280;
        }

        .toolbar-actions {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .toolbar-button {
          height: 40px;

          padding: 0 16px;

          border: 1px solid #d1d5db;
          border-radius: 6px;

          background: white;

          color: #111827;

          font-family: inherit;
          font-size: 13px;
          font-weight: 500;

          cursor: pointer;

          transition:
            background 0.15s ease,
            border-color 0.15s ease;
        }

        .toolbar-button:hover {
          background: #f9fafb;
          border-color: #9ca3af;
        }

        .toolbar-button.primary {
          background: #111827;
          border-color: #111827;
          color: white;
        }

        .toolbar-button.primary:hover {
          background: #1f2937;
        }

        /* =========================================================
           A4 PREVIEW AREA
        ========================================================= */

        .invoice-preview-area {
          width: 100%;

          display: flex;
          flex-direction: column;
          justify-content: flex-start;
          align-items: center;
          gap: 28px;
        }

        .invoice-preview-area > .invoice-paper {
          flex: 0 0 auto;
        }

        /*
          EXACT A4 SIZE

          210mm × 297mm
        */

        .invoice-paper {
          position: relative;

          width: 210mm;
          height: 297mm;

          box-sizing: border-box;
          flex: 0 0 297mm;

          margin: 0 auto;
          padding: 5mm;

          background: #ffffff;

          border: 1px solid #000000;

          box-shadow:
            0 4px 20px rgba(0, 0, 0, 0.12);

          break-inside: avoid;
          page-break-inside: avoid;
        }

        .invoice-page-break {
          break-after: page;
          page-break-after: always;
        }

        /* =========================================================
           INVOICE HEADER
        ========================================================= */

        .invoice-header {
          width: 100%;

          font-size: 55px;

          border: 1px solid #141e00;
          border-top: 4px solid #bbff27;

          background: #ffffff;

          text-align: center;
        }

        .invoice-header-title {
          padding-top: 8px;

          font-size: 28px;
          line-height: 1.25;

          font-weight: 700;

          letter-spacing: 0.4px;

          color: #111827;
        }

        .invoice-header-subtitle {
          margin-top: 3px;

          font-size: 12px;

          font-weight: 400;

          color: #4b5563;
        }

        .invoice-header-gstin {
          margin-top: 2px;

          font-size: 9px;

          color: #4b5563;
        }

        .invoice-header-invoice-title {
          margin: 0 0 8px;
          padding: 6px 8px;

          font-size: 13px;

          font-weight: 700;

          color: #bbff27;
          background: #141e00;
        }

        /* =========================================================
           CUSTOMER / INVOICE DETAILS
        ========================================================= */

        .invoice-info {
          display: grid;
          grid-template-columns: 1fr 1fr;

          width: 100%;

          border: 1px solid #141e00;
          border-top: 0;

          background: #ffffff;
        }

        .invoice-info-left,
        .invoice-info-right {
          min-height: 72px;

          padding: 8px 9px;

          box-sizing: border-box;
        }

        .invoice-info-left {
          border-right: 1px solid #141e00;
          background: #f7ffe8;
        }

        .invoice-info-label {
          margin-bottom: 4px;

          font-size: 9px;

          font-weight: 500;

          color: #385000;

          text-transform: uppercase;

          letter-spacing: 0.4px;
        }

        .invoice-info-value {
          font-size: 13px;

          line-height: 1.55;

          color: #111827;
        }

        .invoice-info-value strong {
          font-weight: 600;
        }

        .invoice-info-row {
          
          display: flex;

          justify-content: space-between;

          align-items: baseline;

          gap: 15px;

          font-size:12px;

          line-height: 1.9;

          color: #4b5563;
        }

        .invoice-info-row span {
          color: #385000;
        }

        .invoice-info-row strong {
          color: #111827;

          font-weight: 600;
        }

        /* =========================================================
           PRODUCT TABLE
        ========================================================= */

        .invoice-items-table {
          width: 100%;

          margin-top: 7px;

          border-collapse: collapse;

          table-layout: fixed;

          font-family:
            "Poppins",
            -apple-system,
            BlinkMacSystemFont,
            "Segoe UI",
            sans-serif;

          break-inside: auto;
          page-break-inside: auto;
        }

        .invoice-items-table th,
        .invoice-items-table td {
          border: 1px solid #111827;
        }

        .invoice-items-table thead {
          display: table-header-group;
        }

        .invoice-items-table tr,
        .invoice-product-row,
        .invoice-empty-row,
        .invoice-continued-row {
          break-inside: avoid;
          page-break-inside: avoid;
        }

        /* TABLE HEADER */

        .invoice-items-table th {
          padding: 6px 4px;

          background: #bbff27;

          color: #141e00;

          font-size:  8.5px ;

          font-weight: 600;

          text-align: center;

          vertical-align: middle;
        }

        /* TABLE BODY */

        .invoice-items-table td {
          padding: 6px 5px;

          background: #ffffff;

          font-weight: 600;

          color: #1f2937;

          font-size: 8.5px bold;

          vertical-align: middle;
        }

        .invoice-items-table tbody tr:nth-child(even) td {
          background: #fafafa;
        }

        .invoice-items-table .center {
          text-align: center;
        }

        .invoice-items-table .right {
          text-align: right;
        }

        .invoice-items-table .product-name {
          text-align: left;

          font-weight: 500;
        }

        /* =========================================================
           TABLE COLUMN WIDTHS
        ========================================================= */

        .invoice-items-table .sno {
          width: 5%;
        }

        .invoice-items-table .particulars {
          width: 21%;
        }

        .invoice-items-table .hsn {
          width: 9%;
        }

        .invoice-items-table .cases {
          width: 8%;
        }

        .invoice-items-table .quantity {
          width: 11%;
        }

        .invoice-items-table .per {
          width: 9%;
        }

        .invoice-items-table .rate {
          width: 11%;
        }

        .invoice-items-table .gst {
          width: 8%;
        }

        .invoice-items-table .amount {
          width: 13%;
        }

        /* =========================================================
           PRODUCT EMPTY ROWS
        ========================================================= */

        .invoice-empty-row {
          height: 9mm;
        }

        .invoice-empty-row td {
          background: #ffffff !important;
        }
        .invoice-items-table td {
          font-size : 12px;
        }

        /* =========================================================
           TOTAL / AMOUNT SECTION
        ========================================================= */

        .invoice-bottom {
          display: grid;

          grid-template-columns: 58% 42%;

          width: 100%;

          border: 1px solid #141e00;

          border-top: 0;

          background: #ffffff;
        }

        .invoice-bottom-left {
          border-right: 1px solid #111827;
        }
        .invoice-transport-row{
          padding : 0px 10px ;
          font-size : 14px;
          display: flex;

          justify-content: space-between;

          align-items: baseline;
          
        }

        .invoice-transport-label-value{
          font-weight : 600;
        }
        .invoice-bottom-right {
          
          background: #ffffff;
        }

        /* Amount in words */

        .invoice-amount-words {
          padding: 8px;

          border-bottom: 1px solid #111827;
        }

        .invoice-amount-words-label {
          margin-bottom: 4px;

          font-size: 8px;

          font-weight: 500;

          color: #6b7280;

          text-transform: uppercase;

          letter-spacing: 0.4px;
        }

        .invoice-amount-words-value {
          font-size: 12px;

          line-height: 1.5;

          font-weight: 500;

          font-style: italic;

          color: #111827;
        }

        /* Bank */

        .invoice-bank-details {
          padding: 8px;

          font-size: 8.5px;

          line-height: 1.65;

          color: #374151;
        }

        .invoice-bank-details-label {
          margin-bottom: 3px;

          font-size: 8px;

          font-weight: 500;

          color: #6b7280;

          text-transform: uppercase;
        }

        /* =========================================================
           TOTALS
        ========================================================= */

        .invoice-totals {
          width: 100%;
          height :100%;
          
          border-collapse: collapse;
        }

        .invoice-totals td {
          border: 0;

          padding: 4.5px 8px;

          font-size: 12px;
        }

        .invoice-totals td:first-child {
          color: #4b5563;
          
        }

        .invoice-totals td:last-child {
          color: #111827;

          text-align: right;

          font-weight: 500;
        }
       
        .invoice-totals .grand-total td {
          padding-top: 7px;
          padding-bottom: 7px;

          border-top: 1px solid #141e00;

          background: #bbff27;

          font-size: 14px;

          font-weight: 700;

          color: #141e00;
        }

        /* =========================================================
           SIGNATURE SECTION
        ========================================================= */

        .invoice-signatures {
          display: grid;

          grid-template-columns: 1fr 1fr 1.3fr;

          width: 100%;

          min-height: 25mm;

          border: 1px solid #141e00;

          border-top: 0;

          background: #ffffff;
        }

        .invoice-signature {
          position: relative;

          padding: 7px;
        }

        .invoice-signature:not(:last-child) {
          border-right: 1px solid #111827;
        }

        .invoice-signature-label {
          font-size: 12px;

          font-weight: 500;

          color: #6b7280;

          text-transform: uppercase;
        }

        .invoice-signature-name {
          position: absolute;

          left: 7px;
          bottom: 7px;

          font-size: 13px;

          font-weight: 500;
        }

        .invoice-signature-company {
          text-align: right;

          font-size: 12px;

          font-weight: 600;
        }

        .invoice-signature-authorized {
          position: absolute;

          right: 7px;
          bottom: 7px;

          font-size: 13px;

          color: #4b5563;
        }

        /* =========================================================
           FOOTER
        ========================================================= */

        .invoice-footer {
          margin-top: 5px;

          text-align: center;

          font-size: 7px;

          color: #6b7280;
        }

        /* =========================================================
           ERROR MESSAGE
        ========================================================= */

        .invoice-message {
          width: 100%;
          max-width: 1100px;

          margin: 0 auto 16px;

          padding: 10px 12px;

          border: 1px solid #d1d5db;

          background: white;

          font-size: 13px;

          color: #374151;
        }

        /* =========================================================
           RESPONSIVE PREVIEW
        ========================================================= */

        @media (max-width: 900px) {
          .invoice-page {
            padding: 20px;
          }

          .invoice-toolbar {
            align-items: flex-start;

            flex-direction: column;
          }

          .invoice-preview-area {
            overflow-x: auto;

            justify-content: flex-start;

            padding-bottom: 20px;
          }
        }

        /* =========================================================
           PRINT
        ========================================================= */

        @media print {
  @page {
    size: A4 portrait;
    margin: 0;
  }

  html,
  body {
    margin: 0 !important;
    padding: 0 !important;
    width: 210mm !important;
    height: auto !important;
    min-height: 0 !important;
    position: static !important;
    overflow: visible !important;
    background: #ffffff !important;
  }

  .invoice-page {
    position: static !important;
    top: 0 !important;
    width: 210mm !important;
    height: auto !important;
    min-height: 0 !important;
    margin: 0 !important;
    padding: 0 !important;
    box-sizing: border-box !important;
    overflow: visible !important;
  }

  main {
    margin-top: 0 !important;
    height: auto !important;
    min-height: 0 !important;
  }

  main > :not(.invoice-page) {
    display: none !important;
  }

  /*
   * Preserve table header backgrounds,
   * borders and other colors in Chrome PDF.
   */
  *,
  *::before,
  *::after {
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
  }

  /*
   * Hide the application UI.
   */
  body * {
    visibility: hidden !important;
  }

  /*
   * Show only the invoice.
   */
  .invoice-paper,
  .invoice-paper * {
    visibility: visible !important;
  }

  .invoice-paper {
    position: static !important;

    width: 210mm !important;
    height: 297mm !important;
    min-height: 297mm !important;
    max-height: 297mm !important;

    margin: 0 !important;
    padding: 5mm !important;
    box-sizing: border-box !important;

    background: #ffffff !important;
    border: 1px solid #000000 !important;

    box-shadow: none !important;

    overflow: hidden !important;

    page-break-inside: avoid !important;
    break-inside: avoid !important;
  }

  .invoice-preview-area {
    display: block !important;
    width: 210mm !important;
    margin: 0 !important;
    padding: 0 !important;
    gap: 0 !important;
    overflow: visible !important;
  }

  .invoice-page-break {
    page-break-after: always !important;
    break-after: page !important;
  }

  .invoice-paper:last-child {
    page-break-after: auto !important;
    break-after: auto !important;
  }

  /*
   * Hide the invoice page controls.
   */
  .no-print {
    display: none !important;
  }

  /*
   * Product rows are already split by React into invoice sheets.
   * The table itself must stay inside its generated sheet.
   */
  .invoice-items-table {
    width: 100% !important;

    border-collapse: collapse !important;

    page-break-inside: avoid !important;
    break-inside: avoid !important;
  }

  /*
   * Repeat table header on page 2, 3, etc.
   */
  .invoice-items-table thead {
    display: table-header-group !important;
  }

  /*
   * Never split an individual product row.
   */
  .invoice-items-table tr {
    page-break-inside: avoid !important;
    break-inside: avoid !important;
  }

  /*
   * Keep the totals section together.
   * If it doesn't fit at the bottom of the page,
   * Chrome moves it to the next page.
   */
  .invoice-bottom {
    page-break-inside: avoid !important;
    break-inside: avoid !important;
  }

  /*
   * Keep signatures together.
   */
  .invoice-signatures {
    page-break-inside: avoid !important;
    break-inside: avoid !important;
  }

  /*
   * Keep footer together.
   */
  .invoice-footer {
    page-break-inside: avoid !important;
    break-inside: avoid !important;
  }
}
      `}</style>

      <div className="invoice-toolbar no-print">
        <div className="toolbar-title">
          <h1>Invoice Preview</h1>
          <p>{invoice?.invoiceNumber || "Loading..."}</p>
        </div>

        <div className="toolbar-actions">
          <Link
            className="toolbar-button"
            href={`/admin/billing/invoices/${params.invoiceId}/edit`}
          >
            Edit Invoice
          </Link>
          <Link
            href="/admin/billing/invoices"
          >
            <button className="toolbar-button">

            History
            
            </button>
          </Link>

          <button
            className="toolbar-button"
            onClick={duplicateInvoice}
          >
            Duplicate
          </button>

          <button
            className="toolbar-button primary"
            onClick={handlePrint}
          >
            Print / PDF
          </button>
        </div>
      </div>

      {message && (
        <div className="invoice-message no-print">
          {message}
        </div>
      )}

      <div className="invoice-preview-area">
        {invoice ? (
          <InvoicePrint
            invoice={invoice}
            company={company}
          />
        ) : (
          <div>Loading invoice...</div>
        )}
      </div>
    </div>
  );
};

export default InvoiceDetailPage;
