"use client";

import { formatCurrency, formatDate } from "@/lib/billing/format";

/*
 * Keep product sheets and the totals sheet separate on longer invoices.
 * Blank rows use the same height as a product row to fill the printable area.
 */
const ITEMS_PER_PAGE = 17;
const PRODUCT_ROWS_PER_PAGE = 17;
const SUMMARY_PAGE_EMPTY_ROWS = 5;
const MAX_ITEMS_WITH_SUMMARY = 6;

function paginateItems(items) {
  if (!items.length) return [[]];
  return Array.from(
    { length: Math.ceil(items.length / ITEMS_PER_PAGE) },
    (_, pageIndex) =>
      items.slice(pageIndex * ITEMS_PER_PAGE, (pageIndex + 1) * ITEMS_PER_PAGE)
  );
}

/* ──────────────────────────────────────────────
   REUSABLE HEADER BLOCK
   ────────────────────────────────────────────── */
const InvoiceHeader = ({ invoice, company, hsnSacNo, pageNumber, totalPages }) => (
  <>
    <div className="invoice-header">
      <div className="invoice-header-invoice-title">
        INVOICE
        {totalPages > 1 && (
          <span style={{ fontWeight: 400, fontSize: 10, marginLeft: 8 }}>
            (Page {pageNumber} of {totalPages})
          </span>
        )}
      </div>
      <div className="invoice-header-title">
        {company?.name || "HAPPY CRAKERS"}
      </div>
      <div className="invoice-header-subtitle">
        Fireworks Wholesale • Sivakasi, Tamil Nadu
      </div>
      <div className="invoice-header-subtitle">
        OFFICE ADDRESS : {company?.officeAddress || "-"}
      </div>
      <div>
        <div className="invoice-info-row px-2">
          <span className="invoice-header-subtitle">
            GSTIN : {company?.gstin || "1234328492387"}
          </span>
          <span className="invoice-header-subtitle">
            HCNO : {company?.gstin || "1234328492387"}
          </span>
        </div>
      </div>
    </div>

    <div className="invoice-info">
      <div className="invoice-info-left">
        <div className="invoice-info-label">Bill To</div>
        <div className="invoice-info-value">
          <strong>{invoice.customer?.partyName || "-"}</strong>
          <br />
          {invoice.customer?.billingAddress || ""}
          <br />
          {[
            invoice.customer?.city,
            invoice.customer?.state,
            invoice.customer?.pincode,
          ]
            .filter(Boolean)
            .join(", ")}
          <br />
          GSTIN : {invoice.customer?.gstin || "-"}
          {invoice.customer?.phone && (
            <>
              <br />
              Phone : {invoice.customer.phone}
            </>
          )}
        </div>
      </div>

      <div className="invoice-info-right">
        <div className="invoice-info-row">
          <span>Invoice No.</span>
          <strong>{invoice.invoiceNumber || "-"}</strong>
        </div>
        <div className="invoice-info-row">
          <span>Date</span>
          <strong>{formatDate(invoice.invoiceDate)}</strong>
        </div>
        <div className="invoice-info-row">
          <span>HSN/SAC No</span>
          <strong>{hsnSacNo}</strong>
        </div>
        <div className="invoice-info-row">
          <span>Place of Supply</span>
          <strong>{invoice.customer?.state || "Tamil Nadu"}</strong>
        </div>
        <div className="invoice-info-row">
          <span>Dispatched From</span>
          <strong>{invoice.dispatchFrom || "-"}</strong>
        </div>
        <div className="invoice-info-row">
          <span>Dispatched To</span>
          <strong>{invoice.dispatchTo || "-"}</strong>
        </div>
        <div className="invoice-info-row">
          <span>Transport</span>
          <strong>{invoice.transport || "-"}</strong>
        </div>
      </div>
    </div>
  </>
);

/* ──────────────────────────────────────────────
   PRODUCT TABLE (for a single page's items)
   ────────────────────────────────────────────── */
const ItemsTable = ({
  pageItems,
  startIndex,
  emptyRowCount,
  isLastPage,
}) => {
  const emptyRows = emptyRowCount ?? 0;

  return (
    <table className="invoice-items-table">
      <thead>
        <tr>
          <th className="sno">S.No.</th>
          <th className="cases">Carton No</th>
          <th className="particulars">Product Name</th>
          <th className="quantity">Qty</th>
          <th className="rate">Rate</th>
          <th className="per">Per</th>
          <th className="amount">Amount</th>
        </tr>
      </thead>
      <tbody>
        {pageItems.map((item, index) => (
          <tr
            className="invoice-product-row"
            key={`${item.productName}-${startIndex + index}`}
          >
            <td className="center">{startIndex + index + 1}</td>
            <td className="center">{item.cases ?? 1}</td>
            <td className="product-name">{item.productName}</td>
            <td className="center">{item.quantity}</td>
            <td className="center">{Number(item.rate).toFixed(2)}</td>
            <td className="center">{item.unit || "case"}</td>
            <td className="right">
              {Number(item.amount ?? item.quantity * item.rate).toFixed(2)}
            </td>
          </tr>
        ))}

        {Array.from({ length: emptyRows }).map((_, index) => (
          <tr key={`blank-${index}`} className="invoice-empty-row">
            {Array.from({ length: 7 }).map((__, cellIndex) => (
              <td key={`blank-${index}-${cellIndex}`}>&nbsp;</td>
            ))}
          </tr>
        ))}

        {!isLastPage && (
          <tr className="invoice-continued-row">
            <td
              colSpan={7}
              style={{
                textAlign: "center",
                fontSize: 10,
                fontStyle: "italic",
                color: "#6b7280",
                padding: "6px 0",
              }}
            >
              — Continued on next page —
            </td>
          </tr>
        )}
      </tbody>
    </table>
  );
};

/* ──────────────────────────────────────────────
   TOTALS + TRANSPORT + SIGNATURES
   (only on the last page)
   ────────────────────────────────────────────── */
const InvoiceFooterSection = ({ invoice, company, totals, taxBreakup }) => {
  const isIntraState = totals.taxMode === "intra-state";
  const cgstTotal = taxBreakup.reduce(
    (sum, tax) => sum + Number(tax.cgst || 0),
    0
  );
  const sgstTotal = taxBreakup.reduce(
    (sum, tax) => sum + Number(tax.sgst || 0),
    0
  );
  const igstTotal = taxBreakup.reduce(
    (sum, tax) => sum + Number(tax.igst || 0),
    0
  );
  const totalOtherCharges =
    Number(totals.packagingAmount || 0) + Number(totals.taxAmount || 0);

  return (
    <>
      {/* BOTTOM SECTION */}
      <div className="invoice-bottom">
        <div className="invoice-bottom-left">
          <div className="invoice-amount-words">
            <div className="invoice-amount-words-label">Amount in Words</div>
            <div className="invoice-amount-words-value">
              ₹ {totals.amountInWords || "Zero Rupees Only"}
            </div>
          </div>

          <div className="invoice-transport">
            <div className="invoice-transport-row">
              <span className="invoice-transport-label">Dispatched From:</span>
              <span className="invoice-transport-label-value">
                {invoice.dispatchFrom || "-"}
              </span>
            </div>
            <div className="invoice-transport-row">
              <span className="invoice-transport-label">Dispatched To:</span>
              <span className="invoice-transport-label-value">
                {invoice.dispatchTo || "-"}
              </span>
            </div>
            <div className="invoice-transport-row">
              <span className="invoice-transport-label">Transport:</span>
              <span className="invoice-transport-label-value">
                {invoice.transport || "-"}
              </span>
            </div>
            <div className="invoice-transport-row">
              <span className="invoice-transport-label">LR No:</span>
              <span className="invoice-transport-label-value">
                {invoice.lrNumber || "-"}
              </span>
            </div>
            <div className="invoice-transport-row">
              <span className="invoice-transport-label">LR Date:</span>
              <span className="invoice-transport-label-value">
                {invoice.lrDate ? formatDate(invoice.lrDate) : "-"}
              </span>
            </div>
          </div>
        </div>

        <div className="invoice-bottom-right">
          <table className="invoice-totals">
            <tbody>
              <tr>
                <td className="invoice-totals-label">Basic Value</td>
                <td>{Number(totals.basicValue || 0).toFixed(2)}</td>
              </tr>
              <tr>
                <td>Discount ({totals.discountPercent || 0}%)</td>
                <td>{Number(totals.discountAmount || 0).toFixed(2)}</td>
              </tr>
              <tr>
                <td>Sub Total</td>
                <td>
                  {Number(
                    (totals.basicValue || 0) - (totals.discountAmount || 0)
                  ).toFixed(2)}
                </td>
              </tr>
              <tr>
                <td>Packing Charges ({totals.packagingPercent || 0}%)</td>
                <td>{Number(totals.packagingAmount || 0).toFixed(2)}</td>
              </tr>
              <tr>
                <td>{invoice.isTaxed === false ? "Subtotal" : "Taxable Value"}</td>
                <td>{Number(totals.taxableValue || 0).toFixed(2)}</td>
              </tr>

              {invoice.isTaxed !== false && isIntraState ? (
                <>
                  {invoice.cgstEnabled !== false && (
                    <tr>
                      <td>CGST ({invoice.cgstPercent ?? 9}%)</td>
                      <td>{cgstTotal.toFixed(2)}</td>
                    </tr>
                  )}
                  {invoice.sgstEnabled !== false && (
                    <tr>
                      <td>SGST ({invoice.sgstPercent ?? 9}%)</td>
                      <td>{sgstTotal.toFixed(2)}</td>
                    </tr>
                  )}
                </>
              ) : invoice.isTaxed !== false ? (
                <tr>
                  <td>IGST</td>
                  <td>{igstTotal.toFixed(2)}</td>
                </tr>
              ) : null}

              <tr>
                <td>Total Other Charges</td>
                <td>{totalOtherCharges.toFixed(2)}</td>
              </tr>

              <tr>
                <td>Round Off</td>
                <td>{Number(totals.roundOff || 0).toFixed(2)}</td>
              </tr>

              <tr className="grand-total">
                <td>Bill Amount</td>
                <td>{formatCurrency(totals.grandTotal || 0)}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* SIGNATURE SECTION */}
      <div className="invoice-signatures">
        <div className="invoice-signature">
          <div className="invoice-signature-label">Prepared By</div>
          <div className="invoice-signature-name">
            {invoice.preparedBy || "-"}
          </div>
        </div>

        <div className="invoice-signature">
          <div className="invoice-signature-label">Checked By</div>
          <div className="invoice-signature-name">
            {invoice.checkedBy || "-"}
          </div>
        </div>

        <div className="invoice-signature">
          <div className="invoice-signature-company">
            For {company?.name || "Happy Crackers"}
          </div>
          <div className="invoice-signature-authorized">
            Authorised Signatory
          </div>
        </div>
      </div>

      {/* FOOTER */}
      <div className="invoice-footer">
        Subject to Sivakasi jurisdiction · E.&amp;O.E · Goods once sold will not
        be taken back.
      </div>
    </>
  );
};

/* ──────────────────────────────────────────────
   MAIN COMPONENT
   ────────────────────────────────────────────── */
const InvoicePrint = ({ invoice, company }) => {
  if (!invoice) return null;

  const totals = invoice.totals || {};
  const taxBreakup = totals.taxBreakup || [];
  const items = invoice.items || [];
  const hsnSacNo = invoice.hsnSacNo || items[0]?.hsnCode || "3604";

  const pages = paginateItems(items);
  const hasDedicatedSummaryPage = items.length > MAX_ITEMS_WITH_SUMMARY;
  if (hasDedicatedSummaryPage) pages.push([]);
  const totalPages = pages.length;

  // Track cumulative index so row numbering is continuous
  let cumulativeIndex = 0;

  return (
    <>
      {pages.map((pageItems, pageIndex) => {
        const isLastPage = pageIndex === totalPages - 1;
        const isSummaryPage = hasDedicatedSummaryPage && isLastPage;
        const startIndex = cumulativeIndex;
        cumulativeIndex += pageItems.length;

        return (
          <div
            className={`invoice-paper ${!isLastPage ? "invoice-page-break" : ""}`}
            key={`page-${pageIndex}`}
          >
            {/* Full header on every page */}
            <InvoiceHeader
              invoice={invoice}
              company={company}
              hsnSacNo={hsnSacNo}
              pageNumber={pageIndex + 1}
              totalPages={totalPages}
            />

            {/* Product table for this page's items */}
            <ItemsTable
              pageItems={pageItems}
              startIndex={startIndex}
              emptyRowCount={
                isSummaryPage
                  ? SUMMARY_PAGE_EMPTY_ROWS
                  : hasDedicatedSummaryPage
                    ? Math.max(0, PRODUCT_ROWS_PER_PAGE - pageItems.length)
                    : Math.max(2, MAX_ITEMS_WITH_SUMMARY - pageItems.length)
              }
              isLastPage={isLastPage}
            />

            {/* Totals, transport, signatures — only on the last page */}
            {isLastPage && (
              <InvoiceFooterSection
                invoice={invoice}
                company={company}
                totals={totals}
                taxBreakup={taxBreakup}
              />
            )}
          </div>
        );
      })}
    </>
  );
};

export default InvoicePrint;
