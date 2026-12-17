import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Peta Persebaran Bedah Rumah BAZNAS (BAZIS) DKI Jakarta",
  description: "Aplikasi Sistem Informasi Geospasial Bedah Rumah DKI Jakarta",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={inter.variable}>
      <body className="antialiased font-sans text-sm">
        {children}
      </body>
    </html>
  );
}
