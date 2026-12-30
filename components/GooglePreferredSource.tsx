import React, { useEffect } from 'react';
import { trackEvent } from '../utils/analytics';
import { useLanguage } from '../contexts/LanguageContext';

interface GooglePreferredSourceProps {
  variant?: 'card' | 'sidebar' | 'inline';
  language?: 'ar' | 'en';
  className?: string;
  sourceContext?: string;
}

export const GooglePreferredSource: React.FC<GooglePreferredSourceProps> = ({
  variant = 'card',
  language: propLanguage,
  className = '',
  sourceContext = 'general',
}) => {
  const { language: contextLanguage } = useLanguage();
  const currentLanguage = propLanguage || contextLanguage || 'ar';
  const isArabic = currentLanguage === 'ar';

  useEffect(() => {
    // Ensure Google publisher script is loaded in SPA navigation
    if (typeof window !== 'undefined' && !document.querySelector('script[src*="news.google.com/swg/js/v1/publisher.js"]')) {
      const script = document.createElement('script');
      script.src = 'https://news.google.com/swg/js/v1/publisher.js';
      script.async = true;
      document.head.appendChild(script);
    }
  }, []);

  const handleActionClick = () => {
    trackEvent('preferred_source_click', {
      content_type: 'google_preferred_source',
      placement: variant,
      content_language: currentLanguage,
    });
  };

  const directGoogleUrl = 'https://www.google.com/preferences/source?q=ta7leel.pro';

  if (variant === 'sidebar') {
    return (
      <section
        dir={isArabic ? 'rtl' : 'ltr'}
        className={`relative overflow-hidden rounded-[22px] border border-[#304529]/12 bg-[#F4F6F0] p-5 text-[#10291F] shadow-[0_14px_34px_rgba(16,41,31,0.08)] ${className}`}
        aria-labelledby="preferred-source-sidebar-title"
      >
        <div aria-hidden="true" className="absolute -end-6 -top-6 h-24 w-24 rounded-full border border-[#304529]/10 bg-white/40" />
        <div className="relative flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white shadow-sm ring-1 ring-[#304529]/10">
            <GoogleColorIcon className="h-5 w-5" />
          </span>
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.16em] text-[#607064]">
              {isArabic ? 'تفضيل البحث' : 'Google Search'}
            </p>
            <h2 id="preferred-source-sidebar-title" className="mt-1 font-serif text-lg font-bold leading-snug">
              {isArabic ? 'أضف تحليل لمصادرك المفضلة' : 'Add Ta7leel to Preferred Sources'}
            </h2>
            <p className="mt-1.5 text-xs font-medium leading-5 text-[#5B6B60]">
              {isArabic
                ? 'شاهد ملخصاتنا أولاً في نتائج بحث Google و ملخصات الذكاء الاصطناعي.'
                : 'Prioritize our book summaries in Google Search and AI Overviews.'}
            </p>
          </div>
        </div>

        {/* Embedded official Google button container */}
        <div className="mt-3.5 flex justify-center" google-add-preferred-source-btn data-theme="light"></div>

        {/* Fallback & direct action button */}
        <a
          href={directGoogleUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={handleActionClick}
          className="mt-3 inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-xl border border-[#304529]/20 bg-white px-3 text-xs font-bold text-[#304529] shadow-sm transition hover:-translate-y-0.5 hover:bg-[#E9EFE6] hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C49552]"
        >
          <GoogleColorIcon className="h-3.5 w-3.5" />
          <span>{isArabic ? 'تأكيد الإضافة على Google' : 'Set Preference on Google'}</span>
        </a>
      </section>
    );
  }

  // Default 'card' variant (for footer of summaries, blog posts, etc.)
  return (
    <section
      dir={isArabic ? 'rtl' : 'ltr'}
      className={`relative my-8 overflow-hidden rounded-[24px] border border-[#304529]/15 bg-gradient-to-br from-[#FBFBFA] via-[#F4F6F0] to-[#EAEFE3] p-6 sm:p-8 text-[#10291F] shadow-[0_16px_40px_rgba(16,41,31,0.08)] ${className}`}
      aria-labelledby="preferred-source-card-title"
    >
      <div aria-hidden="true" className="absolute -end-10 -bottom-10 h-40 w-40 rounded-full border border-[#304529]/10 bg-white/40 pointer-events-none" />

      <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-start gap-4">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white shadow-md ring-1 ring-black/5">
            <GoogleColorIcon className="h-6 w-6" />
          </span>
          <div className="max-w-xl">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center rounded-full bg-[#304529]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#304529]">
                Google Preferred Source
              </span>
            </div>
            <h2 id="preferred-source-card-title" className="mt-2 text-xl sm:text-2xl font-bold tracking-tight text-[#10291F]">
              {isArabic
                ? 'هل أعجبك المحتوى؟ اجعل «تحليل» مصدرك المفضل على Google'
                : 'Enjoyed this? Add Ta7leel to your Google Preferred Sources'}
            </h2>
            <p className="mt-2 text-sm text-[#5B6B60] leading-relaxed">
              {isArabic
                ? 'بنقرة واحدة، ستظهر لك ملخصاتنا وكتبنا القادمة في مقدمة نتائج بحث Google وداخل ملخصات الذكاء الاصطناعي (AI Overviews) مع شارة التفضيل.'
                : 'With one click, our summaries will be prioritized in your Google Search and AI Overviews with the official Preferred badge.'}
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row md:flex-col items-center gap-3 shrink-0">
          {/* Official Google Button container */}
          <div google-add-preferred-source-btn data-theme="light"></div>

          {/* Direct link fallback */}
          <a
            href={directGoogleUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={handleActionClick}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#304529] px-5 text-sm font-bold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-[#253A20] hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C49552]"
          >
            <GoogleColorIcon className="h-4 w-4 bg-white rounded-full p-0.5" />
            <span>{isArabic ? 'أضف تحليل إلى Google' : 'Add to Google Search'}</span>
          </a>
        </div>
      </div>
    </section>
  );
};

const GoogleColorIcon: React.FC<{ className?: string }> = ({ className = 'h-4 w-4' }) => (
  <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
    <path
      fill="#4285F4"
      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.34 24 12 24z"
    />
    <path
      fill="#FBBC05"
      d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.16 0 9.94 0 12s.45 3.84 1.25 5.42l4.03-3.15z"
    />
    <path
      fill="#EA4335"
      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.34 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
    />
  </svg>
);

export default GooglePreferredSource;
