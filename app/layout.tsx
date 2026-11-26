import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "SoyaTrack", description: "Soybean purchase, stock, company supply and finance" };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (<html lang="en"><body>{children}</body></html>);
}
