import type { Metadata } from "next";
import "./globals.css";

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
    <html lang="id">
      <body className="antialiased font-sans">
        {children}
      </body>
    </html>
  );
}
