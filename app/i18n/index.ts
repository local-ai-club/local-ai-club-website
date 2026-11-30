import type { Lang } from "../lib/i18n-routes";
import { enDictionary } from "./en";
import type { SiteDictionary } from "./types";
import { zhDictionary } from "./zh";

export function getDictionary(lang: Lang): SiteDictionary {
  return lang === "en" ? enDictionary : zhDictionary;
}
