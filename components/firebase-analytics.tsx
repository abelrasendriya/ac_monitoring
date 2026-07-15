"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { getAnalytics, logEvent } from "firebase/analytics";

import { app } from "@/lib/firebase";

export function FirebaseAnalytics() {
  const pathname = usePathname();

  useEffect(() => {
    if (typeof window !== "undefined") {
      const analytics = getAnalytics(app);
      logEvent(analytics, "page_view", {
        page_path: pathname,
      });
    }
  }, [pathname]);

  return null;
}