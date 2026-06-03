"use client";

import { useEffect } from "react";
import { ThemeProvider } from "@/components/theme-provider";
import { useAuthStore } from "@/store/useAuthStore";
import { InactivityTracker } from "@/components/InactivityTracker";

export function Providers({ children }: { children: React.ReactNode }) {
  const { checkSession } = useAuthStore();

  useEffect(() => {
    checkSession();
  }, [checkSession]);

  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
    >
      <InactivityTracker />
      {children}
    </ThemeProvider>
  );
}
