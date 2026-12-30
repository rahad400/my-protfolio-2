import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Navbar from "@/components/shared/Navbar";
import Footer from "@/components/shared/Footer";
import AnimatedBackground from "@/components/shared/AnimatedBackground";
import ScrollToTop from "@/components/shared/ScrollToTop";
import PageViewTracker from "@/components/shared/PageViewTracker";
import AskChat from "@/components/shared/AskChat";
import { contactInfo } from "@/data/contact";
import {
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_TITLE,
  SITE_URL,
} from "@/data/seo";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_TITLE,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  authors: [{ name: "Rahad", url: SITE_URL }],
  creator: "Rahad",
  keywords: [
    "Rahad",
    "Rahad developer",
    "Rahad web developer",
    "Rahad full stack developer",
    "Rahad React developer",
    "Rahad Next.js developer",
    "Rahad TypeScript developer",
    "Rahad Bangladesh",
    "full-stack developer Bangladesh",
    "React developer Bangladesh",
    "Next.js developer",
    "TypeScript",
    "Node.js",
    "Express.js",
    "MongoDB",
    "Equipora",
    "BANQUORA",
  ],
  alternates: {
    canonical: "/",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    url: SITE_URL,
    siteName: SITE_NAME,
    type: "website",
    locale: "en_US",
    images: [
      {
        url: "/image/rahad.png",
        width: 1374,
        height: 1145,
        alt: "Rahad — Full-Stack Developer",
      },
    ],
  },
  verification: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
    ? { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION }
    : undefined,
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: ["/image/rahad.png"],
  },
};

// Structured data: tells Google this site is a person (Rahad),
// what he does, and which GitHub / LinkedIn profiles are his.
const personJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": `${SITE_URL}/#rahad`,
      name: "Rahad",
      alternateName: ["Rahad Developer", "Rahad Full Stack Developer"],
      url: SITE_URL,
      image: `${SITE_URL}/image/rahad.png`,
      jobTitle: "Full-Stack Developer",
      description: SITE_DESCRIPTION,
      address: {
        "@type": "PostalAddress",
        addressCountry: "BD",
      },
      sameAs: [contactInfo.github, contactInfo.linkedin],
      knowsAbout: [
        "React",
        "Next.js",
        "TypeScript",
        "JavaScript",
        "Node.js",
        "Express.js",
        "MongoDB",
        "Tailwind CSS",
        "Better Auth",
      ],
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: SITE_NAME,
      description: SITE_DESCRIPTION,
      inLanguage: "en",
      author: { "@id": `${SITE_URL}/#rahad` },
    },
    {
      "@type": "ProfilePage",
      "@id": `${SITE_URL}/#profile`,
      url: SITE_URL,
      name: SITE_TITLE,
      mainEntity: { "@id": `${SITE_URL}/#rahad` },
    },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-screen flex-col bg-background font-sans text-foreground">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
        />
        <ScrollToTop />
        <AnimatedBackground />
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
        <PageViewTracker />
        <AskChat />
      </body>
    </html>
  );
}
