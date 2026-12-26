import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Personal · New Tab",
  description: "Personal glassmorphism new tab with tools and settings",
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/favicon.png", type: "image/png" },
    ],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
