import type { Metadata, Viewport } from "next";
import "./globals.css";
import { ThemeProvider } from "@/lib/theme-context";
import ErrorBoundary from "@/components/ErrorBoundary";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'https://swarmayi.vercel.app'),
  title: "Swarmayi Music Academy | Learn. Practice. Perform.",
  description:
    "Swarmayi Music Academy — Premier Indian Classical Music education platform. Learn vocal, instrumental, and theory from master gurus.",
  keywords: [
    "Indian Classical Music",
    "Music Academy",
    "Swarmayi",
    "Raga",
    "Vocal Training",
    "Sitar",
    "Tabla",
    "Online Music Lessons",
  ],
  authors: [{ name: "Swarmayi Music Academy" }],
  creator: "Swarmayi Music Academy",
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "https://swarmayi.com",
    siteName: "Swarmayi Music Academy",
    title: "Swarmayi Music Academy | Learn. Practice. Perform.",
    description:
      "Premier Indian Classical Music education. Learn from master musicians.",
    images: [
      {
        url: "/swarmayi-logo.png",
        width: 512,
        height: 512,
        alt: "Swarmayi Music Academy",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Swarmayi Music Academy",
    description:
      "Premier Indian Classical Music education. Learn from master musicians.",
    images: ["/swarmayi-logo.png"],
  },
  manifest: "/manifest.json",
  icons: {
    icon: [
      { url: "/icons/icon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/icons/icon-16x16.png", sizes: "16x16", type: "image/png" },
    ],
    apple: [
      { url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fbf9f6" },
    { media: "(prefers-color-scheme: dark)", color: "#0e090f" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <ThemeProvider>
          <ErrorBoundary>{children}</ErrorBoundary>
        </ThemeProvider>
      </body>
    </html>
  );
}
