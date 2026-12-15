import { cookies } from "next/headers";
import { DEFAULT_LOCALE, LOCALE_COOKIE, isLocale, type Locale } from "./config";
import { MESSAGES, type Messages } from "./messages";

/**
 * English unless the visitor picks another language in the selector (cookie). The browser language is
 * not followed: the client wants the U.S. store to open in English on every device.
 */
export async function getLocale(): Promise<Locale> {
  const saved = (await cookies()).get(LOCALE_COOKIE)?.value;
  return isLocale(saved) ? saved : DEFAULT_LOCALE;
}

/** Texts for server components: const t = await getMessages(); t.home.heroTitle */
export async function getMessages(): Promise<Messages> {
  return MESSAGES[await getLocale()];
}
