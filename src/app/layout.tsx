import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Suspense } from "react";
import "./globals.css";
import { Toaster } from "react-hot-toast";
import ConditionalNavbar from "@/components/ConditionalNavbar"

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "FixMate - Trusted Device Repair Services",
  description: "FixMate is your go-to platform for reliable device repair services. Connect with verified technicians for smartphones, laptops, and home appliances. Fast, hassle-free, and secure repairs.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      /* The inline script below may remove "dark" before hydration
         (saved light theme), so React must not flag the class difference. */
      suppressHydrationWarning
      className={`dark ${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        {/* Restore the saved theme before the first paint (dark is default) */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              'try{if(localStorage.getItem("theme")==="light"){document.documentElement.classList.remove("dark")}}catch(e){}',
          }}
        />
        {/* ConditionalNavbar reads usePathname — on dynamic routes that URL
            data only exists at runtime, so it streams in behind this boundary */}
        <Suspense fallback={null}>
          <ConditionalNavbar />
        </Suspense>
        {children}
        <Toaster
          toastOptions={{
            style: {
              background: "#0B1020",
              color: "#fff",
              border: "1px solid rgba(255,255,255,0.12)",
            },
            success: { iconTheme: { primary: "#FFB020", secondary: "#05070D" } },
            error: { iconTheme: { primary: "#EF4444", secondary: "#05070D" } },
          }}
        />
       
      </body>
    </html>
  );
}
