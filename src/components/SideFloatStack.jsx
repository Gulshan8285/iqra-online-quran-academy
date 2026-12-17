"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ACADEMY } from "@/data/academyData";

export default function SideFloatStack({ academy = ACADEMY }) {
  const pathname = usePathname();
  if (pathname.startsWith("/admin")) return null;

  return (
    <div className="side-float-stack">
      <a
        href={`tel:+${academy.whatsapp}`}
        className="side-orb call"
        title={`Call ${academy.phoneDisplay}`}
        aria-label={`Call ${academy.phoneDisplay}`}
      >
        <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
          <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
        </svg>
      </a>

      <a
        href={`https://wa.me/${academy.whatsapp}?text=${encodeURIComponent("Assalamu Alaikum, I want to join Online Quran Classes.")}`}
        target="_blank"
        rel="noopener noreferrer"
        className="side-orb wa"
        title={`WhatsApp ${academy.phoneDisplay}`}
        aria-label={`WhatsApp ${academy.phoneDisplay}`}
      >
        <svg width="27" height="27" viewBox="0 0 32 32" fill="currentColor" aria-hidden="true">
          <path d="M16.004 3.2c-7.068 0-12.8 5.73-12.8 12.8 0 2.257.59 4.46 1.71 6.404L3.09 28.8l6.564-1.722a12.74 12.74 0 0 0 6.35 1.698h.006c7.066 0 12.796-5.73 12.796-12.8 0-3.42-1.332-6.636-3.75-9.054A12.714 12.714 0 0 0 16.004 3.2zm0 23.418h-.005a10.6 10.6 0 0 1-5.405-1.48l-.388-.23-4.018 1.054 1.072-3.917-.253-.402a10.59 10.59 0 0 1-1.628-5.647c0-5.862 4.77-10.632 10.633-10.632 2.84 0 5.508 1.107 7.515 3.116a10.562 10.562 0 0 1 3.112 7.518c0 5.863-4.772 10.62-10.635 10.62zm5.832-7.956c-.32-.16-1.892-.934-2.185-1.04-.293-.107-.506-.16-.72.16-.213.32-.826 1.04-1.013 1.253-.186.214-.373.24-.693.08-.32-.16-1.35-.498-2.572-1.588-.95-.848-1.592-1.896-1.778-2.216-.187-.32-.02-.493.14-.652.144-.143.32-.373.48-.56.16-.186.213-.32.32-.533.106-.213.053-.4-.027-.56-.08-.16-.72-1.734-.986-2.374-.26-.624-.524-.54-.72-.55-.186-.008-.4-.01-.613-.01-.213 0-.56.08-.853.4-.293.32-1.12 1.094-1.12 2.667s1.146 3.094 1.306 3.307c.16.213 2.256 3.445 5.466 4.83.764.33 1.36.527 1.825.674.767.244 1.465.21 2.017.127.615-.092 1.892-.773 2.158-1.52.267-.746.267-1.386.187-1.52-.08-.133-.293-.213-.613-.373z" />
        </svg>
      </a>

      <Link href="/contact" className="side-trial-btn">
        ✨ Free Trial
      </Link>
    </div>
  );
}
