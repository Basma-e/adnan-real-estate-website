import type { Metadata } from "next";
import { Lato, Marcellus, Montserrat } from "next/font/google";
import "./globals.css";
import { getMetadataBase, site } from "@/lib/site";

const lato = Lato({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-lato",
  display: "swap",
});

const montserrat = Montserrat({
  subsets: ["latin"],
  // Variable font: every weight from light to extra-bold, one file.
  variable: "--font-montserrat",
  display: "swap",
});

const marcellus = Marcellus({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-marcellus",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: getMetadataBase(),
  title: {
    default: "Adnan Shaben, REALTOR® | Sable Realty",
    template: "%s | Adnan Shaben · Sable Realty",
  },
  description: site.description,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${lato.variable} ${montserrat.variable} ${marcellus.variable} h-full`}
    >
      <body className="flex min-h-full flex-col bg-ivory font-sans text-ink antialiased">
        {children}
      </body>
    </html>
  );
}
