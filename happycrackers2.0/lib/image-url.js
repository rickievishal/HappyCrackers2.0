import { API_BASE_URL } from "@/lib/api";

export function getImageUrl(imageUrl) {
  if (typeof imageUrl !== "string" || !imageUrl) return "";
  if (/^(data:|blob:|https?:\/\/)/i.test(imageUrl)) return imageUrl;
  if (!/^https?:\/\//i.test(API_BASE_URL)) return imageUrl;

  return new URL(imageUrl, `${API_BASE_URL.replace(/\/+$/, "")}/`).toString();
}
