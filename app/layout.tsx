import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Inter } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";
import { AuthProvider } from "@/components/AuthProvider";
import NavBar from "@/components/NavBar";
import TopProgressBar from "@/components/TopProgressBar";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-cormorant",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F7F4EE" },
    { media: "(prefers-color-scheme: dark)", color: "#0B0B0C" },
  ],
};

export const metadata: Metadata = {
  title: "AURELIA — Find your people. Find your place.",
  description:
    "Find your people. Find your place. Shared living matched by daily rhythm, from search to rent split.",
  openGraph: {
    title: "AURELIA — Find your people. Find your place.",
    description:
      "Find your people. Find your place. Shared living matched by daily rhythm, from search to rent split.",
    type: "website",
  },
  icons: {
    icon: "/icon.svg",
    shortcut: "/icon.svg",
    apple: "/icon.svg",
  },
  twitter: {
    card: "summary_large_image",
    title: "AURELIA — Find your people. Find your place.",
    description:
      "Find your people. Find your place. Shared living matched by daily rhythm, from search to rent split.",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${cormorant.variable} ${inter.variable}`}
    >
      <body suppressHydrationWarning className="min-h-screen flex flex-col">
        <ThemeProvider>
          <AuthProvider>
            <TopProgressBar />
            <NavBar />
            <main className="relative z-10 flex-1 pb-[calc(56px+env(safe-area-inset-bottom)+16px)] md:pb-0">
              {children}
            </main>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
