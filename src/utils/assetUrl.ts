const ABSOLUTE_URL = /^(?:https?:)?\/\//i;
const INLINE_URI = /^(?:data|blob):/i;

export const resolveAssetUrl = (path?: string | null): string => {
  const value = path?.trim();
  if (!value) return "";

  if (ABSOLUTE_URL.test(value) || INLINE_URI.test(value)) return value;

  const base = (import.meta.env.VITE_API_ASSET_URL ?? "").replace(/\/+$/, "");
  const relative = value.replace(/^\/+/, "");

  return base ? `${base}/${relative}` : `/${relative}`;
};
