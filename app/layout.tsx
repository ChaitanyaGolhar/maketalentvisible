import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Career Identity Engine | Making Talent Visible",
  description:
    "Discover your Career Archetype and understand exactly where you stand in your career journey. A 4-minute assessment that generates your personalized Career Snapshot.",
  keywords: [
    "career assessment",
    "engineering students",
    "career visibility",
    "internship",
    "career identity",
    "career snapshot",
  ],
  openGraph: {
    title: "Career Identity Engine | Making Talent Visible",
    description:
      "Discover your Career Archetype in 4 minutes. Personalized insights, zero signup required.",
    type: "website",
    images: [{ url: "/og-image.png", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Career Identity Engine",
    description: "Discover your Career Archetype in 4 minutes.",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;900&family=JetBrains+Mono:wght@400;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
