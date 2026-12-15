export const LOCALES = ["en", "pt", "es", "fr", "it", "ar", "zh"] as const;
export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = "en";
export const LOCALE_COOKIE = "nc_lang";

/** Native names shown in the language picker. */
export const LOCALE_LABELS: Record<Locale, string> = {
  en: "English",
  pt: "Português",
  es: "Español",
  fr: "Français",
  it: "Italiano",
  ar: "العربية",
  zh: "中文",
};

export const RTL_LOCALES: readonly Locale[] = ["ar"];

export function isLocale(value: string | undefined | null): value is Locale {
  return !!value && (LOCALES as readonly string[]).includes(value);
}

/** Replaces {name} placeholders: fmt("Photo {n} of {total}", { n: 1, total: 4 }). */
export function fmt(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key) =>
    key in values ? String(values[key]) : match,
  );
}
