import type { Metadata } from "next";
import "./globals.css";
import { AppShell } from "@/components/AppShell";
import { PlatformProvider } from "@/components/PlatformProvider";

export const metadata: Metadata = {
  title: "NCST Enterprise Incubation & Operations Platform",
  description:
    "Northern Cape SMME Trust Incubation, Growth Wheel, ROBODT, Walk-In Kiosk & Field Operations Platform by Boraine Tech (Pty) Ltd",
  manifest: "/manifest.json",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <PlatformProvider>
          <AppShell>{children}</AppShell>
        </PlatformProvider>
      </body>
    </html>
  );
}
