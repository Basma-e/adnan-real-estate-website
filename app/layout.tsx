import type { Metadata } from "next";
import { Outfit } from "next/font/google";
import "./globals.css";
import { getMetadataBase, site } from "@/lib/site";

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: getMetadataBase(),
  title: {
    default: "Adnan | Sable Realty",
    template: "%s | Adnan · Sable Realty",
  },
  description: site.description,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${outfit.variable} h-full`}>
      <body className="flex min-h-full flex-col bg-white font-sans text-ink antialiased">
        {children}
      </body>
    </html>
  );
}
