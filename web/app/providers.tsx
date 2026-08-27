"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";

export default function Providers({ children }: { children: React.ReactNode }) {
  const [client] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 30 * 1000,       // Keep data fresh for 30s
            gcTime: 5 * 60 * 1000,      // Cache memory for 5 mins
            refetchOnWindowFocus: false,// Prevent excessive refetches on tab switch
            retry: 1,                   // Auto-retry once on network hiccups
          },
        },
      })
  );
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}
