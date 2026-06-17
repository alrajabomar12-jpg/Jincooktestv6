import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X } from "lucide-react";

const navLinks = [
  { label: "Home", href: "#home" },
  { label: "About", href: "#about" },
  { label: "Menu", href: "#menu" },
  { label: "Location", href: "#location" },
];

interface NavbarProps {
  onEmployeeLogin?: () => void;
  onBookTable?: () => void;
}

export default function Navbar({ onEmployeeLogin, onBookTable }: NavbarProps) {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const isHome = location.pathname === "/";

  const handleNavClick = (href: string) => {
    setOpen(false);
    if (!isHome) return;
    const el = document.querySelector(href);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <nav className="sticky top-0 z-50 bg-[#111111] border-b border-white/10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-24 sm:h-28 items-center justify-between">
          <Link
            to="/"
            className="flex items-center"
          >
            <img
              src="/image-removebg-preview-(1).png"
              alt="Jin Cook - Authentic Korean Soul Food Logo"
              className="h-14 sm:h-16 md:h-20 w-auto object-contain jc-logo-enter transition-all duration-300"
            />
          </Link>

          <div className="hidden md:flex items-center gap-8">
            {navLinks.map((link) =>
              isHome ? (
                <a
                  key={link.label}
                  href={link.href}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavClick(link.href);
                  }}
                  className="text-sm font-medium text-gray-300 hover:text-white transition-colors"
                >
                  {link.label}
                </a>
              ) : (
                <Link
                  key={link.label}
                  to={`/${link.href}`}
                  className="text-sm font-medium text-gray-300 hover:text-white transition-colors"
                >
                  {link.label}
                </Link>
              )
            )}
            <button
              onClick={onBookTable}
              className="text-sm font-medium text-gray-300 hover:text-white transition-colors border border-white/20 hover:border-white/40 rounded-md px-4 py-2"
            >
              Book a Table
            </button>
            <button
              onClick={onEmployeeLogin}
              className="text-sm font-medium text-gray-300 hover:text-white transition-colors border border-white/20 hover:border-white/40 rounded-md px-4 py-2"
            >
              Employee Login
            </button>
          </div>

          <button
            className="md:hidden text-white"
            onClick={() => setOpen(!open)}
          >
            {open ? <X className="size-6" /> : <Menu className="size-6" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="md:hidden bg-[#1a1a1a] border-t border-white/10 px-4 pb-4 pt-2 space-y-3">
          <div className="flex justify-center py-2 mb-1">
            <img
              src="/image-removebg-preview-(1).png"
              alt="Jin Cook - Authentic Korean Soul Food Logo"
              className="h-20 w-auto object-contain jc-logo-enter"
            />
          </div>
          {navLinks.map((link) =>
            isHome ? (
              <a
                key={link.label}
                href={link.href}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick(link.href);
                }}
                className="block text-sm font-medium text-gray-300 hover:text-white transition-colors py-1"
              >
                {link.label}
              </a>
            ) : (
              <Link
                key={link.label}
                to={`/${link.href}`}
                onClick={() => setOpen(false)}
                className="block text-sm font-medium text-gray-300 hover:text-white transition-colors py-1"
              >
                {link.label}
              </Link>
            )
          )}
          <button
            onClick={() => {
              setOpen(false);
              onBookTable?.();
            }}
            className="block w-full text-center text-sm font-medium text-gray-300 hover:text-white transition-colors border border-white/20 hover:border-white/40 rounded-md px-4 py-2 mt-2"
          >
            Book a Table
          </button>
          <button
            onClick={() => {
              setOpen(false);
              onEmployeeLogin?.();
            }}
            className="block w-full text-center text-sm font-medium text-gray-300 hover:text-white transition-colors border border-white/20 hover:border-white/40 rounded-md px-4 py-2 mt-2"
          >
            Employee Login
          </button>
        </div>
      )}
    </nav>
  );
}
