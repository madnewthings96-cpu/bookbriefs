import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { Home, BookOpen, Calculator, Newspaper, FileText, type LucideIcon } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useReaderMode } from '../contexts/ReaderModeContext';

export const getMobileBottomNavAppearance = (isReaderMode: boolean) =>
  isReaderMode
    ? ({ surface: 'reader', showSparkles: false } as const)
    : ({ surface: 'forest', showSparkles: true } as const);

interface MobileNavItem {
  to: string;
  label: string;
  icon: LucideIcon;
}

const MobileBottomNav: React.FC = () => {
  const { t } = useLanguage();
  const { pathname } = useLocation();
  const isArabicLibrary = pathname.startsWith('/ar/summary/') || pathname.startsWith('/ar/book-summaries') || pathname.startsWith('/ar/categories/');
  const { isReaderMode } = useReaderMode();
  const appearance = getMobileBottomNavAppearance(isReaderMode);

  const navItems: MobileNavItem[] = [
    { to: '/', label: t('home') || 'Home', icon: Home },
    { to: '/summaries', label: isArabicLibrary ? 'الملخصات' : t('summaries') || 'Summaries', icon: BookOpen },
    { to: '/blog', label: t('blog') || 'Blog', icon: FileText },
    { to: '/calculators', label: t('calculators') || 'Calculators', icon: Calculator },
    { to: '/news', label: t('news') || 'News', icon: Newspaper },
  ];

  const baseBackground = appearance.surface === 'reader'
    ? 'bg-[#FAF8F3]/95 text-[#123D2F] ring-1 ring-[#123D2F]/10 shadow-xl shadow-[#061610]/8'
    : 'mobile-bottom-nav--forest bg-[#123D2F] [background:linear-gradient(135deg,#123D2F_0%,#061610_100%)] text-[#FAF8F3] ring-1 ring-[#FAF8F3]/12 shadow-[0_14px_34px_-10px_rgba(6,22,16,0.58)]';
  const inactiveStyles = appearance.surface === 'reader'
    ? 'text-[#123D2F]/55 hover:text-[#123D2F]'
    : 'text-[#FAF8F3]/75 hover:text-[#FAF8F3]';
  const activeStyles = appearance.surface === 'reader'
    ? 'bg-[#123D2F] text-[#FAF8F3] ring-1 ring-[#C49552]/40 shadow-inner shadow-[#061610]/30'
    : 'bg-[#FAF8F3] text-[#123D2F] ring-1 ring-[#C49552]/50 shadow-[0_1px_2px_rgba(6,22,16,0.20),0_5px_14px_rgba(6,22,16,0.18)]';

  return (
    <div className="md:hidden fixed bottom-4 left-0 right-0 px-4 z-50 pointer-events-none">
      <div className="flex w-full max-w-2xl mx-auto items-end gap-3 pointer-events-auto">
        <nav
          className={`relative isolate flex min-h-14 flex-1 items-center justify-between overflow-hidden rounded-[28px] px-2 py-1 backdrop-blur-xl ${baseBackground}`}
          aria-label="Primary"
        >
          {appearance.showSparkles && <span className="mobile-bottom-nav-sparkles" aria-hidden="true" />}
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `relative z-10 flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-[22px] px-2.5 py-2 text-[11px] font-semibold uppercase tracking-wide outline-none transition-[width,max-width,opacity,transform,background-color,color,box-shadow] duration-200 ease-out active:scale-[0.96] focus-visible:ring-2 focus-visible:ring-[#C49552] focus-visible:ring-offset-2 focus-visible:ring-offset-[#123D2F] ${isActive ? activeStyles : inactiveStyles}`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      isActive
                        ? appearance.surface === 'reader'
                          ? 'text-[#C49552]'
                          : 'text-[#123D2F]'
                        : 'opacity-80'
                    }`}
                    strokeWidth={1.75}
                  />
                  <span
                    className={`overflow-hidden whitespace-nowrap transition-[max-width,opacity,transform] duration-200 ${isActive ? 'opacity-100 translate-x-0 max-w-[80px]' : 'opacity-0 -translate-x-1 max-w-0'
                      }`}
                  >
                    {label}
                  </span>
                  {isActive && (
                    <span
                      className="absolute bottom-1 left-1/2 h-1 w-4 -translate-x-1/2 rounded-full bg-[#C49552]"
                      aria-hidden="true"
                    />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>
      </div>
    </div>
  );
};

export default MobileBottomNav;
