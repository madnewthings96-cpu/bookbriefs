import React, { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  BookOpen,
  CalendarDays,
  Check,
  CheckCircle2,
  Flame,
  Library,
  Lock,
  Medal,
  Pencil,
  Search,
  Sparkles,
  Target,
  Trash2,
  Trophy,
  X,
} from 'lucide-react';
import { useReadingChallenge } from '../contexts/ReadingChallengeContext';
import { useAuth } from '../contexts/AuthContext';
import { useBooks } from '../contexts/BooksContext';
import { Book } from '../types';
import { getBookSummaryHref, type ReadingSurface } from '../components/readingRouteModel';
import { useModalDialog } from '../hooks/useModalDialog';

const clamp = (value: number, min = 0, max = 100) => Math.min(Math.max(value, min), max);

interface ReadingChallengePageProps {
  surface?: ReadingSurface;
}

const ReadingChallengePage: React.FC<ReadingChallengePageProps> = ({ surface = 'public' }) => {
  const {
    challenge,
    loading,
    error: challengeLoadError,
    refreshChallenge,
    setGoal,
    deleteGoal,
    progress,
    isBookRead,
    markBookAsRead,
    unmarkBookAsRead,
  } = useReadingChallenge();
  const { isAuthenticated } = useAuth();
  const { books } = useBooks();
  const [goalInput, setGoalInput] = useState('');
  const [showGoalModal, setShowGoalModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const currentYear = new Date().getFullYear();

  const readBooks = useMemo(() => books.filter((book) => isBookRead(book.id)), [books, isBookRead]);
  const unreadBooks = useMemo(() => books.filter((book) => !isBookRead(book.id)), [books, isBookRead]);

  const categories = useMemo(() => {
    const uniqueCategories = Array.from(new Set(books.map((book) => book.category).filter(Boolean))).sort();
    return ['All', ...uniqueCategories];
  }, [books]);

  const filteredUnreadBooks = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return unreadBooks.filter((book) => {
      const matchesCategory = categoryFilter === 'All' || book.category === categoryFilter;
      const matchesQuery =
        normalizedQuery.length === 0 ||
        book.title.toLowerCase().includes(normalizedQuery) ||
        book.author.toLowerCase().includes(normalizedQuery) ||
        book.category.toLowerCase().includes(normalizedQuery);

      return matchesCategory && matchesQuery;
    });
  }, [categoryFilter, query, unreadBooks]);

  const rawPercentage = challenge?.goal ? (progress.current / challenge.goal) * 100 : 0;
  const displayPercentage = clamp(rawPercentage);
  const remainingBooks = challenge ? Math.max(challenge.goal - progress.current, 0) : 0;
  const today = new Date();
  const endOfYear = new Date(currentYear, 11, 31);
  const daysLeft = Math.max(Math.ceil((endOfYear.getTime() - today.getTime()) / 86400000), 0);
  const monthsLeft = Math.max(12 - today.getMonth(), 1);
  const monthlyPace = challenge ? Math.ceil(remainingBooks / monthsLeft) : 0;
  const nextMilestone = [1, 3, 5, 10, 20, 50, 100].find((target) => target > progress.current);
  const nextBooks = filteredUnreadBooks.slice(0, 12);
  const recentReadBooks = readBooks.slice(-6).reverse();
  const ringAccentColor = rawPercentage >= 100 ? '#2F8A67' : '#C49552';

  const achievements = [
    { label: 'First summary', detail: 'Read 1 book', target: 1, unlocked: progress.current >= 1, icon: BookOpen },
    { label: 'Three-book streak', detail: 'Read 3 books', target: 3, unlocked: progress.current >= 3, icon: Flame },
    { label: 'Committed reader', detail: 'Read 5 books', target: 5, unlocked: progress.current >= 5, icon: Medal },
    { label: 'Ten insights', detail: 'Read 10 books', target: 10, unlocked: progress.current >= 10, icon: Sparkles },
    { label: 'Goal complete', detail: 'Reach 100%', target: challenge?.goal || 0, unlocked: rawPercentage >= 100, icon: Trophy },
    { label: 'Over target', detail: 'Reach 150%', target: Math.ceil((challenge?.goal || 0) * 1.5), unlocked: rawPercentage >= 150, icon: Award },
  ];

  const earnedAchievementCount = achievements.filter((achievement) => achievement.unlocked).length;

  const openGoalModal = (preset?: number) => {
    setGoalInput(String(preset || challenge?.goal || ''));
    setError(null);
    setShowGoalModal(true);
  };

  const handleSetGoal = async () => {
    const goal = parseInt(goalInput, 10);
    if (!goal || goal <= 0 || goal > 1000) {
      setError('Please enter a valid goal between 1 and 1000.');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      await setGoal(goal);
      setShowGoalModal(false);
      setGoalInput('');
    } catch (err) {
      console.error('Error setting goal:', err);
      setError('Failed to set goal. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteGoal = async () => {
    setIsSubmitting(true);
    setError(null);

    try {
      await deleteGoal();
      setShowDeleteConfirm(false);
    } catch (err) {
      console.error('Error deleting goal:', err);
      setError('Failed to delete challenge. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleMarkRead = async (bookId: string) => {
    setError(null);
    try {
      await markBookAsRead(bookId);
    } catch (err) {
      console.error('Error marking book as read:', err);
      setError('Could not update this book. Please try again.');
    }
  };

  const handleUnmarkRead = async (bookId: string) => {
    setError(null);
    try {
      await unmarkBookAsRead(bookId);
    } catch (err) {
      console.error('Error unmarking book:', err);
      setError('Could not update this book. Please try again.');
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#FAF8F3] px-4 py-12 text-[#061610]">
        <div className="mx-auto grid min-h-[70vh] max-w-5xl items-center gap-8 lg:grid-cols-[1fr_0.86fr]">
          <div>
            <p className="mb-4 inline-flex items-center gap-2 rounded-full bg-[#FFFFFF] px-3.5 py-1.5 text-xs font-extrabold uppercase tracking-[0.14em] text-[#123D2F] ring-1 ring-[#C49552]/35 shadow-sm">
              <Target className="h-3.5 w-3.5 text-[#C49552]" strokeWidth={1.75} aria-hidden="true" />
              Reading challenge
            </p>
            <h1 className="max-w-2xl font-serif text-4xl font-semibold tracking-tight text-[#061610] md:text-6xl">
              Turn summaries into a visible reading habit.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-[#4B5F57]">
              Sign in to set a yearly target, mark summaries as read, and keep your next book visible.
            </p>
          </div>

          <div className="rounded-2xl bg-[#FFFFFF] p-6 ring-1 ring-[#123D2F]/10 shadow-[0_1px_2px_rgba(6,22,16,0.05),0_24px_60px_rgba(18,61,47,0.12)]">
            <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#F3EFE4] text-[#123D2F] ring-1 ring-[#C49552]/30">
              <BookOpen className="h-8 w-8 text-[#C49552]" strokeWidth={1.75} aria-hidden="true" />
            </div>
            <h2 className="font-serif text-2xl font-semibold text-[#061610]">Create your challenge</h2>
            <p className="mt-2 text-sm leading-6 text-[#4B5F57]">
              Your goal and completed books stay connected to your account.
            </p>
            <div className="mt-6 grid gap-3">
              <Link
                to="/signup"
                className="pressable inline-flex min-h-12 items-center justify-center rounded-xl bg-[#123D2F] px-5 py-3 text-sm font-bold text-[#FAF8F3] shadow-[0_14px_30px_rgba(18,61,47,0.22)] transition-[background-color,transform,box-shadow] duration-200 hover:bg-[#061610] hover:shadow-[0_18px_36px_rgba(6,22,16,0.28)]"
              >
                Sign up
              </Link>
              <Link
                to="/login"
                className="pressable inline-flex min-h-12 items-center justify-center rounded-xl bg-[#F3EFE4] px-5 py-3 text-sm font-bold text-[#123D2F] ring-1 ring-[#123D2F]/10 transition-[background-color,color] duration-200 hover:bg-[#123D2F] hover:text-[#FAF8F3]"
              >
                Log in
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (loading && !challenge) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FAF8F3] px-4">
        <div className="text-center">
          <div className="mx-auto mb-4 h-12 w-12 animate-spin rounded-full border-4 border-[#123D2F]/15 border-t-[#123D2F]"></div>
          <p className="font-semibold text-[#4B5F57]">Loading your reading challenge...</p>
        </div>
      </div>
    );
  }

  const PageElement = surface === 'dashboard' ? 'div' : 'main';

  return (
    <div className="min-h-screen bg-[#FAF8F3] pb-24 text-[#061610]">
      <section className="border-b border-[#123D2F]/10 bg-gradient-to-b from-[#FFFFFF] via-[#FAF8F3] to-[#F3EFE4]">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-[1fr_420px] lg:items-center">
            <div>
              <p className="mb-4 inline-flex items-center gap-2 rounded-full bg-[#123D2F] px-3.5 py-1.5 text-xs font-extrabold uppercase tracking-[0.14em] text-[#FAF8F3] shadow-sm">
                <CalendarDays className="h-3.5 w-3.5 text-[#C49552]" strokeWidth={1.75} aria-hidden="true" />
                {currentYear} Reading Challenge
              </p>
              <h1 className="max-w-3xl font-serif text-4xl font-semibold tracking-tight text-[#061610] md:text-6xl">
                Keep your next summary in sight.
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-7 text-[#4B5F57]">
                Set a target, mark summaries as read, and use the dashboard to choose the next book with less friction.
              </p>

              {!challenge && !challengeLoadError && (
                <div className="mt-7 flex flex-wrap gap-3">
                  {[12, 24, 52].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => openGoalModal(preset)}
                      className="pressable inline-flex min-h-11 items-center rounded-xl bg-[#FFFFFF] px-4 py-2 text-sm font-bold text-[#123D2F] ring-1 ring-[#123D2F]/12 shadow-sm transition-[background-color,color,border-color,transform] duration-200 hover:bg-[#123D2F] hover:text-[#FAF8F3]"
                    >
                      {preset} books
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-2xl bg-[#FFFFFF] p-5 ring-1 ring-[#123D2F]/10 shadow-[0_1px_2px_rgba(6,22,16,0.05),0_24px_60px_rgba(18,61,47,0.12)]">
              {challenge ? (
                <>
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#8C6429]">Progress</p>
                      <p className="mt-1 text-4xl font-black tracking-tight tabular-nums text-[#061610]">
                        {progress.current}
                        <span className="text-[#123D2F]/25">/{progress.goal}</span>
                      </p>
                    </div>
                    <div
                      className="grid h-28 w-28 place-items-center rounded-full"
                      style={{ background: `conic-gradient(${ringAccentColor} ${displayPercentage * 3.6}deg, #F3EFE4 0deg)` }}
                      aria-label={`${Math.round(displayPercentage)} percent complete`}
                    >
                      <div className="grid h-20 w-20 place-items-center rounded-full bg-[#FFFFFF] text-center shadow-inner">
                        <span className="text-2xl font-black tabular-nums text-[#123D2F]">{Math.round(displayPercentage)}%</span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 h-3 overflow-hidden rounded-full bg-[#F3EFE4]">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#C49552] via-[#2F8A67] to-[#123D2F] transition-[width] duration-500"
                      style={{ width: `${displayPercentage}%` }}
                    />
                  </div>

                  <div className="mt-5 grid grid-cols-3 gap-2">
                    <Metric label="Remaining" value={remainingBooks} />
                    <Metric label="Days left" value={daysLeft} />
                    <Metric label="Monthly pace" value={monthlyPace} />
                  </div>

                  <div className="mt-5 flex flex-col gap-2 sm:flex-row">
                    <button
                      type="button"
                      onClick={() => openGoalModal()}
                      className="pressable inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-[#123D2F] px-4 py-2 text-sm font-bold text-[#FAF8F3] transition-[background-color,transform] duration-200 hover:bg-[#061610]"
                    >
                      <Pencil className="h-4 w-4 text-[#C49552]" strokeWidth={1.75} aria-hidden="true" />
                      Update goal
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowDeleteConfirm(true)}
                      className="pressable inline-flex min-h-11 items-center justify-center rounded-xl bg-red-50 px-4 py-2 text-sm font-bold text-red-700 transition-[background-color,transform] duration-200 hover:bg-red-100"
                      aria-label="Delete reading challenge"
                    >
                      <Trash2 className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                    </button>
                  </div>
                </>
              ) : challengeLoadError ? (
                <div className="py-3" role="alert">
                  <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-600">
                    <Target className="h-7 w-7" strokeWidth={1.75} aria-hidden="true" />
                  </div>
                  <h2 className="font-serif text-2xl font-semibold text-[#061610]">Your challenge is unavailable</h2>
                  <p className="mt-2 text-sm leading-6 text-[#4B5F57]">We couldn&apos;t confirm your current challenge. Retry before creating a new goal.</p>
                  <button
                    type="button"
                    onClick={refreshChallenge}
                    className="pressable mt-6 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#123D2F] px-5 py-3 text-sm font-bold text-[#FAF8F3] hover:bg-[#061610]"
                  >
                    Try again
                  </button>
                </div>
              ) : (
                <div className="py-3">
                  <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F3EFE4] text-[#C49552] ring-1 ring-[#C49552]/30">
                    <Target className="h-7 w-7" strokeWidth={1.75} aria-hidden="true" />
                  </div>
                  <h2 className="font-serif text-2xl font-semibold text-[#061610]">Set your target</h2>
                  <p className="mt-2 text-sm leading-6 text-[#4B5F57]">
                    Choose a number that feels useful. You can update it later.
                  </p>
                  <button
                    type="button"
                    onClick={() => openGoalModal(12)}
                    className="pressable mt-6 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#123D2F] px-5 py-3 text-sm font-bold text-[#FAF8F3] shadow-[0_14px_30px_rgba(18,61,47,0.22)] transition-[background-color,transform,box-shadow] duration-200 hover:bg-[#061610] hover:shadow-[0_18px_36px_rgba(6,22,16,0.28)]"
                  >
                    Start challenge
                    <ArrowRight className="h-4 w-4 text-[#C49552]" strokeWidth={1.75} aria-hidden="true" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <PageElement className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {challengeLoadError && (
          <div className="mb-6 flex flex-wrap items-start justify-between gap-3 rounded-2xl bg-red-50 p-4 text-sm font-semibold text-red-700 ring-1 ring-red-100" role="alert">
            <div className="flex items-start gap-3">
              <X className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
              <div>
                <p>{challengeLoadError}</p>
                <p className="mt-1 font-medium text-red-600">Your visible challenge data remains available. Retry to sync the latest state.</p>
              </div>
            </div>
            <button type="button" onClick={refreshChallenge} className="min-h-11 rounded-xl bg-white px-4 py-2 font-bold text-red-700 ring-1 ring-red-200 hover:bg-red-100">
              Try again
            </button>
          </div>
        )}

        {loading && challenge && (
          <p className="mb-6 rounded-xl bg-[#F3EFE4] px-4 py-3 text-sm font-semibold text-[#123D2F] ring-1 ring-[#C49552]/30" role="status">
            Refreshing your reading challenge…
          </p>
        )}

        {error && (
          <div className="mb-6 flex items-start gap-3 rounded-2xl bg-red-50 p-4 text-sm font-semibold text-red-700 ring-1 ring-red-100">
            <X className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
            {error}
          </div>
        )}

        {challenge && (
          <div className="grid gap-6 lg:grid-cols-[0.72fr_1.28fr]">
            <div className="space-y-6">
              <section className="rounded-2xl bg-[#FFFFFF] p-5 shadow-[0_1px_2px_rgba(6,22,16,0.04),0_14px_32px_rgba(18,61,47,0.06)] ring-1 ring-[#123D2F]/10">
                <div className="mb-4 flex items-center justify-between gap-3">
                  <div>
                    <h2 className="font-serif text-xl font-semibold text-[#061610]">Milestones</h2>
                    <p className="mt-1 text-sm text-[#4B5F57]">{earnedAchievementCount} of {achievements.length} unlocked</p>
                  </div>
                  <Award className="h-5 w-5 text-[#C49552]" strokeWidth={1.75} aria-hidden="true" />
                </div>

                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
                  {achievements.map((achievement) => {
                    const Icon = achievement.unlocked ? achievement.icon : Lock;
                    return (
                      <div
                        key={achievement.label}
                        className={`flex items-center gap-3 rounded-2xl p-3 ring-1 transition-[background-color,opacity] duration-200 ${
                          achievement.unlocked
                            ? 'bg-[#F3EFE4] ring-[#C49552]/40'
                            : 'bg-[#FAF8F3] opacity-70 ring-[#123D2F]/10'
                        }`}
                      >
                        <span
                          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                            achievement.unlocked
                              ? 'bg-[#123D2F] text-[#C49552] shadow-sm'
                              : 'bg-[#FFFFFF] text-[#4B5F57]/60 ring-1 ring-[#123D2F]/10'
                          }`}
                        >
                          <Icon className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
                        </span>
                        <span className="min-w-0">
                          <span className="block text-sm font-bold text-[#061610]">{achievement.label}</span>
                          <span className="block text-xs font-medium text-[#4B5F57]">{achievement.detail}</span>
                        </span>
                        {achievement.unlocked && (
                          <CheckCircle2 className="ms-auto h-5 w-5 shrink-0 text-[#2F8A67]" strokeWidth={1.75} aria-hidden="true" />
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>

              <section className="rounded-2xl bg-[#FFFFFF] p-5 shadow-[0_1px_2px_rgba(6,22,16,0.04),0_14px_32px_rgba(18,61,47,0.06)] ring-1 ring-[#123D2F]/10">
                <div className="mb-4 flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#2F8A67]/12 text-[#2F8A67]">
                    <Check className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
                  </div>
                  <div>
                    <h2 className="font-serif text-xl font-semibold text-[#061610]">Read shelf</h2>
                    <p className="text-sm text-[#4B5F57]">{readBooks.length} completed summaries</p>
                  </div>
                </div>

                {recentReadBooks.length > 0 ? (
                  <div className="grid grid-cols-3 gap-3">
                    {recentReadBooks.map((book) => (
                      <div key={book.id} className="group relative">
                        <Link to={getBookSummaryHref(book, surface)} className="block">
                          <img
                            src={book.coverImageUrl}
                            alt={book.title}
                            className="aspect-[2/3] w-full rounded-xl object-cover shadow-[0_10px_22px_rgba(6,22,16,0.14)] transition-transform duration-200 group-hover:-translate-y-1"
                            loading="lazy"
                          />
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleUnmarkRead(book.id)}
                          className={`pressable absolute end-1.5 top-1.5 flex items-center justify-center rounded-xl bg-[#2F8A67] text-white shadow-[0_10px_22px_rgba(6,22,16,0.18)] transition-[background-color,transform] duration-200 hover:bg-red-600 ${surface === 'dashboard' ? 'min-h-11 h-11 w-11' : 'h-8 w-8'}`}
                          aria-label={`Mark ${book.title} as unread`}
                        >
                          <Check className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="rounded-2xl bg-[#FAF8F3] p-4 text-sm leading-6 text-[#4B5F57] ring-1 ring-[#123D2F]/8">
                    Mark your first summary as read and it will appear here.
                  </div>
                )}
              </section>
            </div>

            <section className="rounded-2xl bg-[#FFFFFF] p-5 shadow-[0_1px_2px_rgba(6,22,16,0.04),0_14px_32px_rgba(18,61,47,0.06)] ring-1 ring-[#123D2F]/10">
              <div className="mb-5 flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
                <div>
                  <h2 className="font-serif text-2xl font-semibold text-[#061610]">Choose your next summary</h2>
                  <p className="mt-1 text-sm text-[#4B5F57]">
                    {nextMilestone ? `${nextMilestone - progress.current} more to reach ${nextMilestone}.` : 'Every new summary extends your streak.'}
                  </p>
                </div>

                <div className="flex flex-col gap-2 sm:flex-row">
                  <div className="relative">
                    <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4B5F57]" strokeWidth={1.75} aria-hidden="true" />
                    <input
                      type="search"
                      value={query}
                      onChange={(event) => setQuery(event.target.value)}
                      placeholder="Search books"
                      className="h-11 w-full rounded-xl bg-[#FAF8F3] ps-10 pe-3 text-sm font-semibold text-[#061610] outline-none ring-1 ring-[#123D2F]/12 transition-[background-color,box-shadow] duration-200 placeholder:text-[#4B5F57]/70 focus:bg-[#FFFFFF] focus:ring-2 focus:ring-[#2F8A67]/40 sm:w-56"
                    />
                  </div>
                  <select
                    value={categoryFilter}
                    onChange={(event) => setCategoryFilter(event.target.value)}
                    className="h-11 rounded-xl bg-[#FAF8F3] px-3 text-sm font-semibold text-[#061610] outline-none ring-1 ring-[#123D2F]/12 transition-[background-color,box-shadow] duration-200 focus:bg-[#FFFFFF] focus:ring-2 focus:ring-[#2F8A67]/40"
                    aria-label="Filter by category"
                  >
                    {categories.map((category) => (
                      <option key={category} value={category}>{category}</option>
                    ))}
                  </select>
                </div>
              </div>

              {nextBooks.length > 0 ? (
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4">
                  {nextBooks.map((book) => (
                    <BookChallengeCard
                      key={book.id}
                      book={book}
                      isRead={false}
                      surface={surface}
                      onToggle={() => handleMarkRead(book.id)}
                    />
                  ))}
                </div>
              ) : (
                <div className="rounded-2xl bg-[#FAF8F3] p-8 text-center ring-1 ring-[#123D2F]/8">
                  <Library className="mx-auto mb-3 h-8 w-8 text-[#C49552]" strokeWidth={1.75} aria-hidden="true" />
                  <h3 className="font-serif text-lg font-semibold text-[#061610]">No books match this filter</h3>
                  <p className="mt-1 text-sm text-[#4B5F57]">Clear search or choose another category.</p>
                </div>
              )}
            </section>
          </div>
        )}
      </PageElement>

      {showGoalModal && (
        <GoalModal
          challengeGoal={challenge?.goal}
          currentYear={currentYear}
          error={error}
          goalInput={goalInput}
          isSubmitting={isSubmitting}
          setError={setError}
          setGoalInput={setGoalInput}
          onClose={() => {
            setShowGoalModal(false);
            setGoalInput('');
            setError(null);
          }}
          onSubmit={handleSetGoal}
        />
      )}

      {showDeleteConfirm && (
        <DeleteChallengeModal
          currentYear={currentYear}
          error={error}
          isSubmitting={isSubmitting}
          onClose={() => {
            setShowDeleteConfirm(false);
            setError(null);
          }}
          onDelete={handleDeleteGoal}
        />
      )}
    </div>
  );
};

interface MetricProps {
  label: string;
  value: number;
}

const Metric: React.FC<MetricProps> = ({ label, value }) => (
  <div className="rounded-xl bg-[#FAF8F3] p-3 text-center ring-1 ring-[#123D2F]/10">
    <p className="text-xl font-black tabular-nums text-[#123D2F]">{value}</p>
    <p className="mt-1 text-[11px] font-bold uppercase tracking-[0.12em] text-[#4B5F57]">{label}</p>
  </div>
);

interface BookChallengeCardProps {
  book: Book;
  isRead: boolean;
  surface: ReadingSurface;
  onToggle: () => void;
}

const BookChallengeCard: React.FC<BookChallengeCardProps> = ({ book, isRead, surface, onToggle }) => (
  <div className="group">
    <div className="relative">
      <Link to={getBookSummaryHref(book, surface)} className="block overflow-hidden rounded-xl bg-[#F3EFE4] shadow-[0_10px_24px_rgba(6,22,16,0.10)] ring-1 ring-[#123D2F]/10">
        <img
          src={book.coverImageUrl}
          alt={book.title}
          className="aspect-[2/3] w-full object-cover transition-transform duration-300 group-hover:scale-105"
          loading="lazy"
        />
      </Link>
      <button
        type="button"
        onClick={onToggle}
        className={`pressable absolute end-2 top-2 flex items-center justify-center rounded-xl shadow-[0_10px_22px_rgba(6,22,16,0.18)] transition-[background-color,color,transform] duration-200 ${surface === 'dashboard' ? 'min-h-11 h-11 w-11' : 'h-9 w-9'} ${
          isRead ? 'bg-[#2F8A67] text-white hover:bg-red-600' : 'bg-[#FFFFFF] text-[#4B5F57] hover:bg-[#2F8A67] hover:text-white'
        }`}
        aria-label={isRead ? `Mark ${book.title} as unread` : `Mark ${book.title} as read`}
      >
        {isRead ? <Check className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" /> : <CheckCircle2 className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />}
      </button>
    </div>
    <Link to={getBookSummaryHref(book, surface)} className="mt-3 block">
      <h3 className="line-clamp-2 text-sm font-bold leading-5 text-[#061610] transition-colors duration-200 group-hover:text-[#2F8A67]">{book.title}</h3>
      <p className="mt-1 line-clamp-1 text-xs font-medium text-[#4B5F57]">{book.author}</p>
    </Link>
  </div>
);

interface GoalModalProps {
  challengeGoal?: number;
  currentYear: number;
  error: string | null;
  goalInput: string;
  isSubmitting: boolean;
  setError: (error: string | null) => void;
  setGoalInput: (value: string) => void;
  onClose: () => void;
  onSubmit: () => void;
}

const GoalModal: React.FC<GoalModalProps> = ({
  challengeGoal,
  currentYear,
  error,
  goalInput,
  isSubmitting,
  setError,
  setGoalInput,
  onClose,
  onSubmit,
}) => {
  const goalInputRef = useRef<HTMLInputElement>(null);
  const dialogRef = useModalDialog({ open: true, onClose, initialFocusRef: goalInputRef });

  return (
  <div className="fixed inset-0 z-[70] flex items-center justify-center bg-[#061610]/50 p-4 backdrop-blur-sm" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
    <div ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="reading-goal-modal-title" tabIndex={-1} className="w-full max-w-md rounded-2xl bg-[#FFFFFF] p-6 ring-1 ring-[#123D2F]/12 shadow-[0_24px_70px_rgba(6,22,16,0.28)]">
      <div className="mb-5 flex items-start justify-between gap-4">
        <div>
          <h3 id="reading-goal-modal-title" className="font-serif text-2xl font-semibold text-[#061610]">{challengeGoal ? 'Update your goal' : 'Set your reading goal'}</h3>
          <p className="mt-2 text-sm leading-6 text-[#4B5F57]">How many summaries do you want to finish in {currentYear}?</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="pressable flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FAF8F3] text-[#4B5F57] ring-1 ring-[#123D2F]/10 transition-[background-color,color] duration-200 hover:bg-[#123D2F] hover:text-[#FAF8F3]"
          aria-label="Close goal modal"
        >
          <X className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
        </button>
      </div>

      {error && (
        <div className="mb-4 rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-700 ring-1 ring-red-100">
          {error}
        </div>
      )}

      <label className="mb-2 block text-sm font-bold text-[#123D2F]" htmlFor="reading-goal">
        Goal
      </label>
      <input
        id="reading-goal"
        type="number"
        value={goalInput}
        onChange={(event) => {
          setGoalInput(event.target.value);
          setError(null);
        }}
        onKeyDown={(event) => {
          if (event.key === 'Enter' && !isSubmitting) {
            onSubmit();
          }
        }}
        placeholder={challengeGoal ? String(challengeGoal) : '12'}
        className="h-12 w-full rounded-xl bg-[#FAF8F3] px-4 text-base font-bold text-[#061610] outline-none ring-1 ring-[#123D2F]/12 transition-[background-color,box-shadow] duration-200 focus:bg-[#FFFFFF] focus:ring-2 focus:ring-[#2F8A67]/40"
        min="1"
        max="1000"
        ref={goalInputRef}
        disabled={isSubmitting}
      />

      <div className="mt-4 flex flex-wrap gap-2">
        {[12, 24, 52].map((preset) => (
          <button
            key={preset}
            type="button"
            onClick={() => setGoalInput(String(preset))}
            className="pressable min-h-10 rounded-xl bg-[#F3EFE4] px-3 py-2 text-sm font-bold text-[#123D2F] transition-[background-color,color] duration-200 hover:bg-[#123D2F] hover:text-[#FAF8F3]"
          >
            {preset}
          </button>
        ))}
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={onClose}
          disabled={isSubmitting}
          className="pressable min-h-12 rounded-xl bg-[#F3EFE4] px-4 py-3 text-sm font-bold text-[#123D2F] transition-[background-color,color] duration-200 hover:bg-[#E7E0CE] disabled:cursor-not-allowed disabled:opacity-50"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={onSubmit}
          disabled={!goalInput || parseInt(goalInput, 10) <= 0 || isSubmitting}
          className="pressable inline-flex min-h-12 items-center justify-center rounded-xl bg-[#123D2F] px-4 py-3 text-sm font-bold text-[#FAF8F3] transition-[background-color,opacity,box-shadow] duration-200 hover:bg-[#061610] hover:shadow-[0_14px_30px_rgba(18,61,47,0.22)] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isSubmitting ? 'Saving...' : challengeGoal ? 'Update' : 'Set goal'}
        </button>
      </div>
    </div>
  </div>
  );
};

interface DeleteChallengeModalProps {
  currentYear: number;
  error: string | null;
  isSubmitting: boolean;
  onClose: () => void;
  onDelete: () => void;
}

const DeleteChallengeModal: React.FC<DeleteChallengeModalProps> = ({ currentYear, error, isSubmitting, onClose, onDelete }) => {
  const cancelButtonRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useModalDialog({ open: true, onClose, initialFocusRef: cancelButtonRef });

  return (
  <div className="fixed inset-0 z-[70] flex items-center justify-center bg-[#061610]/50 p-4 backdrop-blur-sm" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
    <div ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="delete-challenge-modal-title" tabIndex={-1} className="w-full max-w-md rounded-2xl bg-[#FFFFFF] p-6 text-center ring-1 ring-[#123D2F]/12 shadow-[0_24px_70px_rgba(6,22,16,0.28)]">
      <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-600">
        <Trash2 className="h-7 w-7" strokeWidth={1.75} aria-hidden="true" />
      </div>
      <h3 id="delete-challenge-modal-title" className="font-serif text-2xl font-semibold text-[#061610]">Delete challenge?</h3>
      <p className="mt-2 text-sm leading-6 text-[#4B5F57]">
        This will delete your {currentYear} reading challenge and progress. This action cannot be undone.
      </p>

      {error && (
        <div className="mt-4 rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-700 ring-1 ring-red-100">
          {error}
        </div>
      )}

      <div className="mt-6 grid grid-cols-2 gap-3">
        <button
          ref={cancelButtonRef}
          type="button"
          onClick={onClose}
          disabled={isSubmitting}
          className="pressable min-h-12 rounded-xl bg-[#F3EFE4] px-4 py-3 text-sm font-bold text-[#123D2F] transition-[background-color,color] duration-200 hover:bg-[#E7E0CE] disabled:cursor-not-allowed disabled:opacity-50"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={onDelete}
          disabled={isSubmitting}
          className="pressable min-h-12 rounded-xl bg-red-600 px-4 py-3 text-sm font-bold text-white transition-[background-color,opacity] duration-200 hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isSubmitting ? 'Deleting...' : 'Delete'}
        </button>
      </div>
    </div>
  </div>
  );
};

export default ReadingChallengePage;
