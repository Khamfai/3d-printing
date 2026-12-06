"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import { setLocale } from "@/i18n/actions";
import { LOCALES, LOCALE_LABELS, type Locale } from "@/i18n/config";

interface LanguageSwitcherProps {
  className?: string;
}

export function LanguageSwitcher({ className }: LanguageSwitcherProps) {
  const activeLocale = useLocale();
  const t = useTranslations("language");
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const handleSelect = (locale: Locale) => {
    if (locale === activeLocale) return;
    startTransition(async () => {
      await setLocale(locale);
      router.refresh();
    });
  };

  return (
    <div
      role="group"
      aria-label={t("label")}
      aria-busy={isPending}
      className={cn(
        "inline-flex items-center rounded-full border border-gray-200 bg-gray-50 p-0.5 text-xs font-medium transition-opacity",
        isPending && "opacity-60",
        className
      )}
    >
      {LOCALES.map((locale) => {
        const isActive = locale === activeLocale;
        const label = LOCALE_LABELS[locale];
        return (
          <button
            key={locale}
            type="button"
            lang={locale}
            onClick={() => handleSelect(locale)}
            disabled={isPending}
            aria-pressed={isActive}
            aria-label={label.full}
            title={label.full}
            className={cn(
              "rounded-full px-2.5 py-1 leading-5 transition-colors disabled:cursor-wait",
              isActive
                ? "bg-white text-brand-700 shadow-sm ring-1 ring-gray-200"
                : "text-gray-500 hover:text-gray-900"
            )}
          >
            {label.short}
          </button>
        );
      })}
    </div>
  );
}
