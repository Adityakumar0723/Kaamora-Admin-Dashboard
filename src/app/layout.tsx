import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Kaamora Control Center",
  description: "Internal admin dashboard that regulates the KAAMORA platform.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="antialiased min-h-screen">{children}</body>
    </html>
  );
}
