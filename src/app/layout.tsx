import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { ServiceWorkerRegistration } from "@/components/sun-tracker/service-worker-registration";
import { PWAInstall } from "@/components/sun-tracker/pwa-install";
import { ThemeProvider } from "@/components/theme-provider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL('https://suntrack.pro'),
  title: "SunTrack Pro — Трекер солнца для фотографов",
  description: "Мобильное приложение для фотографов с определением солнца в реальном времени, прогнозом погоды и планированием съёмок. Золотой час, синий час, компас солнца, трекер луны.",
  keywords: ["фотография", "солнце", "золотой час", "синий час", "погода", "съёмка", "компас", "трекер солнца", "фотограф", "луна", "вспышка", "калькулятор"],
  authors: [{ name: "SunTrack Pro" }],
  icons: {
    icon: [
      { url: "/icons/icon-48.png", sizes: "48x48", type: "image/png" },
      { url: "/icons/icon-72.png", sizes: "72x72", type: "image/png" },
      { url: "/icons/icon-96.png", sizes: "96x96", type: "image/png" },
      { url: "/icons/icon-128.png", sizes: "128x128", type: "image/png" },
      { url: "/icons/icon-144.png", sizes: "144x144", type: "image/png" },
      { url: "/icons/icon-152.png", sizes: "152x152", type: "image/png" },
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [
      { url: "/icons/icon-180.png", sizes: "180x180", type: "image/png" },
    ],
  },
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "SunTrack Pro",
  },
  formatDetection: {
    telephone: false,
  },
  openGraph: {
    title: "SunTrack Pro — Трекер солнца для фотографов",
    description: "Определение солнца в реальном времени для идеальных снимков. Золотой час, синий час, погода и планирование съёмок.",
    type: "website",
    images: ["/icons/icon-512.png"],
  },
  twitter: {
    card: "summary_large_image",
    title: "SunTrack Pro",
    description: "Трекер солнца для фотографов",
    images: ["/icons/icon-512.png"],
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f8fafc' },
    { media: '(prefers-color-scheme: dark)', color: '#0f172a' },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ru" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://api.open-meteo.com" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="application-name" content="SunTrack Pro" />
        <meta name="msapplication-TileColor" content="#0f172a" />
        <meta name="msapplication-TileImage" content="/icons/icon-144.png" />
        <meta name="msapplication-tap-highlight" content="no" />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem
          disableTransitionOnChange
        >
          {children}
          <Toaster />
          <ServiceWorkerRegistration />
          <PWAInstall />
        </ThemeProvider>
      </body>
    </html>
  );
}
