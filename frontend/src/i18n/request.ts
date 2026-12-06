import { getRequestConfig } from "next-intl/server";
import { cookies, headers } from "next/headers";
import { LOCALE_COOKIE, TIME_ZONE, resolveLocale, type Locale } from "./config";
import type { Messages } from "./messages/en";

const loaders: Record<Locale, () => Promise<{ default: Messages }>> = {
  en: () => import("./messages/en"),
  lo: () => import("./messages/lo"),
};

export default getRequestConfig(async () => {
  const [cookieStore, headerStore] = await Promise.all([cookies(), headers()]);
  const locale = resolveLocale(
    cookieStore.get(LOCALE_COOKIE)?.value,
    headerStore.get("accept-language")
  );
  const messages = (await loaders[locale]()).default;

  return { locale, messages, timeZone: TIME_ZONE };
});
