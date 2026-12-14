import { cookies, headers } from "next/headers";
import { LOCALE_COOKIE, isLocale, localeFromAcceptLanguage, type Locale } from "./config";
import { MESSAGES, type Messages } from "./messages";

/** The visitor's choice (cookie) wins; otherwise the browser language; otherwise English. */
export async function getLocale(): Promise<Locale> {
  const saved = (await cookies()).get(LOCALE_COOKIE)?.value;
  if (isLocale(saved)) return saved;
  return localeFromAcceptLanguage((await headers()).get("accept-language"));
}

/** Texts for server components: const t = await getMessages(); t.home.heroTitle */
export async function getMessages(): Promise<Messages> {
  return MESSAGES[await getLocale()];
}
