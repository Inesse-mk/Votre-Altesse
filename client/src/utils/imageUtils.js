/*
  utils/imageUtils.js
  ─────────────────────────────────────────
  Utilitaires partagés entre Home, Products, CartDrawer
  Import : import { getImageUrl } from "../utils/imageUtils.js"
*/

const API_URL    = import.meta.env.VITE_API_URL ?? "http://127.0.0.1:8000/api";
export const MEDIA_BASE = API_URL.replace(/\/api\/?$/, ""); // "http://127.0.0.1:8000"

export function getImageUrl(imagePath) {
  if (!imagePath) return null;
  if (imagePath.startsWith("http")) return imagePath;
  return `${MEDIA_BASE}${imagePath}`;
}