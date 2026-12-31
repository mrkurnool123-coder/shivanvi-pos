import { useState, useEffect } from 'react';
import { Menu, X } from 'lucide-react';

interface NavbarProps {
  onBookDemo: () => void;
  onOpenPortal: () => void;
}

const NAV_LINKS = [
  { label: 'Products', href: '#products' },
  { label: 'Outlets', href: '#outlets' },
  { label: 'Pricing', href: '#pricing' },
  { label: 'Company', href: '#company' },
];

export function Navbar({ onBookDemo, onOpenPortal }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-40 w-full transition-colors duration-200 ${
        scrolled
          ? 'bg-white/95 backdrop-blur-md border-b border-blue-100'
          : 'bg-white/90 backdrop-blur-sm border-b border-slate-100'
      }`}
    >
      <div className="max-w-[1240px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
        <a
          href="#top"
          className="font-display text-[17px] font-extrabold tracking-[-0.025em] text-navy-900 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt-600 rounded"
        >
          Shivanvi POS
        </a>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="hover:text-cobalt-700 transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent hover:border-cobalt-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt-600 rounded-sm"
            >
              {link.label}
            </a>
          ))}
          <button
            type="button"
            onClick={onOpenPortal}
            className="text-cobalt-700 hover:text-navy-900 font-semibold transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent hover:border-cobalt-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt-600 rounded-sm"
          >
            Employee Portal
          </button>
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onBookDemo}
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-sm font-semibold text-white bg-gradient-to-r from-cobalt-700 to-cobalt-600 hover:from-cobalt-800 hover:to-cobalt-700 rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-cobalt-600"
          >
            Book a Free Demo
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 text-slate-700 hover:text-navy-900 rounded-md border border-slate-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt-600"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-5 py-4 space-y-3">
          <nav aria-label="Mobile navigation" className="flex flex-col space-y-1">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="py-2.5 text-sm font-medium text-slate-700 hover:text-cobalt-700 border-b border-slate-100"
              >
                {link.label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenPortal();
              }}
              className="text-left py-2.5 text-sm font-semibold text-cobalt-700 hover:text-navy-900"
            >
              Employee Portal
            </button>
          </nav>
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onBookDemo();
            }}
            className="w-full py-3 px-4 text-sm font-semibold text-white bg-gradient-to-r from-cobalt-700 to-cobalt-600 hover:from-cobalt-800 hover:to-cobalt-700 rounded-md transition-colors"
          >
            Book a Free Demo
          </button>
        </div>
      )}
    </header>
  );
}
