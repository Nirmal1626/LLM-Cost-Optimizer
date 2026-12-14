import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "TokenTrace — LLM Cost Optimizer",
  description: "Find lower-cost models, caching, batch, routing, and committed capacity savings.",
};

export default function RootLayout({children}:{children:React.ReactNode}) {
  return <html lang="en"><body>{children}</body></html>;
}
