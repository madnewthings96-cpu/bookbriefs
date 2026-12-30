import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowDown,
  BookOpen,
  CheckCircle2,
  Download,
  Headphones,
  Lightbulb,
  Star,
  Tablet,
} from 'lucide-react';
import { Book, SummaryData } from '../types';
import Spinner from '../components/Spinner';
import ErrorMessage from '../components/ErrorMessage';
import MarkdownRenderer from '../components/MarkdownRenderer';
import ReadingProgressBar from '../components/ReadingProgressBar';
import AddNoteModal from '../components/AddNoteModal';
import SignUpPromptModal from '../components/SignUpPromptModal';
import HighlightableText from '../components/HighlightableText';
import YouMayAlsoLike from '../components/YouMayAlsoLike';
import BookReviews from '../components/BookReviews';
import FavoriteButton from '../components/FavoriteButton';
import SummaryReadingExperience from '../components/SummaryReadingExperience';
// Lazy load jsPDF - only when user clicks download (saves 385KB from initial bundle!)
// import jsPDF from 'jspdf';
import { useLanguage } from '../contexts/LanguageContext';
import { getBookSummaryTranslation } from '../translations/bookSummaries';
import { getLocalBookSummary } from '../utils/localBookFallbacks';
import { useAuth } from '../contexts/AuthContext';
import { useUserProgress } from '../contexts/UserProgressContext';
import { useBooks } from '../contexts/BooksContext';
import useSEO from '../hooks/useSEO';
import StructuredData from '../components/StructuredData';
import { doc, getDoc } from 'firebase/firestore';
import { getDbInstance } from '../firebase';
import { SITE_URL } from '../utils/seoConfig';
import { getBookLibraryHref, getBookSummaryHref, type ReadingSurface } from '../components/readingRouteModel';
import { SummaryVisitTracker } from '../components/summaryVisitModel';
import { AsyncIdentityGuard, type AsyncIdentityToken } from '../components/asyncIdentityGuard';
import { getSummaryCatalogSurfaceState } from '../components/summaryCatalogState';
import { openPdfBlobUrl } from '../utils/pdfDownloadGuard';
import { trackEvent } from '../utils/analytics';
import { arabicBookSummaries } from '../translations/arabicBookSummaries';
import { GooglePreferredSource } from '../components/GooglePreferredSource';
import { getSummaryPath, getSummaryAlternates, resolveArabicSummaryId } from '../utils/bookLocales';

const PDF_PATHS: Record<string, string> = {
  'americas-bank': '/pdfs/americas bank.pdf',
  'broken-money': '/pdfs/broken money.pdf',
  'rich-dad-poor-dad': '/pdfs/rich dad poor dad.pdf',
  'the-mental-game-of-trading': '/pdfs/the mental game of trading.pdf',
  'the-alchemist': '/pdfs/the alchemist.pdf',
  howtodaytradeforaliving: '/pdfs/how to day trade for a living.pdf',
  'trading-in-the-zone': '/pdfs/trading in the zone 2.pdf',
  'atomic-habits': '/pdfs/atomic habits.pdf',
  'best-loser-wins': '/pdfs/best loser wins.pdf',
  therichestmaninbabylon: '/pdfs/the richest man in babylon.pdf',
  secretsofthemillionairemind: '/pdfs/secrets of the millionaire mind.pdf',
  marketwizards: '/pdfs/market wizards.pdf',
  becoming: '/pdfs/becoming.pdf',
  dune: '/pdfs/dune.pdf',
  educated: '/pdfs/educated.pdf',
  'project-hail-mary': '/pdfs/project hail mary.pdf',
  'the-subtle-art-of-not-giving-a-f': '/pdfs/the subtle art of not giving a fck.pdf',
  sapiens: '/pdfs/sapiens.pdf',
  'the-four-agreements': '/pdfs/the four agreements.pdf',
  'the-4-hour-workweek': '/pdfs/the 4 hour workweek.pdf',
  'the-laws-of-human-nature': '/pdfs/the laws of human nature.pdf',
  'thinking-fast-and-slow': '/pdfs/thinking fast and slow.pdf',
  belesszombie: '/pdfs/be less zombie.pdf',
  the48lawsofpower: '/pdfs/the 48 laws of power.pdf',
  the33strategiesofwar: '/pdfs/the 33 strategies of war.pdf',
  relentless: '/pdfs/relentless.pdf',
  'the-intelligent-investor': '/pdfs/the intelligent investor.pdf',
  'one-up-on-wall-street': '/pdfs/one up on wall street.pdf',
  'the-psychology-of-money': '/pdfs/the psychology of money.pdf',
  'one-good-trade': '/pdfs/one good trade.pdf',
  'cant-hurt-me': "/pdfs/can't hurt me.pdf",
  'the-alchemy-of-finance': '/pdfs/the alchemy of finance.pdf',
  'competition-demystified': '/pdfs/competition demystified.pdf',
  'the-4-hour-work-week': '/pdfs/the 4 hour work week.pdf',
  'the-black-swan': '/pdfs/the black swan.pdf',
  'the-playbook': '/pdfs/the playbook.pdf',
  'the-chatgpt-millionaire': '/pdfs/the chatgpt millionaire.pdf',
  'the-miracle-morning': '/pdfs/the miracle morning.pdf',
  'the-first-90-days': '/pdfs/the first 90 days.pdf',
  'leading-change': '/pdfs/leading change.pdf',
  'i-will-teach-you-to-be-rich': '/pdfs/i will teach you to be rich.pdf',
  'money-master-the-game': '/pdfs/money master the game.pdf',
  'the-total-money-makeover': '/pdfs/the total money makeover.pdf',
  'the-7-habits-of-highly-effective-people': '/pdfs/the 7 habits of highly effective people.pdf',
  'how-to-win-friends-and-influence-people': '/pdfs/how to win friends and influence people.pdf',
  'influence-the-psychology-of-persuasion': '/pdfs/influence.pdf',
  'a-random-walk-down-wall-street': '/pdfs/a random walk down wall street.pdf',
  'the-simple-path-to-wealth': '/pdfs/the simple path to wealth.pdf',
  'basic-economics': '/pdfs/basic economics.pdf',
  'black-rednecks-and-white-liberals': '/pdfs/black rednecks and white liberals.pdf',
  'how-to-trade-in-stocks': '/pdfs/how to trade in stocks.pdf',
  'reminiscences-of-a-stock-operator': '/pdfs/reminiscences of a stock operator.pdf',
};

interface FallbackStoreLinks {
  amazon?: string;
  kindle?: string;
  audible?: string;
}

const FALLBACK_BOOK_STORE_LINKS: Record<string, FallbackStoreLinks> = {
  'reminiscences-of-a-stock-operator': {
    amazon: 'https://link.amazon/B0gxXWgZL',
    kindle: 'https://link.amazon/B0bLauC5q',
    audible: 'https://link.amazon/B04la00Rc',
  },
  'trading-in-the-zone': {
    amazon: 'https://link.amazon/B0cQK8a9W',
    kindle: 'https://link.amazon/B0g7qLQve',
  },
  'the-intelligent-investor': {
    amazon: 'https://link.amazon/B0b5VsNVp',
    kindle: 'https://link.amazon/B0bSUnxhF',
    audible: 'https://link.amazon/B07wplSg0',
  },
  educated: {
    amazon: 'https://link.amazon/B0j9o7mIb',
    kindle: 'https://link.amazon/B002NRCIN',
    audible: 'https://link.amazon/B00xiVOA7',
  },
  marketwizards: {
    amazon: 'https://link.amazon/B04iP0SQC',
    kindle: 'https://link.amazon/B0dgWBUMg',
  },
  'best-loser-wins': {
    amazon: 'https://link.amazon/B0ewbeYG3',
    kindle: 'https://link.amazon/B08KQPcJO',
    audible: 'https://link.amazon/B0eJfqDQ8',
  },
  becoming: {
    amazon: 'https://link.amazon/B07xkYF6I',
    kindle: 'https://link.amazon/B06yrMiLK',
    audible: 'https://link.amazon/B0ih7CY01',
  },
  'atomic-habits': {
    amazon: 'https://link.amazon/B07Z4Mby9',
    kindle: 'https://link.amazon/B09U4kcyD',
    audible: 'https://link.amazon/B07Hhl4R8',
  },
  'broken-money': {
    amazon: 'https://link.amazon/B0dWsjm1J',
    kindle: 'https://link.amazon/B0fjza9Ec',
    audible: 'https://link.amazon/B03eO9cZA',
  },
  sapiens: {
    amazon: 'https://link.amazon/B0iMrUKhE',
    kindle: 'https://link.amazon/B01I86ldM',
    audible: 'https://link.amazon/B09vu3VL5',
  },
  'thinking-fast-and-slow': {
    amazon: 'https://link.amazon/B05bezPev',
    kindle: 'https://link.amazon/B0eTsZfuY',
    audible: 'https://link.amazon/B07Fp3aI7',
  },
  'the-alchemist': {
    amazon: 'https://link.amazon/B05WjglgS',
    kindle: 'https://link.amazon/B03ByO5ZR',
    audible: 'https://link.amazon/B0ffltRLl',
  },
  'the-four-agreements': {
    amazon: 'https://link.amazon/B0fKTakMG',
    kindle: 'https://link.amazon/B0178xyZK',
    audible: 'https://link.amazon/B007r9XvI',
  },
  dune: {
    amazon: 'https://link.amazon/B07byoZDh',
    kindle: 'https://link.amazon/B04PntysP',
    audible: 'https://link.amazon/B05xlkYbp',
  },
  'project-hail-mary': {
    amazon: 'https://link.amazon/B0hXTbJIf',
    kindle: 'https://link.amazon/B0fchFcXR',
    audible: 'https://link.amazon/B01M5uzrd',
  },
  'rich-dad-poor-dad': {
    amazon: 'https://link.amazon/B0gZF8L5Q',
    kindle: 'https://link.amazon/B0hQz33te',
    audible: 'https://link.amazon/B058bMtxO',
  },
  'americas-bank': {
    amazon: 'https://link.amazon/B05Os9lve',
    kindle: 'https://link.amazon/B0b37Tzhk',
    audible: 'https://link.amazon/B06guwNrH',
  },
  the33strategiesofwar: {
    amazon: 'https://link.amazon/B067pEd6L',
    kindle: 'https://link.amazon/B07SdaKmB',
    audible: 'https://link.amazon/B06KOxRLB',
  },
  belesszombie: {
    amazon: 'https://link.amazon/B09pP3D6H',
    kindle: 'https://link.amazon/B0ajCRpuk',
  },
  howtodaytradeforaliving: {
    amazon: 'https://link.amazon/B062GweDb',
    kindle: 'https://link.amazon/B0dAAAjD9',
    audible: 'https://link.amazon/B09jWiikE',
  },
  the48lawsofpower: {
    amazon: 'https://link.amazon/B0c5c8zHF',
    kindle: 'https://link.amazon/B09J92TGm',
    audible: 'https://link.amazon/B0e9ruxLK',
  },
  secretsofthemillionairemind: {
    amazon: 'https://link.amazon/B0dcjjPBS',
    kindle: 'https://link.amazon/B0fw8wFLE',
    audible: 'https://link.amazon/B08MKaizU',
  },
  relentless: {
    amazon: 'https://link.amazon/B0a46brzF',
    kindle: 'https://link.amazon/B0cZskrJ6',
    audible: 'https://link.amazon/B0hd2oDgC',
  },
  'one-good-trade': {
    amazon: 'https://link.amazon/B01pnyQWj',
    kindle: 'https://link.amazon/B04MEorA8',
    audible: 'https://link.amazon/B0dXVgMIu',
  },
  'cant-hurt-me': {
    amazon: 'https://link.amazon/B0eQIxtFR',
    kindle: 'https://link.amazon/B0g6zF9VK',
    audible: 'https://link.amazon/B041ETZRN',
  },
  'the-alchemy-of-finance': {
    amazon: 'https://link.amazon/B00xLdcsr',
    audible: 'https://link.amazon/B0i9042wz',
  },
  'competition-demystified': {
    amazon: 'https://link.amazon/B0fWp0QD1',
    kindle: 'https://link.amazon/B085HBrEr',
    audible: 'https://link.amazon/B01vXoMIW',
  },
  'the-4-hour-workweek': {
    amazon: 'https://link.amazon/B06OoZ7W3',
    kindle: 'https://link.amazon/B08nNJ5F0',
    audible: 'https://link.amazon/B062kPjHV',
  },
  'the-4-hour-work-week': {
    amazon: 'https://link.amazon/B06OoZ7W3',
    kindle: 'https://link.amazon/B08nNJ5F0',
    audible: 'https://link.amazon/B062kPjHV',
  },
  'the-black-swan': {
    amazon: 'https://link.amazon/B09pzk2TT',
    kindle: 'https://link.amazon/B00hmn6ab',
    audible: 'https://link.amazon/B03DNR30b',
  },
  'the-chatgpt-millionaire': {
    amazon: 'https://link.amazon/B01OLJcKn',
    kindle: 'https://link.amazon/B0foVpJxW',
    audible: 'https://link.amazon/B0bUoKQrZ',
  },
  'the-first-90-days': {
    amazon: 'https://link.amazon/B0b0vNI10',
    kindle: 'https://link.amazon/B09nZErUE',
    audible: 'https://link.amazon/B00zV2MlX',
  },
  'leading-change': {
    amazon: 'https://link.amazon/B08jFiHBx',
    kindle: 'https://link.amazon/B01IotMNv',
    audible: 'https://link.amazon/B071AIYJg',
  },
  'i-will-teach-you-to-be-rich': {
    amazon: 'https://link.amazon/B0b2P0sF3',
    kindle: 'https://link.amazon/B0hI6OAQY',
    audible: 'https://link.amazon/B0hkBPERj',
  },
  'money-master-the-game': {
    amazon: 'https://link.amazon/B0gQw1VUr',
    kindle: 'https://link.amazon/B09c8IGS8',
    audible: 'https://link.amazon/B0dSdzCSw',
  },
  'the-7-habits-of-highly-effective-people': {
    amazon: 'https://link.amazon/B0auU76SR',
    kindle: 'https://link.amazon/B08duRADY',
    audible: 'https://link.amazon/B0bhFvAIg',
  },
  'how-to-win-friends-and-influence-people': {
    amazon: 'https://link.amazon/B07soJDKk',
    kindle: 'https://link.amazon/B0jj4fwC3',
    audible: 'https://link.amazon/B08UiaGEO',
  },
  'influence-the-psychology-of-persuasion': {
    amazon: 'https://link.amazon/B0bgb9dNa',
    kindle: 'https://link.amazon/B0dql1vLt',
    audible: 'https://link.amazon/B0hMgeJLw',
  },
  'a-random-walk-down-wall-street': {
    amazon: 'https://link.amazon/B05JvZ9vs',
    audible: 'https://link.amazon/B05wmxs0E',
  },
  'the-simple-path-to-wealth': {
    amazon: 'https://link.amazon/B04xqckA5',
    kindle: 'https://link.amazon/B0grp9Ii4',
    audible: 'https://link.amazon/B00aW9anz',
  },
  'basic-economics': {
    amazon: 'https://link.amazon/B0bM18t7i',
    kindle: 'https://link.amazon/B07IkG2D7',
    audible: 'https://link.amazon/B0hHX3M6S',
  },
  'black-rednecks-and-white-liberals': {
    amazon: 'https://link.amazon/B0gvlFjYg',
    kindle: 'https://link.amazon/B0bU6L14L',
    audible: 'https://link.amazon/B085eu3Q3',
  },
  'how-to-trade-in-stocks': {
    amazon: 'https://link.amazon/B0eDJgUGl',
    kindle: 'https://link.amazon/B06b5b2VD',
    audible: 'https://link.amazon/B08IklGMr',
  },
  'one-up-on-wall-street': {
    amazon: 'https://link.amazon/B0fqjsgm9',
    kindle: 'https://link.amazon/B045aay5p',
    audible: 'https://link.amazon/B09SdwtPb',
  },
};

const STORE_BUTTON_CLASS =
  'group inline-flex items-center gap-2 rounded-xl border border-[#123D2F]/12 bg-[#FFFFFF] px-5 py-2.5 text-sm font-semibold text-[#061610] shadow-sm transition-[transform,box-shadow,border-color,background-color] duration-200 hover:-translate-y-0.5 hover:border-[#C49552] hover:bg-[#FAF8F3] hover:shadow-md';

interface SummaryDetailPageProps {
  surface?: ReadingSurface;
}

function CatalogErrorBanner({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="mx-auto mb-6 flex max-w-5xl flex-wrap items-start justify-between gap-3 rounded-2xl bg-red-50 p-4 text-sm font-semibold text-red-800 ring-1 ring-red-100" role="alert">
      <div>
        <p>We couldn&apos;t refresh the book catalog.</p>
        <p className="mt-1 font-medium text-red-700">{message} Existing book content remains available.</p>
      </div>
      <button
        type="button"
        onClick={onRetry}
        className="min-h-11 rounded-xl bg-white px-4 py-2 font-black text-red-800 ring-1 ring-red-200 hover:bg-red-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2"
      >
        Try again
      </button>
    </div>
  );
}

const SummaryDetailPage: React.FC<SummaryDetailPageProps> = ({ surface = 'public' }) => {
  const { bookId: bookIdOrSlug } = useParams<{ bookId: string }>();
  const { currentLanguage, getBookTitle, getBookAuthor, t } = useLanguage();
  const { isAuthenticated, user } = useAuth();
  const { updateBookProgress, getBookProgress, isUserDataReady } = useUserProgress();
  const {
    books,
    loading: booksLoading,
    error: booksError,
    refreshBooks,
  } = useBooks();
  const [book, setBook] = useState<Book | undefined>(undefined);
  const [summaryData, setSummaryData] = useState<SummaryData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const summaryRequestGuard = useRef(new AsyncIdentityGuard()).current;
  const summaryPdfGuard = useRef(new AsyncIdentityGuard()).current;
  const summaryBookIdRef = useRef<string | null>(null);
  const summaryLoadedBookIdRef = useRef<string | null>(null);
  const summaryLoadedLanguageRef = useRef<string | null>(null);

  // Helper function to resolve Arabic slug to book ID
  const resolveBookId = useCallback((idOrSlug: string | undefined): string | undefined => {
    if (!idOrSlug) return undefined;
    if (currentLanguage === 'ar') return resolveArabicSummaryId(idOrSlug);

    // Try to find by ID in Firestore books
    const firestoreBookById = books.find(b => b.id === idOrSlug);
    if (firestoreBookById) return idOrSlug;

    // Try to find by Arabic slug in Firestore books
    const firestoreBookBySlug = books.find(b => b.arabicSlug === idOrSlug);
    return firestoreBookBySlug?.id;
  }, [books, currentLanguage]);

  const bookId = resolveBookId(bookIdOrSlug);
  const currentUserId = user?.id ?? null;
  const summaryPdfIdentity = `${surface}:${currentUserId ?? 'guest'}:${bookIdOrSlug ?? ''}`;
  summaryPdfGuard.setIdentity(summaryPdfIdentity);
  const summaryVisit = useRef(new SummaryVisitTracker());
  summaryVisit.current.observe(currentUserId);

  const displayTitle = book ? (getBookTitle(book.id) === book.id ? book.title : getBookTitle(book.id)) : '';
  const displayAuthor = book ? (getBookAuthor(book.id) === book.id ? book.author : getBookAuthor(book.id)) : '';
  const arabicTranslation = bookId ? arabicBookSummaries[bookId] : undefined;
  const canonicalPath = book ? getSummaryPath(book, currentLanguage) : undefined;
  useSEO({
    title: currentLanguage === 'ar'
      ? (arabicTranslation ? `ملخص كتاب ${arabicTranslation.title}: أهم الأفكار | تحليل` : 'الملخص غير متاح | تحليل')
      : book ? `${displayTitle} Summary: Key Ideas & Takeaways | Ta7leel` : 'Book Summary | Ta7leel',
    description: book
      ? currentLanguage === 'ar' ? arabicTranslation?.description || '' : `Read the practical summary of ${displayTitle} by ${displayAuthor}. Discover key takeaways and lessons from this ${book.category.toLowerCase()} book.`
      : 'Discover practical book summaries and key insights.',
    image: book?.coverImageUrl || '/favicon/ta7leel.png',
    type: 'book',
    language: currentLanguage,
    noindex: surface === 'dashboard' || (currentLanguage === 'ar' ? !arabicTranslation : !booksLoading && !booksError && !bookId),
    canonical: canonicalPath ? new URL(canonicalPath, SITE_URL).href : undefined,
    alternates: book ? getSummaryAlternates(book) : undefined,
  });

  // Personal Notes & Highlights state
  const [showAddNoteModal, setShowAddNoteModal] = useState(false);
  const [showSignUpModal, setShowSignUpModal] = useState(false);


  useEffect(() => {
    summaryRequestGuard.mount();
    return () => summaryRequestGuard.unmount();
  }, [summaryRequestGuard]);

  useEffect(() => {
    summaryPdfGuard.mount();
    return () => summaryPdfGuard.unmount();
  }, [summaryPdfGuard]);

  const fetchSummary = useCallback(async (currentBook: Book, requestToken: AsyncIdentityToken) => {
    if (!summaryRequestGuard.isCurrent(requestToken)) return;

    if (summaryBookIdRef.current !== currentBook.id) {
      summaryBookIdRef.current = currentBook.id;
      summaryLoadedBookIdRef.current = null;
      summaryLoadedLanguageRef.current = null;
      setSummaryData(null);
    }
    setLoading(true);
    setError(null);

    // First try to get translated summary
    const translatedSummary = getBookSummaryTranslation(currentBook.id, currentLanguage);

    if (translatedSummary) {
      // Use translated summary
      if (!summaryRequestGuard.isCurrent(requestToken)) return;
      setSummaryData({
        summary: translatedSummary.summary,
        keyTakeaways: translatedSummary.keyTakeaways
      });
      summaryLoadedBookIdRef.current = currentBook.id;
      summaryLoadedLanguageRef.current = currentLanguage;
      setLoading(false);
    } else {
      // Load from Firestore
      try {
        const db = getDbInstance();
        const bookRef = doc(db, 'books', currentBook.id);
        const bookDoc = await getDoc(bookRef);

        if (bookDoc.exists()) {
          const firestoreData = bookDoc.data();
          if (firestoreData.summary && firestoreData.keyTakeaways) {
            if (!summaryRequestGuard.isCurrent(requestToken)) return;
            setSummaryData({
              summary: firestoreData.summary,
              keyTakeaways: firestoreData.keyTakeaways
            });
            summaryLoadedBookIdRef.current = currentBook.id;
            summaryLoadedLanguageRef.current = currentLanguage;
            setLoading(false);
            return;
          }
        }
      } catch (err) {
        console.error('Error loading from Firestore:', err);
      }

      const localSummary = getLocalBookSummary(currentBook.id, currentLanguage);
      if (localSummary) {
        if (!summaryRequestGuard.isCurrent(requestToken)) return;
        setSummaryData(localSummary);
        summaryLoadedBookIdRef.current = currentBook.id;
        summaryLoadedLanguageRef.current = currentLanguage;
        setLoading(false);
        return;
      }

      // Final fallback: show placeholder
      if (!summaryRequestGuard.isCurrent(requestToken)) return;
      setSummaryData({
        summary: t('summaryComingSoon') || "This book summary is coming soon. We're working on providing detailed summaries for all books in our collection.",
        keyTakeaways: [
          t('summaryInDevelopment') || "Summary in development",
          t('checkBackSoon') || "Check back soon for detailed content"
        ]
      });
      summaryLoadedBookIdRef.current = currentBook.id;
      summaryLoadedLanguageRef.current = currentLanguage;
      setLoading(false);
    }
  }, [currentLanguage, summaryRequestGuard, t]);

  useEffect(() => {
    const requestIdentity = bookIdOrSlug ?? null;
    summaryRequestGuard.setIdentity(requestIdentity);
    const requestToken = summaryRequestGuard.begin(requestIdentity);
    if (!requestToken) return () => undefined;

    // Wait for books to load if they are loading
    if (booksLoading && books.length === 0) {
      setBook(undefined);
      setError(null);
      setLoading(true);
      summaryBookIdRef.current = null;
      summaryLoadedBookIdRef.current = null;
      summaryLoadedLanguageRef.current = null;
      setSummaryData(null);
      return () => summaryRequestGuard.invalidate();
    }

    // A failed catalog request is not evidence that the requested book does
    // not exist. Keep the failure distinct so readers have a recovery path.
    if (booksError && books.length === 0) {
      setBook(undefined);
      setError(booksError);
      setLoading(false);
      summaryBookIdRef.current = null;
      summaryLoadedBookIdRef.current = null;
      summaryLoadedLanguageRef.current = null;
      setSummaryData(null);
      return () => summaryRequestGuard.invalidate();
    }

    const currentBook = books.find((b) => b.id === bookId);
    setBook(currentBook);
    if (currentBook) {
      if (
        summaryLoadedBookIdRef.current !== currentBook.id
        || summaryLoadedLanguageRef.current !== currentLanguage
      ) {
        void fetchSummary(currentBook, requestToken);
      } else {
        setError(null);
        setLoading(false);
      }

    } else {
      summaryBookIdRef.current = null;
      summaryLoadedBookIdRef.current = null;
      summaryLoadedLanguageRef.current = null;
      setSummaryData(null);
      // Only set error if we are sure the book is not found (books are loaded)
      if (!booksLoading) {
        setError(booksError || t('bookNotFound') || "Book not found.");
        setLoading(false);
      }
    }

    // Refresh translated summary when language changes
    const handleLanguageChange = () => {
      if (currentBook) {
        const languageToken = summaryRequestGuard.begin(requestIdentity);
        if (languageToken) void fetchSummary(currentBook, languageToken);
      }
    };

    window.addEventListener('languagechange', handleLanguageChange);

    // Cleanup event listener on component unmount
    return () => {
      summaryRequestGuard.invalidate();
      window.removeEventListener('languagechange', handleLanguageChange);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bookId, bookIdOrSlug, books, booksError, booksLoading, fetchSummary, summaryRequestGuard, t]);

  // User-scoped progress must wait for the captured identity's local record to
  // hydrate. The tracker makes this idempotent across hydration rerenders and
  // StrictMode-style effect repeats while still allowing a new account visit.
  useEffect(() => {
    if (!isAuthenticated || !bookId
      || !summaryVisit.current.shouldRecord(currentUserId, bookId, isUserDataReady)) return;

    const currentProgress = getBookProgress(bookId);
    const newProgress = currentProgress ? Math.min(currentProgress.progress + 25, 100) : 25;
    updateBookProgress(bookId, newProgress);
  }, [bookId, currentUserId, getBookProgress, isAuthenticated, isUserDataReady, updateBookProgress]);

  const handleDownloadPdf = useCallback(async () => {
    if (!book) return;
    if (currentLanguage === 'ar') {
      window.print();
      trackEvent('summary_print', { content_id: book.id, content_language: currentLanguage, surface });
      return;
    }

    if (!isAuthenticated) {
      setShowSignUpModal(true);
      return;
    }

    const directPdfUrl = book.arabicPdfUrl || PDF_PATHS[book.id];
    const pdfToken = summaryPdfGuard.begin(summaryPdfIdentity);
    if (!pdfToken) return;

    if (directPdfUrl) {
      if (summaryPdfGuard.isCurrent(pdfToken)) {
        window.open(directPdfUrl, '_blank', 'noopener,noreferrer');
        trackEvent('summary_pdf_request', { content_id: book.id, content_language: currentLanguage, delivery_method: 'existing_pdf', surface });
      }
      return;
    }

    if (!summaryData || !summaryPdfGuard.isCurrent(pdfToken)) return;

    try {
      const { default: jsPDF } = await import('jspdf');
      const doc = new jsPDF({
        orientation: 'p',
        unit: 'mm',
        format: 'a4',
        putOnlyUsedFonts: true,
      });

      const title = getBookTitle(book.id);
      const author = getBookAuthor(book.id);

      doc.setFontSize(24);
      doc.text(title, 20, 22);

      doc.setFontSize(14);
      doc.text(`By: ${author}`, 20, 32);

      doc.setFontSize(18);
      doc.text('Key Takeaways', 20, 48);
      doc.setFontSize(11);

      let yPos = 58;
      summaryData.keyTakeaways.forEach((takeaway, index) => {
        const lines = doc.splitTextToSize(`${index + 1}. ${takeaway.replace(/\*\*/g, '')}`, 170);
        if (yPos + lines.length * 7 > 280) {
          doc.addPage();
          yPos = 22;
        }
        doc.text(lines, 20, yPos);
        yPos += 7 * lines.length + 3;
      });

      yPos += 6;
      if (yPos > 265) {
        doc.addPage();
        yPos = 22;
      }

      doc.setFontSize(18);
      doc.text('Detailed Summary', 20, yPos);
      doc.setFontSize(11);
      yPos += 10;

      const summaryLines = doc.splitTextToSize(summaryData.summary.replace(/\*\*/g, ''), 170);
      summaryLines.forEach((line: string) => {
        if (yPos > 280) {
          doc.addPage();
          yPos = 22;
        }
        doc.text(line, 20, yPos);
        yPos += 6;
      });

      const pdfBlob = new Blob([doc.output('blob')], { type: 'application/pdf' });
      const opened = openPdfBlobUrl(pdfBlob, {
        canCommit: () => summaryPdfGuard.isCurrent(pdfToken),
      });
      if (opened) trackEvent('summary_pdf_request', { content_id: book.id, content_language: currentLanguage, delivery_method: 'generated_pdf', surface });
    } catch (error) {
      console.error('Error generating PDF:', error);
      if (summaryPdfGuard.isCurrent(pdfToken)) {
        alert('Failed to generate PDF. Please try again.');
      }
    }
  }, [book, currentLanguage, getBookAuthor, getBookTitle, isAuthenticated, summaryData, summaryPdfGuard, summaryPdfIdentity, surface]);

  const summaryCatalogState = getSummaryCatalogSurfaceState({
    loading: booksLoading,
    error: booksError,
    hasBook: Boolean(book),
  });

  if (summaryCatalogState === 'loading') {
    return (
      <div className="flex min-h-48 items-center justify-center bg-[#FAF8F3]" role="status" aria-label="Loading book">
        <Spinner />
      </div>
    );
  }

  if (summaryCatalogState === 'error' && !book) {
    return (
      <div className="min-h-[60vh] bg-[#FAF8F3] px-4 py-12">
        <CatalogErrorBanner message={booksError || 'Please try again.'} onRetry={() => { void refreshBooks(); }} />
        <div className="mx-auto max-w-xl rounded-2xl border border-[#123D2F]/10 bg-[#FFFFFF] p-8 text-center shadow-sm">
          <h1 className="font-serif text-2xl font-semibold text-[#123D2F]">We couldn&apos;t load this book</h1>
          <p className="mt-2 text-[#4B5F57]">The catalog request failed before we could confirm this book.</p>
        </div>
      </div>
    );
  }

  if (summaryCatalogState === 'not-found') {
    return (
      <div className="min-h-[60vh] bg-[#FAF8F3] px-4 py-16">
        <div className="mx-auto max-w-xl rounded-2xl border border-[#123D2F]/10 bg-[#FFFFFF] p-8 text-center shadow-sm">
          <h1 className="font-serif text-2xl font-semibold text-[#123D2F]">{t('bookNotFound') || 'Book Not Found'}</h1>
          <p className="mt-2 text-[#4B5F57]">{t('bookNotFoundMessage') || "We couldn't find the book you were looking for."}</p>
          <Link
            to={getBookLibraryHref(surface)}
            className="mt-6 inline-flex items-center justify-center rounded-xl bg-[#123D2F] px-5 py-2.5 text-sm font-bold text-[#FAF8F3] transition-colors hover:bg-[#061610]"
          >
            {t('backToSummaries') || 'Back to Summaries'}
          </Link>
        </div>
      </div>
    );
  }

  const hasSummaryForCurrentBook = Boolean(book && summaryData && summaryBookIdRef.current === book.id);
  const showRedesignedLayout = Boolean(
    hasSummaryForCurrentBook
    && !error
    && (!loading || Boolean(booksError)),
  );

  const fallbackLinks = book ? FALLBACK_BOOK_STORE_LINKS[book.id] : undefined;
  const hasDynamicStoreLinks = Boolean(book && (book.amazonUrl || book.kindleUrl || book.audibleUrl || book.arabicPdfUrl));

  return (
    <>
      {booksError && <CatalogErrorBanner message={booksError} onRetry={() => { void refreshBooks(); }} />}
      {surface === 'public' && book && (
        <StructuredData
          type="book"
          name={displayTitle}
          author={displayAuthor}
          image={book.coverImageUrl}
          description={summaryData?.summary.substring(0, 200) || ''}
          genre={[book.category]}
        />
      )}
      <ReadingProgressBar />
      {book && summaryData && showRedesignedLayout && (
        <SummaryReadingExperience
          book={book}
          bookId={bookId || book.id}
          summaryData={summaryData}
          displayTitle={displayTitle}
          displayAuthor={displayAuthor}
          isAuthenticated={isAuthenticated}
          onDownloadPdf={handleDownloadPdf}
          onAddNote={() => setShowAddNoteModal(true)}
          onRequireSignUp={() => setShowSignUpModal(true)}
          getBookSummaryHref={(candidate) => getBookSummaryHref(candidate, surface)}
          t={t}
          surface={surface}
          language={currentLanguage}
        />
      )}
      {bookId && showRedesignedLayout && currentLanguage === 'en' && (
        <div className="bg-[#FAF8F3] px-4 pb-12 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <BookReviews bookId={bookId} />
          </div>
        </div>
      )}
      {!showRedesignedLayout && (
        <div className="bg-[#FAF8F3] py-6 px-3 sm:px-6">
          <div className="bg-[#FFFFFF] px-3 py-4 sm:px-6 sm:py-6 md:px-8 md:py-8 rounded-2xl border border-[#123D2F]/10 shadow-[0_14px_40px_rgba(6,22,16,0.06)] max-w-5xl mx-auto">
            {book && (
              <header className="mb-4 sm:mb-6 text-center border-b border-[#123D2F]/10 pb-5">
                <h1 className="font-serif text-2xl sm:text-3xl md:text-4xl font-semibold text-[#123D2F] mb-2">{displayTitle}</h1>
                <p className="text-base sm:text-lg text-[#4B5F57] mb-3">by {displayAuthor}</p>

                {/* Rating and Book Info */}
                {book.rating && (
                  <div className="flex flex-wrap items-center justify-center gap-4 text-sm sm:text-base">
                    <div className="flex items-center gap-2">
                      <div className="flex items-center gap-0.5">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            className={`w-4 h-4 ${
                              star <= Math.round(book.rating!)
                                ? 'text-[#C49552] fill-[#C49552]'
                                : 'text-[#123D2F]/20'
                            }`}
                            strokeWidth={1.75}
                            aria-hidden="true"
                          />
                        ))}
                      </div>
                      <span className="font-semibold tabular-nums text-[#061610]">{book.rating.toFixed(2)}</span>
                      {book.ratingsCount && (
                        <span className="text-[#4B5F57]">({book.ratingsCount} ratings)</span>
                      )}
                    </div>

                    {book.publicationYear && (
                      <span className="text-[#4B5F57]">| {book.publicationYear}</span>
                    )}

                    {book.pageCount && (
                      <span className="text-[#4B5F57]">| {book.pageCount} pages</span>
                    )}
                  </div>
                )}
              </header>
            )}

            {/* Mobile Scroll Indicator - Only visible on mobile */}
            <div className="block md:hidden mb-6">
              <div className="flex flex-col items-center justify-center py-2 animate-bounce">
                <p className="text-sm text-[#4B5F57] font-medium mb-2">Scroll down to read more</p>
                <ArrowDown className="w-5 h-5 text-[#2F8A67] animate-pulse" strokeWidth={1.75} aria-hidden="true" />
              </div>
            </div>

            {/* Want to read the full book? Section */}
            {book && !loading && (
              <div className="mb-6 bg-[#F3EFE4] rounded-2xl p-5 text-center border border-[#123D2F]/10 shadow-sm relative overflow-hidden">
                <div className="relative z-10">
                  <h3 className="font-serif text-lg md:text-xl font-semibold text-[#123D2F] mb-1">
                    Want to read the full book?
                  </h3>
                  <p className="text-[#4B5F57] mb-4 text-xs md:text-sm">
                    Get the complete experience on your favorite platform
                  </p>

                  <div className="flex flex-wrap items-center justify-center gap-3">
                    {/* Dynamic Links */}
                    {book.amazonUrl && (
                      <a
                        href={book.amazonUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={STORE_BUTTON_CLASS}
                      >
                        <CheckCircle2 className="w-4 h-4 text-[#C49552] transition-transform group-hover:scale-110" strokeWidth={1.75} aria-hidden="true" />
                        <span>Amazon</span>
                      </a>
                    )}

                    {book.kindleUrl && (
                      <a
                        href={book.kindleUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={STORE_BUTTON_CLASS}
                      >
                        <Tablet className="w-4 h-4 text-[#123D2F] transition-transform group-hover:scale-110" strokeWidth={1.75} aria-hidden="true" />
                        <span>Kindle</span>
                      </a>
                    )}

                    {book.audibleUrl && (
                      <a
                        href={book.audibleUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={STORE_BUTTON_CLASS}
                      >
                        <Headphones className="w-4 h-4 text-[#2F8A67] transition-transform group-hover:scale-110" strokeWidth={1.75} aria-hidden="true" />
                        <span>Audible</span>
                      </a>
                    )}

                    {book.arabicPdfUrl && (
                      isAuthenticated ? (
                        <a
                          href={book.arabicPdfUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={STORE_BUTTON_CLASS}
                        >
                          <Download className="w-4 h-4 text-[#2F8A67] transition-transform group-hover:scale-110" strokeWidth={1.75} aria-hidden="true" />
                          <span>الكتاب بالعربية</span>
                        </a>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setShowSignUpModal(true)}
                          className={STORE_BUTTON_CLASS}
                        >
                          <Download className="w-4 h-4 text-[#2F8A67] transition-transform group-hover:scale-110" strokeWidth={1.75} aria-hidden="true" />
                          <span>الكتاب بالعربية</span>
                        </button>
                      )
                    )}

                    {/* Fallback for existing hardcoded books if no dynamic links are present */}
                    {!hasDynamicStoreLinks && (
                      fallbackLinks ? (
                        <>
                          {fallbackLinks.amazon && (
                            <a
                              href={fallbackLinks.amazon}
                              target="_blank"
                              rel="noopener noreferrer"
                              className={STORE_BUTTON_CLASS}
                            >
                              <CheckCircle2 className="w-4 h-4 text-[#C49552] transition-transform group-hover:scale-110" strokeWidth={1.75} aria-hidden="true" />
                              <span>Amazon</span>
                            </a>
                          )}
                          {fallbackLinks.kindle && (
                            <a
                              href={fallbackLinks.kindle}
                              target="_blank"
                              rel="noopener noreferrer"
                              className={STORE_BUTTON_CLASS}
                            >
                              <Tablet className="w-4 h-4 text-[#123D2F] transition-transform group-hover:scale-110" strokeWidth={1.75} aria-hidden="true" />
                              <span>Kindle</span>
                            </a>
                          )}
                          {fallbackLinks.audible && (
                            <a
                              href={fallbackLinks.audible}
                              target="_blank"
                              rel="noopener noreferrer"
                              className={STORE_BUTTON_CLASS}
                            >
                              <Headphones className="w-4 h-4 text-[#2F8A67] transition-transform group-hover:scale-110" strokeWidth={1.75} aria-hidden="true" />
                              <span>Audible</span>
                            </a>
                          )}
                        </>
                      ) : (
                        <>
                          <button type="button" className={STORE_BUTTON_CLASS}>
                            <CheckCircle2 className="w-4 h-4 text-[#C49552]" strokeWidth={1.75} aria-hidden="true" />
                            <span>Amazon</span>
                          </button>
                          <button type="button" className={STORE_BUTTON_CLASS}>
                            <Tablet className="w-4 h-4 text-[#123D2F]" strokeWidth={1.75} aria-hidden="true" />
                            <span>Kindle</span>
                          </button>
                          <button type="button" className={STORE_BUTTON_CLASS}>
                            <Headphones className="w-4 h-4 text-[#2F8A67]" strokeWidth={1.75} aria-hidden="true" />
                            <span>Audible</span>
                          </button>
                        </>
                      )
                    )}
                  </div>
                </div>
              </div>
            )}

            {loading && <Spinner />}
            {error && <ErrorMessage message={error} />}

            {summaryData && !loading && (
              <article>
                <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 sm:gap-6 mb-8">
                  <div className="lg:col-span-1">
                    {book && (
                      <div className="sticky top-6">
                        <div className="relative">
                          <img src={book.coverImageUrl} alt={`Cover of ${getBookTitle(book.id)}`} className="w-full h-auto rounded-xl shadow-md mb-4 ring-1 ring-[#123D2F]/10" />
                          {/* Favorite Button */}
                          <div className="absolute top-3 end-3">
                            <FavoriteButton bookId={book.id} size="md" />
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="lg:col-span-3">
                    <div className="bg-[#F3EFE4] rounded-2xl p-5 sm:p-6 shadow-sm border border-[#123D2F]/10 relative overflow-hidden">
                      <h2 className="font-serif text-xl sm:text-2xl font-semibold text-[#123D2F] mb-5 sm:mb-6 flex items-center">
                        <div className="p-2 sm:p-2.5 bg-[#123D2F] rounded-xl me-3 shadow-sm">
                          <Lightbulb className="w-5 h-5 sm:w-6 sm:h-6 text-[#C49552]" strokeWidth={1.75} aria-hidden="true" />
                        </div>
                        <span>{t('keyTakeaways') || 'Key Takeaways'}</span>
                      </h2>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                        {summaryData.keyTakeaways.map((takeaway, index) => {
                          // Remove markdown asterisks from takeaways
                          const cleanTakeaway = takeaway.replace(/\*\*/g, '').replace(/^\*\s*/, '').replace(/\*/g, '');
                          return (
                            <div
                              key={index}
                              className="group bg-[#FFFFFF] rounded-xl p-4 shadow-sm hover:shadow-md transition-[transform,box-shadow,border-color] duration-200 border border-[#123D2F]/10 hover:border-[#C49552]/50 hover:-translate-y-0.5 relative overflow-hidden"
                            >
                              {/* Number badge */}
                              <div className="absolute -top-1 -start-1 w-8 h-8 bg-[#123D2F] rounded-se-xl rounded-ss-lg flex items-center justify-center shadow-sm">
                                <span className="text-[#C49552] text-xs font-bold tabular-nums">{index + 1}</span>
                              </div>

                              <div className="relative z-10 ps-5 pt-1">
                                <p className="text-sm sm:text-base text-[#061610] leading-relaxed">{cleanTakeaway}</p>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-[#FFFFFF] rounded-2xl shadow-sm border border-[#123D2F]/10">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between p-4 sm:p-5 border-b border-[#123D2F]/10">
                    <h2 className="font-serif text-xl sm:text-2xl font-semibold text-[#123D2F] flex items-center mb-3 sm:mb-0">
                      <BookOpen className="w-5 h-5 sm:w-6 sm:h-6 me-2.5 text-[#2F8A67]" strokeWidth={1.75} aria-hidden="true" />
                      {t('detailedSummary') || 'Detailed Summary'}
                    </h2>
                    <div className="flex flex-wrap gap-3 sm:flex-nowrap sm:items-center sm:gap-4">
                      {isAuthenticated ? (
                        <button
                          type="button"
                          onClick={async () => {
                            if (!book) return;
                            const pdfToken = summaryPdfGuard.begin(summaryPdfIdentity);
                            if (!pdfToken) return;

                            const directPdfUrl = book.arabicPdfUrl || PDF_PATHS[book.id];
                            if (directPdfUrl) {
                              if (summaryPdfGuard.isCurrent(pdfToken)) {
                                window.open(directPdfUrl, '_blank', 'noopener,noreferrer');
                                trackEvent('summary_pdf_request', { content_id: book.id, content_language: currentLanguage, delivery_method: 'existing_pdf', surface });
                              }
                              return;
                            }

                            // For other books, generate PDF dynamically
                            // Lazy load jsPDF only when needed (saves 385KB from initial bundle!)
                            if (!summaryData || !summaryPdfGuard.isCurrent(pdfToken)) return;

                            try {
                              // Dynamic import - only loads when user clicks download
                              const { default: jsPDF } = await import('jspdf');

                              // Use English content for Arabic-style PDF since Arabic translations were removed
                              const doc = new jsPDF({
                                orientation: 'p',
                                unit: 'mm',
                                format: 'a4',
                                putOnlyUsedFonts: true
                              });

                              // Set RTL mode for Arabic-style layout
                              doc.setR2L(true);

                              const title = getBookTitle(book.id);
                              const author = getBookAuthor(book.id);

                              // Create the PDF with Arabic-style layout
                              doc.setFontSize(24);
                              doc.text(title, 190, 20, { align: 'right' });

                              doc.setFontSize(16);
                              doc.text(`By: ${author}`, 190, 30, { align: 'right' });

                              doc.setFontSize(18);
                              doc.text('Key Takeaways:', 190, 45, { align: 'right' });
                              doc.setFontSize(12);

                              let yPos = 55;
                              summaryData.keyTakeaways.forEach((takeaway) => {
                                const lines = doc.splitTextToSize(`• ${takeaway}`, 170);
                                doc.text(lines, 190, yPos, { align: 'right' });
                                yPos += 10 * lines.length;
                              });

                              doc.setFontSize(18);
                              yPos += 10;
                              doc.text('Detailed Summary:', 190, yPos, { align: 'right' });
                              doc.setFontSize(12);
                              yPos += 10;

                              const summaryLines = doc.splitTextToSize(summaryData.summary, 170);
                              doc.text(summaryLines, 190, yPos, { align: 'right' });

                              // Open in new tab using blob URL with proper MIME type
                              const pdfBlob = new Blob([doc.output('blob')], { type: 'application/pdf' });
                              const opened = openPdfBlobUrl(pdfBlob, {
                                canCommit: () => summaryPdfGuard.isCurrent(pdfToken),
                              });
                              if (opened) trackEvent('summary_pdf_request', { content_id: book.id, content_language: currentLanguage, delivery_method: 'generated_pdf', surface });
                            } catch (error) {
                              console.error('Error generating PDF:', error);
                              if (summaryPdfGuard.isCurrent(pdfToken)) {
                                alert('Failed to generate PDF. Please try again.');
                              }
                            }
                          }}
                          className="inline-flex items-center gap-2 rounded-xl border border-[#C49552]/40 bg-[#123D2F] px-5 py-2.5 text-sm font-bold text-[#FAF8F3] shadow-sm transition-[background-color,transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:bg-[#061610] hover:shadow-md active:scale-95"
                        >
                          <Download className="h-4 w-4 text-[#C49552]" strokeWidth={1.75} aria-hidden="true" />
                          <span className="arabic-btn">الكتاب بالعربية</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setShowSignUpModal(true)}
                          className="inline-flex items-center gap-2 rounded-xl border border-[#C49552]/40 bg-[#123D2F] px-5 py-2.5 text-sm font-bold text-[#FAF8F3] shadow-sm transition-[background-color,transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:bg-[#061610] hover:shadow-md active:scale-95"
                        >
                          <Download className="h-4 w-4 text-[#C49552]" strokeWidth={1.75} aria-hidden="true" />
                          <span className="arabic-btn">الكتاب بالعربية</span>
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="p-4 sm:p-6 md:p-8 bg-[#FAF8F3]/60 rounded-b-2xl">
                    <div className="prose prose-lg max-w-none text-[#061610]">
                      <div className="space-y-4 sm:space-y-6">
                        <HighlightableText bookId={bookId || ''}>
                          <MarkdownRenderer content={summaryData.summary} />
                        </HighlightableText>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Book Reviews Section */}
                {bookId && (
                  <BookReviews bookId={bookId} />
                )}

                {/* Google Preferred Source Card */}
                <div className="mt-8">
                  <GooglePreferredSource variant="card" language={currentLanguage === 'ar' ? 'ar' : 'en'} />
                </div>

                {/* Ko-fi Support Section */}
                <div className="mt-8 flex justify-center">
                  <a
                    href="https://ko-fi.com/ta7leel"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block transition-transform hover:scale-105 active:scale-95"
                  >
                    <img
                      src="/ko-fi icon.webp"
                      alt="Support us on Ko-fi"
                      className="h-12 w-auto"
                    />
                  </a>
                </div>
              </article>
            )}

            {/* Add Note Modal */}
            <AddNoteModal
              bookId={bookId || ''}
              isOpen={showAddNoteModal}
              onClose={() => setShowAddNoteModal(false)}
              surface={surface}
            />

            {/* Sign Up Prompt Modal */}
            <SignUpPromptModal
              isOpen={showSignUpModal}
              onClose={() => setShowSignUpModal(false)}
            />
          </div>
        </div>
      )}

      {showRedesignedLayout && (
        <>
          <AddNoteModal
            bookId={bookId || ''}
            isOpen={showAddNoteModal}
            onClose={() => setShowAddNoteModal(false)}
            surface={surface}
          />

          <SignUpPromptModal
            isOpen={showSignUpModal}
            onClose={() => setShowSignUpModal(false)}
          />
        </>
      )}

      {/* You May Also Like Section */}
      {
        book && currentLanguage === 'en' && (
          <YouMayAlsoLike
            currentBookId={book.id}
            currentBookCategory={book.category}
            books={books}
            maxBooks={8}
            getBookSummaryHref={(candidate) => getBookSummaryHref(candidate, surface)}
          />
        )
      }
    </>
  );
};

export default SummaryDetailPage;
