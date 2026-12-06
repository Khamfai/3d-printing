import type { Messages } from "@/i18n/messages/en";

/** A key under the "nav" translation namespace. */
export type NavLabelKey = keyof Messages["nav"];

export interface NavItem {
  labelKey: NavLabelKey;
  href: string;
  auth?: boolean;
}

export const mainNav: NavItem[] = [
  { labelKey: "home", href: "/" },
  { labelKey: "gallery", href: "/gallery" },
  { labelKey: "upload", href: "/upload", auth: true },
];

export const customerNav: NavItem[] = [
  { labelKey: "dashboard", href: "/dashboard" },
  { labelKey: "myOrders", href: "/dashboard/orders" },
  { labelKey: "myModels", href: "/upload" },
];

export const adminNav: NavItem[] = [
  { labelKey: "dashboard", href: "/admin" },
  { labelKey: "orders", href: "/admin/orders" },
  { labelKey: "materials", href: "/admin/materials" },
  { labelKey: "models", href: "/admin/models" },
  { labelKey: "pricing", href: "/admin/pricing" },
];
