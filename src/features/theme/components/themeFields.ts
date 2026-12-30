export type Field = [path: string, label: string, fallback: string];

const button = (
  key: string,
  title: string,
  bg: string,
  text: string,
  pressed: string,
): Field[] => [
  [`buttons.${key}.background`, `${title} background`, bg],
  [`buttons.${key}.text`, `${title} text`, text],
  [`buttons.${key}.pressed_background`, `${title} pressed`, pressed],
];

export const SECTIONS: {
  id: string;
  title: string;
  help: string;
  fields: Field[];
}[] = [
  {
    id: "brand",
    title: "Brand",
    help: "Your main colors, used across the app.",
    fields: [
      ["colors.primary", "Primary", "#2563eb"],
      ["colors.secondary", "Secondary", "#475569"],
      ["colors.accent", "Accent", "#f59e0b"],
      ["colors.border", "Borders", "#e2e8f0"],
      ["colors.input_focus", "Selected input", "#2563eb"],
    ],
  },
  {
    id: "background",
    title: "Backgrounds",
    help: "Colors behind your content.",
    fields: [
      ["backgrounds.page", "Screen", "#ffffff"],
      ["backgrounds.light", "Light section", "#f8fafc"],
      ["backgrounds.card", "Card", "#ffffff"],
      ["backgrounds.header", "Top header", "#ffffff"],
      ["backgrounds.tab_bar", "Bottom tab bar", "#ffffff"],
    ],
  },
  {
    id: "text",
    title: "Text & tabs",
    help: "Keep text easy to read on its background.",
    fields: [
      ["text_colors.heading", "Headings", "#0f172a"],
      ["text_colors.body", "Normal text", "#334155"],
      ["text_colors.muted", "Hint text", "#64748b"],
      ["text_colors.link", "Links", "#2563eb"],
      ["text_colors.header", "Header text", "#0f172a"],
      ["tab_bar.active", "Selected tab", "#2563eb"],
      ["tab_bar.inactive", "Other tabs", "#94a3b8"],
    ],
  },
  {
    id: "buttons",
    title: "Buttons",
    help: "Pressed is the color shown while tapping.",
    fields: [
      ...button("primary", "Primary", "#2563eb", "#ffffff", "#1d4ed8"),
      ...button("secondary", "Secondary", "#e2e8f0", "#0f172a", "#cbd5e1"),
      ...button("add_to_cart", "Add to cart", "#f59e0b", "#111827", "#d97706"),
      ...button("buy_now", "Buy now", "#ea580c", "#ffffff", "#c2410c"),
      ["buttons.disabled.background", "Disabled background", "#e5e7eb"],
      ["buttons.disabled.text", "Disabled text", "#9ca3af"],
    ],
  },
  {
    id: "shop",
    title: "Shop & alerts",
    help: "Prices, offers and messages.",
    fields: [
      ["commerce.price", "Price", "#0f172a"],
      ["commerce.discount_badge_background", "Discount badge", "#dc2626"],
      ["commerce.discount_badge_text", "Discount text", "#ffffff"],
      ["commerce.out_of_stock", "Out of stock", "#9ca3af"],
      ["commerce.rating_star", "Rating star", "#facc15"],
      ["status_colors.success", "Success", "#16a34a"],
      ["status_colors.error", "Error", "#dc2626"],
      ["status_colors.warning", "Warning", "#d97706"],
      ["status_colors.info", "Info", "#0284c7"],
    ],
  },
];

export const COLOR_FIELDS = SECTIONS.flatMap((s) => s.fields);
export const ALL_PATHS = [
  ...COLOR_FIELDS.map(([path]) => path),
  "layout.border_radius",
  "status_bar_style",
];

export const PRESETS = [
  { name: "Ocean", main: "#2563eb", pressed: "#1d4ed8" },
  { name: "Forest", main: "#15803d", pressed: "#166534" },
  { name: "Berry", main: "#be185d", pressed: "#9d174d" },
  { name: "Violet", main: "#7c3aed", pressed: "#6d28d9" },
];

export const HEX = /^#([0-9a-f]{6}|[0-9a-f]{8})$/i;
