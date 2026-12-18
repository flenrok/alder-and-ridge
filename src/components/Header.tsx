import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';

interface HeaderProps {
  onOpenDesigner: () => void;
}

const NAV_ITEMS = [
  { label: 'Loft Types', href: '#loft-types' },
  { label: '3D Studio', href: '#loft-studio' },
  { label: 'Build Timeline', href: '#build-timeline' },
  { label: 'Projects', href: '#projects' },
  { label: 'Reviews', href: '#reviews' },
];

export const Header: React.FC<HeaderProps> = ({ onOpenDesigner }) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[#E2E6EE] bg-[#F6F7F9]/95">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-6">
        <a
          href="#top"
          className="font-display text-lg font-bold tracking-tight text-[#0F172A] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1D4ED8]"
        >
          Alder &amp; Ridge
        </a>

        <nav className="hidden md:flex items-center gap-7" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-[#475569] hover:text-[#0F172A] transition-colors whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-[#1D4ED8]"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenDesigner}
            className="hidden sm:inline-flex items-center justify-center rounded-lg bg-[#1D4ED8] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1E40AF] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
          >
            Design Your Loft
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex md:hidden h-10 w-10 items-center justify-center rounded-lg border border-[#E2E6EE] bg-white text-[#0F172A]"
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-[#E2E6EE] bg-white px-6 py-4">
          <nav className="flex flex-col gap-2" aria-label="Mobile navigation">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="py-2.5 text-base font-medium text-[#0F172A] border-b border-[#F1F5F9]"
              >
                {item.label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenDesigner();
              }}
              className="mt-2 w-full rounded-lg bg-[#1D4ED8] px-4 py-3 text-sm font-semibold text-white"
            >
              Design Your Loft
            </button>
          </nav>
        </div>
      )}
    </header>
  );
};
