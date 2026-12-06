import { describe, expect, test } from "bun:test";
import { DEFAULT_LOCALE, isLocale, resolveLocale } from "./config";

describe("isLocale", () => {
  test("accepts supported locales", () => {
    expect(isLocale("en")).toBe(true);
    expect(isLocale("lo")).toBe(true);
  });

  test("rejects unsupported or non-string values", () => {
    expect(isLocale("th")).toBe(false);
    expect(isLocale("")).toBe(false);
    expect(isLocale(undefined)).toBe(false);
    expect(isLocale(42)).toBe(false);
  });
});

describe("resolveLocale", () => {
  test("uses the saved cookie over the browser language", () => {
    expect(resolveLocale("en", "lo-LA,lo;q=0.9")).toBe("en");
    expect(resolveLocale("lo", "en-US")).toBe("lo");
  });

  test("ignores an invalid cookie value", () => {
    expect(resolveLocale("xx", "lo")).toBe("lo");
  });

  test("picks the first supported browser language by quality", () => {
    expect(resolveLocale(undefined, "th-TH,th;q=0.9,lo;q=0.8,en;q=0.7")).toBe("lo");
    expect(resolveLocale(undefined, "en;q=0.5,lo;q=0.9")).toBe("lo");
    expect(resolveLocale(undefined, "lo-LA")).toBe("lo");
  });

  test("skips languages with q=0", () => {
    expect(resolveLocale(undefined, "lo;q=0,en;q=0.5")).toBe("en");
  });

  test("falls back to the default locale", () => {
    expect(resolveLocale(undefined, undefined)).toBe(DEFAULT_LOCALE);
    expect(resolveLocale(null, "th-TH,fr")).toBe(DEFAULT_LOCALE);
    expect(resolveLocale(undefined, "")).toBe(DEFAULT_LOCALE);
  });
});
