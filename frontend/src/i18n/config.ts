export const LOCALES = ["en", "lo"] as const;
export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = "en";
export const LOCALE_COOKIE = "NEXT_LOCALE";
export const LOCALE_COOKIE_MAX_AGE = 60 * 60 * 24 * 365; // 1 year
export const TIME_ZONE = "Asia/Vientiane";

/** Each language's name written in that language, for the switcher. */
export const LOCALE_LABELS: Record<Locale, { short: string; full: string }> = {
  en: { short: "EN", full: "English" },
  lo: { short: "ລາວ", full: "ພາສາລາວ" },
};

export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && (LOCALES as readonly string[]).includes(value);
}

interface LanguagePreference {
  language: string;
  quality: number;
}

function parseAcceptLanguage(header: string): LanguagePreference[] {
  return header
    .split(",")
    .map((part) => {
      const [tag, ...params] = part.trim().split(";");
      const qParam = params.find((p) => p.trim().startsWith("q="));
      const quality = qParam ? Number.parseFloat(qParam.trim().slice(2)) : 1;
      return {
        language: tag.trim().split("-")[0].toLowerCase(),
        quality: Number.isFinite(quality) ? quality : 0,
      };
    })
    .filter((pref) => pref.language.length > 0 && pref.quality > 0)
    .sort((a, b) => b.quality - a.quality);
}

/**
 * Picks the UI language: an explicit choice saved in the cookie wins,
 * then the browser's Accept-Language preferences, then the default.
 */
export function resolveLocale(
  cookieValue: string | null | undefined,
  acceptLanguage: string | null | undefined
): Locale {
  if (isLocale(cookieValue)) return cookieValue;

  if (acceptLanguage) {
    const match = parseAcceptLanguage(acceptLanguage).find((pref) => isLocale(pref.language));
    if (match) return match.language as Locale;
  }

  return DEFAULT_LOCALE;
}
