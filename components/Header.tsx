"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    // close mobile menu when route/path changes (covers footer clicks too)
    if (isMenuOpen) setIsMenuOpen(false);
  }, [pathname]);

  return (
    <header className="sticky top-0 z-50 border-b border-gray-200 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <div className="flex items-center">
            <Link href="/" onClick={() => setIsMenuOpen(false)} className="flex items-center gap-1 cursor-pointer" aria-label="AELYS DECO - Réaliser vos rêves" title="AELYS DECO - Réaliser vos rêves">
              <img src="/logo.png" alt="AELYS DECO" className="h-16 w-16 object-contain" />
              <div className="flex flex-col">
                <span className="font-semibold text-xl leading-none">
                  AELYS <span style={{ color: '#bc8144' }}>DECO</span>
                </span>
                <span className="text-xs text-gray-600 italic">Réaliser vos rêves</span>
              </div>
            </Link>
          </div>

          {/* Navigation Desktop */}
          <nav className="hidden md:flex items-center space-x-8">
            <Link
              href="/services"
              className="text-sm text-gray-600 hover:text-black transition-colors"
            >
              Services
            </Link>
            <Link
              href="/realisations"
              className="text-sm text-gray-600 hover:text-black transition-colors"
            >
              Réalisations
            </Link>
            <Link
              href="/a-propos"
              className="text-sm text-gray-600 hover:text-black transition-colors"
            >
              À propos
            </Link>
          </nav>

          {/* CTA Button */}
          <div className="hidden md:flex items-center">
            <Link
              href="/contact"
              className="px-4 py-2 text-white text-sm rounded-md transition-colors"
              style={{ backgroundColor: '#bc8144' }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#a57039'}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#bc8144'}
            >
              Contacts
            </Link>
          </div>

          {/* Mobile menu button */}
          <button
            className="md:hidden p-2"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            <svg
              className="w-6 h-6"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              {isMenuOpen ? (
                <path d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>

        {/* Mobile menu */}
        {isMenuOpen && (
          <div className="md:hidden py-4 border-t border-gray-200">
            <nav className="flex flex-col space-y-4">
              <Link
                href="/services"
                onClick={() => setIsMenuOpen(false)}
                className="text-sm text-gray-600 hover:text-black transition-colors"
              >
                Services
              </Link>
              <Link
                href="/realisations"
                onClick={() => setIsMenuOpen(false)}
                className="text-sm text-gray-600 hover:text-black transition-colors"
              >
                Réalisations
              </Link>
              <Link
                href="/a-propos"
                onClick={() => setIsMenuOpen(false)}
                className="text-sm text-gray-600 hover:text-black transition-colors"
              >
                À propos
              </Link>
              <div className="pt-4">
                <Link
                  href="/contact"
                  onClick={() => setIsMenuOpen(false)}
                  className="block w-full px-4 py-2 text-white text-sm text-center rounded-md transition-colors"
                  style={{ backgroundColor: '#bc8144' }}
                >
                  Contacts
                </Link>
              </div>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}
