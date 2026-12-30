import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Clock3, Star } from 'lucide-react';
import { Book } from '../types';
import { useLanguage } from '../contexts/LanguageContext';
import FavoriteButton from './FavoriteButton';
import { arabicBookSummaries, type SummaryLanguage } from '../translations/arabicBookSummaries';
import { getSummaryPath, arabicCategoryNames } from '../utils/bookLocales';

interface BookCardProps {
  book: Book;
  language?: SummaryLanguage;
}

const BookCard: React.FC<BookCardProps> = ({ book, language = 'en' }) => {
  const { getBookTitle, getBookAuthor } = useLanguage();

  const titleFromContext = getBookTitle(book.id);
  const authorFromContext = getBookAuthor(book.id);

  const arabic = language === 'ar' ? arabicBookSummaries[book.id] : undefined;
  const translatedTitle = arabic?.title || (titleFromContext === book.id ? book.title : titleFromContext);
  const translatedAuthor = arabic?.author || (authorFromContext === book.id ? book.author : authorFromContext);

  // Use Arabic slug if available, otherwise use English ID
  const bookUrl = getSummaryPath(book, language);

  return (
    <Link
      to={bookUrl}
      className="group block rounded-[18px] focus:outline-none focus-visible:ring-4 focus-visible:ring-[#123D2F]/25"
    >
      <div className="overflow-hidden rounded-[18px] bg-[#FFFFFF] shadow-[0_1px_2px_rgba(6,22,16,0.04),0_10px_24px_rgba(18,61,47,0.06)] ring-1 ring-[#123D2F]/10 transition-[transform,box-shadow,ring-color] duration-200 ease-out hover:-translate-y-0.5 hover:shadow-[0_4px_12px_rgba(6,22,16,0.06),0_18px_36px_rgba(18,61,47,0.12)] hover:ring-[#C49552]/55">
        <div className="relative aspect-[3/4] overflow-hidden rounded-t-[18px] bg-[#F3EFE4] book-cover-outline">
          <img
            className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-105"
            src={book.coverImageUrl}
            alt={arabic ? `غلاف كتاب ${translatedTitle}` : `Cover of ${translatedTitle}`}
            loading="lazy"
            decoding="async"
          />
          <div className="absolute left-2 top-2 z-10 inline-flex min-h-7 items-center gap-1 rounded-full bg-[#FAF8F3]/95 px-2.5 py-1 text-[11px] font-bold text-[#123D2F] ring-1 ring-[#123D2F]/10 shadow-[0_6px_14px_rgba(6,22,16,0.12)] backdrop-blur">
            <Clock3 className="h-3 w-3 text-[#C49552]" strokeWidth={1.75} aria-hidden="true" />
            {arabic ? `${Math.max(3, Math.ceil(arabic.summary.split(/\s+/).length / 220))} دقائق` : '10 min'}
          </div>
          <div className="absolute top-2 right-2 z-10">
            <FavoriteButton bookId={book.id} size="sm" />
          </div>
        </div>
        <div className="bg-[#FFFFFF] p-3.5">
          <div className="mb-2 flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-[0.08em] text-[#8C6429]">
            <BookOpen className="h-3.5 w-3.5 shrink-0 text-[#C49552]" strokeWidth={1.75} aria-hidden="true" />
            <span className="truncate">{arabic ? arabicCategoryNames[book.category] : book.category || 'Summary'}</span>
          </div>
          <h3 className="mb-1 line-clamp-2 min-h-[2.25rem] text-sm font-bold leading-tight text-[#061610] transition-colors duration-200 group-hover:text-[#123D2F] text-balance">
            {translatedTitle}
          </h3>
          <p className="mb-3 line-clamp-1 text-xs font-medium text-[#4B5F57] text-pretty">{translatedAuthor}</p>

          <div className="flex items-center justify-between gap-2 border-t border-[#123D2F]/10 pt-3">
            {book.rating ? (
              <span className="inline-flex min-h-7 items-center gap-1 rounded-full bg-[#FAF8F3] px-2.5 py-1 text-xs font-bold text-[#123D2F] ring-1 ring-[#C49552]/30 tabular-nums">
                <Star className="h-3.5 w-3.5 fill-[#C49552] text-[#C49552]" strokeWidth={1.75} aria-hidden="true" />
                {book.rating.toFixed(1)}
              </span>
            ) : (
              <span className="inline-flex min-h-7 items-center rounded-full bg-[#F3EFE4] px-2.5 py-1 text-xs font-bold text-[#123D2F]">
                {arabic ? 'ملخص' : 'Brief'}
              </span>
            )}
            <span className="text-xs font-extrabold text-[#123D2F] transition-[color,transform] duration-200 group-hover:translate-x-0.5 group-hover:text-[#2F8A67]">
              {arabic ? 'اقرأ' : 'Read'}
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
};

export default BookCard;
