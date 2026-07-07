import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "HTML Viewer",
  description: "Upload and preview interactive HTML files in the browser.",
  icons: {
    icon: "/icon.svg"
  }
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi">
      <body>{children}</body>
    </html>
  );
}
