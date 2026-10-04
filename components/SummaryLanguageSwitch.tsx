import React from 'react';
import { Link } from 'react-router-dom';
import type { Book } from '../types';
import type { ReadingSurface } from './readingRouteModel';
import { getSummaryPath } from '../utils/bookLocales';
import { arabicBookSummaries, type SummaryLanguage } from '../translations/arabicBookSummaries';
import { trackEvent } from '../utils/analytics';

const SummaryLanguageSwitch: React.FC<{ book: Book; language: SummaryLanguage; surface?: ReadingSurface }> = ({
  book,
  language,
  surface = 'public',
}) => {
  const arabicSummary = arabicBookSummaries[book.id];
  if (!arabicSummary) return null;

  const getLanguageHref = (locale: SummaryLanguage) => {
    if (surface === 'public') return getSummaryPath(book, locale);
    return locale === 'ar'
      ? `/dashboard/ar/summary/${arabicSummary.slug}`
      : `/dashboard/summary/${book.arabicSlug || book.id}`;
  };

  return (
    <nav aria-label={language === 'ar' ? 'لغة الملخص' : 'Summary language'} className="summary-language-switch flex flex-wrap items-center gap-2" dir="ltr">
      {(['ar', 'en'] as const).map(locale => (
        <Link key={locale} to={`${getLanguageHref(locale)}#quick-brief`} lang={locale} hrefLang={locale}
          onClick={() => {
            if (locale !== language) trackEvent('language_change', {
              content_id: book.id, content_language: locale, surface,
            });
          }}
          aria-current={locale === language ? 'page' : undefined}
          className={`inline-flex min-h-11 items-center rounded-xl border px-4 py-2 text-sm font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C49552] ${locale === language ? 'border-[#304529] bg-[#304529] text-white' : 'border-[#304529]/15 bg-white text-[#304529] hover:bg-[#E9EFE6]'}`}>
          {locale === 'ar' ? 'العربية' : 'English'}
        </Link>
      ))}
    </nav>
  );
};

export default SummaryLanguageSwitch;
