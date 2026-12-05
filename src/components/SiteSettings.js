"use client";

import { createContext, useContext } from "react";
import { normalizeSite, sectionStyleFor } from "@/lib/siteSettings";

/** Holds the admin-chosen look-and-feel (fonts, alignment...) for the page below it. */
export const SiteSettingsContext = createContext(normalizeSite(null));

export function SiteSettingsProvider({ site, children }) {
  return (
    <SiteSettingsContext.Provider value={normalizeSite(site)}>
      {children}
    </SiteSettingsContext.Provider>
  );
}

export const useSiteSettings = () => useContext(SiteSettingsContext);

export function useSectionStyle(id) {
  return sectionStyleFor(useContext(SiteSettingsContext), id);
}
