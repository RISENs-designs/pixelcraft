import type { Metadata } from "next";
import "@fontsource-variable/space-grotesk";
import "@fontsource-variable/inter";
import "./globals.css";
import Assistant from "@/components/Assistant";
import { SITE } from "@/lib/site";

const description = "Pixel Craft is a creative design, digital media and technology studio: video, design, momentos, web, cybersecurity and AI.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: "Pixel Craft | Creative & Technology Studio",
  description,
  openGraph: { title: "Pixel Craft", description, type: "website", siteName: "Pixel Craft" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}<Assistant /></body></html>;
}
