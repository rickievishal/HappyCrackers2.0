"use client";

import React, { useEffect, useState } from "react";
import ProductCard from "../componets/cart-componets/ProductCard";
import AdMarquee from "../componets/advertisment-components/AdMarquee";
import SearchBar from "../componets/store-components/SearchBar";
import { MdFilterList } from "react-icons/md";
import { publicApi } from "@/lib/api";

const PAGE_SIZE = 14;
const priceRanges = [
  { label: "All prices", value: "all" },
  { label: "Below ₹5,000", value: "under-5000" },
  { label: "₹5,000–₹9,999", value: "5000-9999" },
  { label: "₹10,000–₹19,999", value: "10000-19999" },
  { label: "₹20,000 and above", value: "20000-plus" },
];

export default function StorePage() {
  const [products, setProducts] = useState([]);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [priceRange, setPriceRange] = useState("all");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ page: 1, perPage: PAGE_SIZE, total: 0, totalPages: 0 });
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 250);
    return () => clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setLoadError("");

    publicApi
      .get("/products", {
        params: { page, q: search, priceRange },
        signal: controller.signal,
      })
      .then((response) => {
        setProducts(response.data.products);
        setPagination(response.data.pagination);
      })
      .catch((error) => {
        if (error.code !== "ERR_CANCELED") {
          setLoadError("Products could not be loaded. Please refresh to try again.");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [page, search, priceRange]);

  const firstProduct = pagination.total ? (page - 1) * PAGE_SIZE + 1 : 0;
  const lastProduct = Math.min(page * PAGE_SIZE, pagination.total);

  return (
    <div className="w-full">
      <div className="h-[160px] w-full bg-black sm:h-[200px]" />
      <AdMarquee />
      <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <PriceDropdownFilter
            selectedRange={priceRange}
            onSelect={(range) => {
              setPriceRange(range);
              setPage(1);
            }}
          />
          <SearchBar
            className="h-[40px]"
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
          />
        </div>

        {pagination.total > 0 && !loading && (
          <p className="mb-3 text-sm text-gray-600" aria-live="polite">
            Showing {firstProduct}–{lastProduct} of {pagination.total} products
          </p>
        )}

        {loadError ? (
          <p role="alert" className="border border-red-300 p-4 text-sm text-red-700">{loadError}</p>
        ) : loading ? (
          <p className="py-12 text-center text-sm text-gray-600" role="status">Loading products…</p>
        ) : products.length ? (
          <>
            <div className="flex flex-wrap items-stretch justify-start gap-4 sm:gap-6">
              {products.map((product) => (
                <ProductCard key={product.productId} data={product} />
              ))}
            </div>
            {pagination.total > 0 && (
              <nav className="mt-8 flex flex-wrap items-center justify-center gap-2" aria-label="Product pages">
                <button
                  type="button"
                  onClick={() => setPage((current) => Math.max(1, current - 1))}
                  disabled={page === 1}
                  className="border border-black px-4 py-2 text-sm transition-colors hover:bg-black hover:text-white disabled:cursor-not-allowed disabled:border-neutral-300 disabled:text-neutral-400 disabled:hover:bg-white disabled:hover:text-neutral-400"
                >
                  Previous
                </button>
                <span className="px-2 text-sm text-neutral-600" aria-live="polite">
                  Page {page} of {Math.max(pagination.totalPages, 1)}
                </span>
                <button
                  type="button"
                  onClick={() => setPage((current) => Math.min(pagination.totalPages, current + 1))}
                  disabled={page === pagination.totalPages}
                  className="border border-black px-4 py-2 text-sm transition-colors hover:bg-black hover:text-white disabled:cursor-not-allowed disabled:border-neutral-300 disabled:text-neutral-400 disabled:hover:bg-white disabled:hover:text-neutral-400"
                >
                  Next
                </button>
              </nav>
            )}
          </>
        ) : (
          <p className="py-12 text-center text-sm text-gray-600">No products match your search and price filters.</p>
        )}
      </section>
    </div>
  );
}

function PriceDropdownFilter({ selectedRange, onSelect }) {
  const [isOpen, setIsOpen] = useState(false);
  const selectedLabel = priceRanges.find((range) => range.value === selectedRange)?.label;

  return (
    <div className="relative inline-block text-left">
      <button
        type="button"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((open) => !open)}
        className="flex h-[40px] items-center justify-between border border-black bg-white px-3 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50"
      >
        <MdFilterList className="mr-1 text-[22px]" />
        Price ({selectedLabel})
        <svg xmlns="http://www.w3.org/2000/svg" className="ml-2 h-4 w-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
          <path fillRule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 11.293l3.71-4.063a.75.75 0 111.08 1.04l-4.25 4.667a.75.75 0 01-1.08 0L5.23 8.27a.75.75 0 01.02-1.06z" clipRule="evenodd" />
        </svg>
      </button>
      {isOpen && (
        <ul className="absolute left-0 z-30 mt-2 w-64 border border-black bg-white shadow-lg" aria-label="Filter products by price">
          {priceRanges.map((range) => (
            <li key={range.value} className="px-4 py-2">
              <label className="flex items-center text-sm text-gray-700">
                <input
                  type="radio"
                  name="priceRange"
                  className="mr-2 h-4 w-4"
                  checked={selectedRange === range.value}
                  onChange={() => {
                    onSelect(range.value);
                    setIsOpen(false);
                  }}
                />
                {range.label}
              </label>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
