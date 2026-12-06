"use client";

import { useFormatter } from "next-intl";
import { useMemo } from "react";

const CURRENCY = "USD";

/**
 * Locale-aware formatters for money and dates.
 * Use instead of hand-rolled Intl calls so numbers and dates follow the active language.
 */
export function useFormat() {
  const format = useFormatter();

  return useMemo(
    () => ({
      currency: (amount: number) => format.number(amount, { style: "currency", currency: CURRENCY }),
      date: (date: string | Date) =>
        format.dateTime(new Date(date), { year: "numeric", month: "short", day: "numeric" }),
      dateTime: (date: string | Date) =>
        format.dateTime(new Date(date), {
          year: "numeric",
          month: "short",
          day: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        }),
    }),
    [format]
  );
}
