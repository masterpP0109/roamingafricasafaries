"use client";

import { createContext, useContext, type ReactNode } from "react";
import {
  DEFAULT_SITE_FRONTEND_CONTENT,
  type SiteFrontendContent,
} from "@/lib/site-content";

const SiteMediaContext = createContext<Record<string, string>>({});
const SiteContentContext = createContext<SiteFrontendContent>(
  DEFAULT_SITE_FRONTEND_CONTENT
);

export function SiteMediaProvider({
  children,
  overrides,
  content = DEFAULT_SITE_FRONTEND_CONTENT,
}: {
  children: ReactNode;
  overrides: Record<string, string>;
  content?: SiteFrontendContent;
}) {
  return (
    <SiteMediaContext.Provider value={overrides}>
      <SiteContentContext.Provider value={content}>
        {children}
      </SiteContentContext.Provider>
    </SiteMediaContext.Provider>
  );
}

export function useSiteMediaOverrides() {
  return useContext(SiteMediaContext);
}

export function useSiteContent() {
  return useContext(SiteContentContext);
}
