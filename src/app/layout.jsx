import "./globals.css";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import SideFloatStack from "@/components/SideFloatStack";
import { ACADEMY } from "@/data/academyData";

export const metadata = {
  metadataBase: new URL(ACADEMY.siteUrl),
  title: {
    default: `${ACADEMY.name} | ${ACADEMY.academyName}`,
    template: `%s | ${ACADEMY.academyName}`
  },
  description:
    "Learn Quran Online with Tajweed from Anywhere in the World at Jamia Islamia Arabia Tajweed-ul-Quran (Iqra Online Quran Academy) led by Maulana Muhammad Usman Qasmi. 1-on-1 classes for kids, men & women (Female Aalimahs available). Book Free 3-Day Trial! Call/WhatsApp +91 9917635757.",
  keywords: [
    "Jamia Islamia Arabia Tajweed-ul-Quran",
    "Jamia Islamia Tajweed-ul-Quran",
    "Iqra Online Quran Academy",
    "Maulana Muhammad Usman Qasmi",
    "Learn Quran Online with Tajweed",
    "Online Quran Classes India",
    "Female Quran Teacher Aalimah",
    "Noorani Qaida Online",
    "Hifz-ul-Quran Online"
  ],
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1
    }
  },
  openGraph: {
    type: "website",
    siteName: ACADEMY.name,
    url: ACADEMY.siteUrl,
    title: `${ACADEMY.name} | ${ACADEMY.academyName}`,
    description:
      "1-on-1 Live Online Quran & Tajweed Classes on Zoom / Google Meet for Kids, Men & Women. Monthly Fee from ₹1,499/-. Free 3-Day Trial!",
    images: ["/assets/logo.jpg"]
  },
  icons: {
    icon: "/assets/logo.jpg"
  }
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&family=Plus+Jakarta+Sans:wght@400;600;700;800;900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <SiteHeader />
        {children}
        <SiteFooter />
        <SideFloatStack />
      </body>
    </html>
  );
}
