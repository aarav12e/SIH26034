"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";
import { LanguageProvider } from "@/lib/i18n";
import { ToastProvider } from "@/components/Toast";

export default function Providers({ children }: { children: React.ReactNode }) {
  const [client] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 60 * 1000,        // Cache data fresh for 60 seconds (instant page transitions)
            gcTime: 10 * 60 * 1000,      // Keep cache in memory for 10 minutes
            refetchOnWindowFocus: false, // Prevent redundant background fetches on tab switch
            refetchOnReconnect: true,    // Auto-refresh when internet reconnects
            retry: 1,                    // Smooth auto-retry on transient cold starts
          },
        },
      })
  );
  return (
    <QueryClientProvider client={client}>
      <LanguageProvider>
        <ToastProvider>{children}</ToastProvider>
      </LanguageProvider>
    </QueryClientProvider>
  );
}
