"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { getAnalytics, logEvent } from "firebase/analytics";

import { getFirebaseApp, isFirebaseConfigured } from "@/services/firebase";

export function FirebaseAnalytics() {
  const pathname = usePathname();

  useEffect(() => {
    if (typeof window === "undefined" || !isFirebaseConfigured()) return;

    const analytics = getAnalytics(getFirebaseApp());
    logEvent(analytics, "page_view", {
      page_path: pathname,
    });
  }, [pathname]);

  return null;
}
