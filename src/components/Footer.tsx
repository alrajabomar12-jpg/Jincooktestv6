import { Clock, MapPin, Phone } from "lucide-react";
import { useScrollReveal } from "@/hooks/use-scroll-reveal";

export default function Footer() {
  const sectionRef = useScrollReveal(0.1);

  return (
    <footer
      id="location"
      ref={sectionRef}
      className="jc-reveal bg-[#0a0a0a] pt-24 pb-12"
    >
      <div className="mx-auto max-w-7xl px-6 sm:px-8 lg:px-12">
        <div className="grid lg:grid-cols-3 gap-16">
          <div>
            <div className="mb-5">
              <img
                src="/image-removebg-preview-(1).png"
                alt="Jin Cook - Authentic Korean Soul Food Logo"
                className="h-16 sm:h-20 w-auto object-contain jc-logo-enter"
              />
            </div>
            <p className="text-gray-400 text-sm leading-relaxed max-w-xs">
              Late night cravings? We're open late to serve you authentic Korean
              soul food.
            </p>
          </div>

          <div>
            <div className="flex items-start gap-4">
              <Clock className="size-5 text-[#D32F2F] shrink-0 mt-0.5" />
              <div>
                <h4 className="text-white font-semibold text-sm tracking-wide">
                  OPEN UNTIL
                </h4>
                <p className="text-gray-400 text-sm mt-1.5 leading-relaxed">
                  11:00 PM Thu
                  <br />
                  12:00 AM Fri & Sat
                </p>
              </div>
            </div>
          </div>

          <div>
            <div className="flex items-start gap-4">
              <MapPin className="size-5 text-[#D32F2F] shrink-0 mt-0.5" />
              <div>
                <h4 className="text-white font-semibold text-sm tracking-wide">
                  VISIT US
                </h4>
                <p className="text-gray-400 text-sm mt-1.5 leading-relaxed">
                  21480 Yorba Linda Blvd D,
                  <br />
                  Yorba Linda, CA 92887
                  <br />
                  <span className="text-gray-500 text-xs">
                    (Yorba Canyon Center)
                  </span>
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-20 pt-8 border-t border-white/[0.06] flex flex-col sm:flex-row items-center justify-between gap-4">
          <img
            src="/image-removebg-preview-(1).png"
            alt="Jin Cook - Authentic Korean Soul Food Logo"
            className="h-12 w-auto object-contain jc-logo-enter"
          />
          <div className="flex items-center gap-5">
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-gray-500 hover:text-white transition-colors"
            >
              <svg
                className="size-5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                viewBox="0 0 24 24"
              >
                <rect width="20" height="20" x="2" y="2" rx="5" />
                <circle cx="12" cy="12" r="4" />
                <circle cx="17.5" cy="6.5" r=".5" fill="currentColor" />
              </svg>
            </a>
            <a
              href="tel:+17144852029"
              className="text-gray-500 hover:text-white transition-colors"
            >
              <Phone className="size-5" />
            </a>
          </div>
          <p className="text-gray-600 text-xs">
            © 2026 Jincook. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}