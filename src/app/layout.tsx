import type { Metadata } from "next";
import { Barlow } from "next/font/google";
import Script from "next/script";

import { StoreProvider } from "@/components/providers/store-provider";
import { ToastProvider } from "@/components/providers/toast-provider";
import { fetchSiteBranding } from "@/lib/fetch-site-branding";

import "./globals.css";

const barlow = Barlow({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-barlow",
  display: "swap"
});

export const metadata: Metadata = {
  title: "Autodhun Admin",
  description: "Manage Autodhun marketing site content"
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const initialSiteBranding = await fetchSiteBranding();

  return (
    <html lang="en" className={barlow.variable} suppressHydrationWarning>
      <body className="antialiased" suppressHydrationWarning>
        <Script id="admin-theme-init" strategy="beforeInteractive">
          {`try{var t=localStorage.getItem("admin-theme");if(t==="light"||t==="dark")document.documentElement.setAttribute("data-theme",t)}catch(e){}`}
        </Script>
        <StoreProvider initialSiteBranding={initialSiteBranding ?? undefined}>
          <ToastProvider>{children}</ToastProvider>
        </StoreProvider>
      </body>
    </html>
  );
}
