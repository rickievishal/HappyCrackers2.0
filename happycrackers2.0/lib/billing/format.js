export function formatCurrency(value) {
  return `₹${Number(value || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function formatDate(value) {
  if (!value) return "";
  return new Date(value).toLocaleDateString("en-IN");
}

export function blankInvoiceItem() {
  return {
    productId: "",
    productName: "",
    hsnCode: "3604",
    cases: 0,
    quantity: 1,
    rate: 0,
    unit: "UNIT",
    gstPercent: 18,
  };
}
