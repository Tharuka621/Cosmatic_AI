import type { Metadata } from "next";
import { inter, poppins, quicksand } from "@/lib/fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: "Cosmetic AI Center — Skin & Hair Analysis",
  description:
    "AI-assisted cosmetic observations and treatment recommendations for skin and hair care.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${inter.variable} ${poppins.variable} ${quicksand.variable} font-sans antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
