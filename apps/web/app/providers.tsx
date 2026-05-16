"use client";

import * as React from "react";
import { ThemeProvider } from "next-themes";
import { Toaster } from "sonner";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
      {children}
      <Toaster
        position="bottom-right"
        expand
        richColors
        closeButton
        toastOptions={{
          className: "max-w-sm w-full",
        }}
      />
    </ThemeProvider>
  );
}
