import type { Metadata, Viewport } from "next";
import { Nunito } from "next/font/google";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ContentWrapper from "@/components/ContentWrapper";
import AgentationToolbar from "@/components/AgentationToolbar";
import PwaRegistrar from "@/components/PwaRegistrar";
import UserPresenceHeartbeat from "@/components/UserPresenceHeartbeat";
import PullToRefresh from "@/components/PullToRefresh";
import NotificationManager from "@/components/NotificationManager";
import ErrorMonitoringProvider from "@/components/ErrorMonitoringProvider";
import SupportTicketModal from "@/components/SupportTicketModal";
import { getMainSiteOrigin } from "@/lib/publicOrigins";
import "./globals.css";

const nunito = Nunito({
  subsets: ["latin", "cyrillic"],
  display: "swap",
  variable: "--font-nunito",
  fallback: ["system-ui", "-apple-system", "BlinkMacSystemFont", "Segoe UI", "Roboto", "sans-serif"],
  adjustFontFallback: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(getMainSiteOrigin()),
  title: "АйДаУмничка — Детский развивающий центр (Тольятти)",
  description: "Образовательная онлайн-платформа детского центра «АйДаУмничка» в г. Тольятти: P2P видеоуроки, интерактивная доска, чаты и прозрачный учет баланса занятий.",
  applicationName: "АйДаУмничка",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "АйДаУмничка",
  },
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
    shortcut: '/favicon.ico',
    apple: [
      { url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
    ],
  },
  openGraph: {
    title: "АйДаУмничка — Детский развивающий центр (Тольятти)",
    description: "Образовательная онлайн-платформа детского центра «АйДаУмничка» в г. Тольятти",
    images: ['/images/logo-official.jpg'],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#FFF7EE",
  interactiveWidget: "resizes-content",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ru" suppressHydrationWarning style={{ backgroundColor: '#FFF7EE' }}>
      <head>
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="icon" type="image/png" sizes="192x192" href="/icon-192.png" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <link rel="manifest" href="/manifest.json" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="АйДаУмничка" />
        <meta name="application-name" content="АйДаУмничка" />
        <meta name="mobile-web-app-capable" content="yes" />
        <noscript>
          <style>{`body{padding:24px;font-family:system-ui,sans-serif;max-width:420px;margin:0 auto}`}</style>
          <p>
            Для входа нужен JavaScript. Если страница не открывается в Telegram, нажмите «Safari» внизу или
            откройте сайт в обычном браузере.
          </p>
          <p>
            <a href="/login">Перейти к входу</a>
          </p>
        </noscript>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                var origError = console.error;
                console.error = function() {
                  var msg = arguments[0];
                  if (typeof msg === 'string' && (msg.indexOf('bis_skin_checked') !== -1 || msg.indexOf('hydrated but some attributes') !== -1)) {
                    return;
                  }
                  origError.apply(console, arguments);
                };

                var clean = function(node) {
                  if (node && node.nodeType === 1) {
                    if (node.hasAttribute('bis_skin_checked')) {
                      node.removeAttribute('bis_skin_checked');
                    }
                    for (var i = 0; i < node.children.length; i++) {
                      clean(node.children[i]);
                    }
                  }
                };

                var obs = new MutationObserver(function(mutations) {
                  for (var i = 0; i < mutations.length; i++) {
                    var m = mutations[i];
                    if (m.type === 'attributes' && m.attributeName === 'bis_skin_checked') {
                      m.target.removeAttribute('bis_skin_checked');
                    } else if (m.addedNodes) {
                      for (var j = 0; j < m.addedNodes.length; j++) {
                        clean(m.addedNodes[j]);
                      }
                    }
                  }
                });
                obs.observe(document, { attributes: true, childList: true, subtree: true, attributeFilter: ['bis_skin_checked'] });
              })();
            `,
          }}
        />
      </head>
      <body
        suppressHydrationWarning
        style={{ backgroundColor: '#FFF7EE' }}
        className={`${nunito.variable} font-sans min-h-screen bg-[#FFF7EE] text-[#161F38] flex flex-col antialiased selection:bg-[#FDEEDC] selection:text-[#161F38]`}
      >
        <ErrorMonitoringProvider>
          <Navbar />
          <ContentWrapper>{children}</ContentWrapper>
          <Footer />
          <AgentationToolbar />
          <PwaRegistrar />
          <NotificationManager />
          <UserPresenceHeartbeat />
          <PullToRefresh />
          <SupportTicketModal />
        </ErrorMonitoringProvider>
      </body>
    </html>
  );
}
