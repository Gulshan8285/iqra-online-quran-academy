import "./globals.css";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import SideFloatStack from "@/components/SideFloatStack";
import { ACADEMY } from "@/data/academyData";
import { getLiveCmsData } from "@/lib/cmsStore";
import { getStudentSession } from "@/lib/studentAuth";
import { getStudentsDb } from "@/lib/studentStore";

export const dynamic = "force-dynamic";

export const metadata = {
  metadataBase: new URL(ACADEMY.siteUrl),
  title: {
    default: `${ACADEMY.name} | ${ACADEMY.academyName}`,
    template: `%s | ${ACADEMY.academyName}`
  },
  description:
    "Learn Quran Online with Tajweed from Anywhere in the World at Jamia Islamia Arabia Tajweed-ul-Quran (Iqra Online Quran Academy) led by Maulana Muhammad Usman Qasmi. 1-on-1 classes for kids, men & women (Female Aalimahs available). Book Free 3-Day Trial! Call/WhatsApp +91 9917635757.",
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

export default async function RootLayout({ children }) {
  const [cms, studentSession] = await Promise.all([getLiveCmsData(), getStudentSession()]);
  let hasValidStudent = false;
  if (studentSession?.id) {
    const students = await getStudentsDb();
    hasValidStudent = students.some((s) => s.id === studentSession.id);
  }

  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&family=Inter:wght@400;500;600;700;800&family=Playfair+Display:wght@600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <SiteHeader academy={cms.academy} isLoggedIn={hasValidStudent} />
        {children}
        <SiteFooter academy={cms.academy} courses={cms.courses} />
        <SideFloatStack academy={cms.academy} />
      </body>
    </html>
  );
}
