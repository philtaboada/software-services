import type { Metadata } from "next";
import { Rubik } from "next/font/google";
import Script from "next/script";
import { JsonLd } from "@/components/json-ld";
import { StudioShell } from "@/components/studio-shell";
import { OG_IMAGE, SITE_URL } from "@/lib/site";
import "./globals.css";

const rubik = Rubik({
  variable: "--font-rubik",
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Wavys Technologies — Agentes de IA y software para empresas",
    template: "%s | Wavys Technologies",
  },
  description:
    "Agentes de IA para empresas. Automatizamos la atención por WhatsApp, la revisión de documentos y el seguimiento en tu CRM.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "Wavys Technologies — Agentes de IA y software para empresas",
    description:
      "Conectamos agentes de IA a WhatsApp, documentos y CRM para que tu equipo pueda responder y dar seguimiento a cada consulta.",
    type: "website",
    url: SITE_URL,
    siteName: "Wavys Technologies",
    images: [
      {
        url: OG_IMAGE,
        width: 1200,
        height: 630,
        alt: "Wavys Technologies — inteligencia artificial para empresas",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Wavys Technologies — Agentes de IA y software para empresas",
    description:
      "Software a medida, integración de sistemas y automatización con IA para empresas.",
    images: [OG_IMAGE],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className={`${rubik.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <JsonLd />
        <StudioShell>{children}</StudioShell>
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-8BVBK2Z5EB"
          strategy="afterInteractive"
        />
        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-8BVBK2Z5EB');
          `}
        </Script>
      </body>
    </html>
  );
}
