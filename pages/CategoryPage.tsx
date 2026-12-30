import React, { useMemo } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, BookOpen, Calculator } from 'lucide-react';
import BookCard from '../components/BookCard';
import Spinner from '../components/Spinner';
import NotFoundPage from './NotFoundPage';
import StructuredData from '../components/StructuredData';
import { useBooks } from '../contexts/BooksContext';
import useSEO from '../hooks/useSEO';
import { CATEGORY_HUBS, SITE_URL, canonicalRoutePath } from '../utils/seoConfig';
import { arabicBookSummaries } from '../translations/arabicBookSummaries';

const CategoryPage: React.FC = () => {
  const { categorySlug } = useParams<{ categorySlug: string }>();
  const location = useLocation();
  const { books, loading } = useBooks();
  const isArabic = location.pathname.startsWith('/ar/');

  const knownCategory = CATEGORY_HUBS.some(hub => hub.slug === categorySlug);
  const category = CATEGORY_HUBS.find((hub) => hub.slug === categorySlug) || CATEGORY_HUBS[0];
  const categoryBooks = useMemo(
    () => books.filter((book) => book.category === category.category && (!isArabic || arabicBookSummaries[book.id])),
    [books, category.category, isArabic]
  );

  const title = isArabic ? `${category.arabicTitle} | تحليل` : `${category.englishTitle} | Ta7leel`;
  const description = isArabic ? category.arabicDescription : category.englishDescription;
  const keywords = isArabic ? category.arabicKeywords : category.englishKeywords;

  useSEO({
    title: knownCategory ? title : 'Page not found | Ta7leel',
    description,
    keywords,
    type: 'website',
    language: isArabic ? 'ar' : 'en',
    noindex: !knownCategory || (isArabic && !loading && categoryBooks.length === 0),
    canonical: `${SITE_URL}${canonicalRoutePath(location.pathname)}`,
  });

  if (!knownCategory) return <NotFoundPage />;

  if (loading) {
    return (
      <div
        className="min-h-[50vh] bg-[#FAF8F3] flex items-center justify-center"
        lang={isArabic ? 'ar' : 'en'}
        dir={isArabic ? 'rtl' : 'ltr'}
      >
        <Spinner />
      </div>
    );
  }

  return (
    <div
      className="min-h-screen bg-[#FAF8F3] text-[#061610]"
      lang={isArabic ? 'ar' : 'en'}
      dir={isArabic ? 'rtl' : 'ltr'}
    >
      <StructuredData
        type="breadcrumb"
        items={[
          { name: isArabic ? 'الرئيسية' : 'Home', url: '/' },
          { name: isArabic ? 'ملخصات الكتب' : 'Book Summaries', url: '/summaries/' },
          { name: isArabic ? category.arabicTitle : category.englishTitle, url: location.pathname },
        ]}
      />

      <section className="relative overflow-hidden border-b border-[#123D2F]/10 bg-gradient-to-b from-[#FFFFFF] via-[#FAF8F3] to-[#F3EFE4]/70">
        <div className="container mx-auto px-4 py-10 md:py-14">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#123D2F] px-3.5 py-1.5 text-xs font-bold uppercase tracking-[0.12em] text-[#FAF8F3] shadow-sm">
            <BookOpen className="h-3.5 w-3.5 text-[#C49552]" strokeWidth={1.75} aria-hidden="true" />
            <span>{category.category}</span>
          </div>
          <h1
            className={`mt-4 max-w-4xl text-3xl md:text-5xl font-semibold tracking-tight text-[#061610] text-balance ${
              isArabic ? 'font-arabic leading-snug' : 'font-serif leading-[1.08]'
            }`}
          >
            {isArabic ? category.arabicTitle : category.englishTitle}
          </h1>
          <p className="mt-5 max-w-3xl text-base md:text-lg leading-8 text-[#4B5F57]">
            {description}
          </p>

          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              to="/summaries/"
              className="inline-flex items-center gap-2 rounded-xl bg-[#123D2F] px-5 py-2.5 text-sm font-bold text-[#FAF8F3] shadow-[0_10px_24px_rgba(18,61,47,0.18)] transition-colors hover:bg-[#061610]"
            >
              <span>{isArabic ? 'تصفح كل الملخصات' : 'Browse all summaries'}</span>
              {isArabic ? (
                <ArrowLeft className="h-4 w-4 text-[#C49552]" strokeWidth={1.75} aria-hidden="true" />
              ) : (
                <ArrowRight className="h-4 w-4 text-[#C49552]" strokeWidth={1.75} aria-hidden="true" />
              )}
            </Link>
            <Link
              to={isArabic ? '/ar/tools/position-size-calculator/' : '/calculators'}
              className="inline-flex items-center gap-2 rounded-xl border border-[#123D2F]/15 bg-[#FFFFFF] px-5 py-2.5 text-sm font-bold text-[#123D2F] transition-colors hover:border-[#C49552] hover:bg-[#F3EFE4]"
            >
              <Calculator className="h-4 w-4 text-[#2F8A67]" strokeWidth={1.75} aria-hidden="true" />
              <span>{isArabic ? 'الأدوات والحاسبات' : 'Tools and calculators'}</span>
            </Link>
          </div>
        </div>
      </section>

      <section className="container mx-auto px-4 py-8 md:py-12">
        <div className="mb-7 flex flex-col gap-2 md:flex-row md:items-end md:justify-between border-b border-[#123D2F]/10 pb-5">
          <div>
            <h2
              className={`text-2xl md:text-3xl font-semibold text-[#061610] ${
                isArabic ? 'font-arabic' : 'font-serif'
              }`}
            >
              {isArabic ? 'أفضل الملخصات في هذا التصنيف' : 'Top summaries in this category'}
            </h2>
            <p className="mt-1.5 text-sm font-medium text-[#4B5F57]">
              {isArabic
                ? `${categoryBooks.length} ملخصاً مختاراً`
                : `${categoryBooks.length} curated summaries`}
            </p>
          </div>
        </div>

        {categoryBooks.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {categoryBooks.map((book) => (
              <BookCard key={book.id} book={book} language={isArabic ? 'ar' : 'en'} />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-[#123D2F]/10 bg-[#FFFFFF] p-10 text-center text-[#4B5F57] shadow-sm">
            {isArabic ? 'لا توجد ملخصات في هذا التصنيف حالياً.' : 'No summaries are available in this category yet.'}
          </div>
        )}
      </section>
    </div>
  );
};

export default CategoryPage;
