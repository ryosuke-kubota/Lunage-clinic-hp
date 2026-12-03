"use client";

import { usePathname } from "next/navigation";

interface ClientBodyProps {
  children: React.ReactNode;
}

export default function ClientBody({ children }: ClientBodyProps) {
  const pathname = usePathname();
  const isGift = pathname?.startsWith("/gift");
  return (
    <body suppressHydrationWarning className={`antialiased font-shippori ${isGift ? "" : "pb-[68px] md:pb-0"}`}>
      {children}
    </body>
  );
}
