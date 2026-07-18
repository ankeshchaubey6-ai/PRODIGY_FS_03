import type { Metadata } from "next";
import Script from "next/script";
import { Inter, Sora } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";
import { Toaster } from "sonner";
import { ThemeProvider } from "@/components/layout/theme-provider";
import { AuthCartSync } from "@/components/layout/auth-cart-sync";
import { CartDrawer } from "@/features/cart/components/cart-drawer";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const sora = Sora({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "LocalMart — Your Local Store, Online",
    template: "%s | LocalMart",
  },
  description:
    "Shop groceries, electronics, fashion, and local specials online with fast delivery and great prices.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"),
  openGraph: {
    title: "LocalMart — Your Local Store, Online",
    description:
      "Shop groceries, electronics, fashion, and local specials online with fast delivery and great prices.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider>
      <html lang="en" suppressHydrationWarning>
        <body className={`${inter.variable} ${sora.variable} font-sans antialiased`}>
          <Script id="strip-fdprocessedid" strategy="beforeInteractive">
            {`document.querySelectorAll('[fdprocessedid]').forEach((element) => element.removeAttribute('fdprocessedid'));`}
          </Script>
          <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
            <AuthCartSync />
            {children}
            <CartDrawer />
            <Toaster richColors closeButton position="top-right" />
          </ThemeProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}
