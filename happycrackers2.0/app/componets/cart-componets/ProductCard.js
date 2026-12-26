"use client";

import React from "react";
import Link from "next/link";
import { useDispatch } from "react-redux";
import OfferTag from "../advertisment-components/OfferTag";
import placeholder from "./product-card-placeholder.jpg";
import { addToCart } from "@/lib/reduxStore/Reducers";
import { getImageUrl } from "@/lib/image-url";

export default function ProductCard({ data }) {
  if (!data?.productId) return null;

  const dispatch = useDispatch();
  const {
    productId,
    productName,
    productImages,
    productCost,
    productPrice,
    productOffer,
  } = data;

  return (
    <article className="flex w-full min-w-0 max-w-[280px]  flex-col">
      <Link href={`/store/products/${productId}`} className="group block">
        <div className="overflow-hidden border border-black bg-white">
          <div className="relative aspect-square w-full overflow-hidden bg-gray-100">
            {productOffer?.isOffer && (
              <div className="absolute right-2 top-2 z-20">
                <OfferTag OfferPercentage={productOffer.offerPercent} color="red" />
              </div>
            )}
            <img
              src={getImageUrl(productImages?.[0] || placeholder.src)}
              className="h-full w-full object-contain transition-transform duration-200 group-hover:scale-[1.03] bg-white"
              alt={productName || "Product"}
              loading="lazy"
            />
          </div>
          <div className="flex flex-col border-t border-black p-3">
            <h2 className="line-clamp-2 break-words text- lg font-bold leading-5 text-black sm:text-base">
              {productName}
            </h2>
            <OfferPriceComponent
              newPrice={productCost}
              olderPrice={productPrice}
              isoffer={productOffer?.isOffer}
            />
          </div>
        </div>
      </Link>
      <button
        type="button"
        className="mt-2 w-full bg-black px-3 py-3 text-sm text-white transition-colors duration-200 hover:bg-[#232323]"
        onClick={() => dispatch(addToCart(data))}
      >
        Add to Cart
      </button>
    </article>
  );
}

function OfferPriceComponent({ olderPrice, newPrice, isoffer }) {
  return (
    <p className="mt-auto pt-2 text-md">
      {isoffer ? (
        <span className="flex items-center gap-2">
          <span className="text-xs text-slate-500 line-through">
            ₹ {Number(olderPrice || 0).toLocaleString("en-IN")}
          </span>
          <span className="font-medium">₹ {Number(newPrice || 0).toLocaleString("en-IN")}</span>
        </span>
      ) : (
        <span className="font-medium">₹ {Number(newPrice || 0).toLocaleString("en-IN")}</span>
      )}
    </p>
  );
}
