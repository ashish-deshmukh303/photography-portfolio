"use client";

import { SessionProvider } from "next-auth/react";
import { Toaster } from "react-hot-toast";

export default function Providers({ children }) {
  return (
    <SessionProvider>
      {children}
      <Toaster
        position="bottom-center"
        toastOptions={{
          className: "!bg-card !text-foreground !border !border-white/10",
          duration: 4000,
        }}
      />
    </SessionProvider>
  );
}
