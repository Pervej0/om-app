"use client";

import { SessionProvider } from "next-auth/react";
import { AntdRegistry } from "./AntdRegistry";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <AntdRegistry>{children}</AntdRegistry>
    </SessionProvider>
  );
}
