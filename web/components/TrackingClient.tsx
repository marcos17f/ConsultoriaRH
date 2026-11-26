"use client";

import { useEffect } from "react";
import { track } from "@/lib/analytics";

export const TRACKING_KEY = "lead_tracking";

export interface Tracking {
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  landingPage?: string;
}

/** Guarda UTMs e a página de entrada na primeira visita da sessão (sessionStorage). */
export function TrackingCapture() {
  useEffect(() => {
    try {
      if (sessionStorage.getItem(TRACKING_KEY)) return;
      const q = new URLSearchParams(window.location.search);
      const t: Tracking = {
        utmSource: q.get("utm_source") ?? undefined,
        utmMedium: q.get("utm_medium") ?? undefined,
        utmCampaign: q.get("utm_campaign") ?? undefined,
        landingPage: window.location.pathname,
      };
      sessionStorage.setItem(TRACKING_KEY, JSON.stringify(t));
    } catch {
      /* sessionStorage indisponível: segue sem rastreio */
    }
  }, []);
  return null;
}

export function readTracking(): Tracking {
  try {
    return JSON.parse(sessionStorage.getItem(TRACKING_KEY) ?? "{}") as Tracking;
  } catch {
    return {};
  }
}

export function TrackView({ event, props }: { event: string; props?: Record<string, string> }) {
  useEffect(() => {
    track(event, props);
  }, [event, props]);
  return null;
}
