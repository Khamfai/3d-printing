import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { OrderStatus } from "@/types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function getFileExtension(fileName: string): string {
  return fileName.split(".").pop()?.toLowerCase() || "";
}

export function truncate(str: string, length: number): string {
  if (str.length <= length) return str;
  return str.slice(0, length) + "...";
}

/** Badge colours per order status. Labels live in the "orderStatus" translation namespace. */
export const ORDER_STATUS_CONFIG: Record<OrderStatus, { color: string; bgColor: string }> = {
  PENDING: { color: "text-yellow-700", bgColor: "bg-yellow-100" },
  PAID: { color: "text-blue-700", bgColor: "bg-blue-100" },
  PRINTING: { color: "text-purple-700", bgColor: "bg-purple-100" },
  FINISHED: { color: "text-emerald-700", bgColor: "bg-emerald-100" },
  SHIPPED: { color: "text-cyan-700", bgColor: "bg-cyan-100" },
  COMPLETED: { color: "text-green-700", bgColor: "bg-green-100" },
  CANCELLED: { color: "text-red-700", bgColor: "bg-red-100" },
};

export function isOrderStatus(value: string): value is OrderStatus {
  return Object.hasOwn(ORDER_STATUS_CONFIG, value);
}

/** Print quality presets. Label and description live under "quality.<value>" in translations. */
export const QUALITY_OPTIONS = [
  { value: "DRAFT" as const, layerHeight: 0.3 },
  { value: "STANDARD" as const, layerHeight: 0.2 },
  { value: "HIGH" as const, layerHeight: 0.1 },
];

export const ALLOWED_MODEL_FORMATS = [".stl", ".obj", ".gltf", ".glb", ".3mf"];
export const MAX_FILE_SIZE = 100 * 1024 * 1024; // 100MB
