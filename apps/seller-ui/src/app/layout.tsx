import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Poppins } from "next/font/google";
import "./globals.css";
import Providers from "../configs/providers";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["100", "200", "300", "400", "500", "600", "700", "800", "900"],
  variable: "--font-poppins",
});

export const metadata: Metadata = {
  title: "Gshop Seller",
  description: "Created by Giddytech",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${poppins.variable}`}>
      <body className="min-f-screen bg-slate-900 font-sans antialiased">
        <Providers>
          {/* <Header /> */}
          {children}
          {/* <Toaster richColors position="bottom-right" /> */}
        </Providers>
      </body>
    </html>
  );
}
