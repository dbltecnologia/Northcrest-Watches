import type { Locale } from "./config";
import { chrome as enChrome } from "./en/chrome";
import { home as enHome } from "./en/home";
import { watch as enWatch } from "./en/watch";
import { contact as enContact } from "./en/contact";
import { checkout as enCheckout } from "./en/checkout";
import { chrome as ptChrome } from "./pt/chrome";
import { home as ptHome } from "./pt/home";
import { watch as ptWatch } from "./pt/watch";
import { contact as ptContact } from "./pt/contact";
import { checkout as ptCheckout } from "./pt/checkout";
import { chrome as esChrome } from "./es/chrome";
import { home as esHome } from "./es/home";
import { watch as esWatch } from "./es/watch";
import { contact as esContact } from "./es/contact";
import { checkout as esCheckout } from "./es/checkout";
import { chrome as frChrome } from "./fr/chrome";
import { home as frHome } from "./fr/home";
import { watch as frWatch } from "./fr/watch";
import { contact as frContact } from "./fr/contact";
import { checkout as frCheckout } from "./fr/checkout";
import { chrome as itChrome } from "./it/chrome";
import { home as itHome } from "./it/home";
import { watch as itWatch } from "./it/watch";
import { contact as itContact } from "./it/contact";
import { checkout as itCheckout } from "./it/checkout";
import { chrome as arChrome } from "./ar/chrome";
import { home as arHome } from "./ar/home";
import { watch as arWatch } from "./ar/watch";
import { contact as arContact } from "./ar/contact";
import { checkout as arCheckout } from "./ar/checkout";
import { chrome as zhChrome } from "./zh/chrome";
import { home as zhHome } from "./zh/home";
import { watch as zhWatch } from "./zh/watch";
import { contact as zhContact } from "./zh/contact";
import { checkout as zhCheckout } from "./zh/checkout";

const en = { chrome: enChrome, home: enHome, watch: enWatch, contact: enContact, checkout: enCheckout };

/** English is the source of truth: every other language must provide the same keys. */
export type Messages = typeof en;

export const MESSAGES: Record<Locale, Messages> = {
  en,
  pt: { chrome: ptChrome, home: ptHome, watch: ptWatch, contact: ptContact, checkout: ptCheckout },
  es: { chrome: esChrome, home: esHome, watch: esWatch, contact: esContact, checkout: esCheckout },
  fr: { chrome: frChrome, home: frHome, watch: frWatch, contact: frContact, checkout: frCheckout },
  it: { chrome: itChrome, home: itHome, watch: itWatch, contact: itContact, checkout: itCheckout },
  ar: { chrome: arChrome, home: arHome, watch: arWatch, contact: arContact, checkout: arCheckout },
  zh: { chrome: zhChrome, home: zhHome, watch: zhWatch, contact: zhContact, checkout: zhCheckout },
};
