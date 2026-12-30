import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import PipValueCalculator from '../components/PipValueCalculator';
import PositionSizeCalculator from '../components/PositionSizeCalculator';
import FIRECalculator from '../components/FIRECalculator';
import CompoundCalculator from '../components/CompoundCalculator';
import AdSenseSlot from '../components/AdSenseSlot';
import StructuredData from '../components/StructuredData';
import useSEO from '../hooks/useSEO';
import {
  AlertTriangle,
  BookOpen,
  CalendarDays,
  Calculator,
  Check,
  CheckCircle2,
  ChevronRight,
  Code2,
  Copy,
  Flame,
  Globe,
  HelpCircle,
  LineChart,
  Scale,
  ShieldCheck,
  Table2,
  Target,
  TrendingUp,
  WalletCards,
  Wrench,
} from 'lucide-react';
import { CALCULATOR_ROUTES, SITE_URL, canonicalRoutePath, getCalculatorAlternates } from '../utils/seoConfig';
import type { CalculatorLanguage, CalculatorRoute } from '../utils/seoConfig';
import { getBookSummaryHref, type ReadingSurface } from '../components/readingRouteModel';

type CalculatorTab = 'pipValue' | 'positionSize' | 'fire' | 'compound';

const calculatorTabs = [
  {
    id: 'positionSize' as const,
    icon: Scale,
  },
  {
    id: 'pipValue' as const,
    icon: Calculator,
  },
  {
    id: 'fire' as const,
    icon: Flame,
  },
  {
    id: 'compound' as const,
    icon: TrendingUp,
  },
];

const calculatorTabLabels: Record<
  CalculatorLanguage,
  Record<CalculatorTab, { label: string; shortLabel: string }>
> = {
  en: {
    positionSize: { label: 'Position Size', shortLabel: 'Position' },
    pipValue: { label: 'Pip Value', shortLabel: 'Pip Value' },
    fire: { label: 'FIRE Freedom', shortLabel: 'FIRE' },
    compound: { label: 'Compound Growth', shortLabel: 'Compound' },
  },
  ar: {
    positionSize: { label: 'حجم الصفقة واللوت', shortLabel: 'اللوت' },
    pipValue: { label: 'قيمة النقطة', shortLabel: 'النقطة' },
    fire: { label: 'الحرية المالية', shortLabel: 'FIRE' },
    compound: { label: 'الفائدة المركبة', shortLabel: 'المركبة' },
  },
};

const calculatorDetails: Record<
  CalculatorLanguage,
  Record<
    CalculatorTab,
    {
      eyebrow: string;
      title: string;
      description: string;
      formulaLabel: string;
      formula: string;
      checks: string[];
    }
  >
> = {
  en: {
    positionSize: {
      eyebrow: 'Risk First Architecture',
      title: 'Size the trade before you take the risk.',
      description:
        'Position sizing protects capital longevity. Start with the fixed dollar amount or percentage you are willing to risk, then let math translate it into lots.',
      formulaLabel: 'Underlying Formula',
      formula: 'Risk Amount ($) / ((Stop Loss Pips x Pip Value) + Commission) = Standard Lots',
      checks: [
        'Lock in maximum risk percentage (e.g. 0.5-2%) before entering',
        'Measure technical stop loss distance from your setup structure',
        'Gold (XAU/USD) is denominated in $0.01 points ($1.00 per point per standard lot)',
      ],
    },
    pipValue: {
      eyebrow: 'Market Sensitivity',
      title: 'Turn price points into tangible capital.',
      description:
        'Pip valuation allows you to assess the monetary consequence of a move before executing, ensuring risk-reward alignment.',
      formulaLabel: 'Underlying Formula',
      formula: 'Pip Value x Pips Moved x Lot Size = Trade P&L Impact',
      checks: [
        'Check whether the pair is Direct, Indirect, or a Cross pair',
        'Ensure the output is denominated in your account currency',
        'Account for JPY 2-decimal pricing vs standard 4-decimal forex pricing',
      ],
    },
    fire: {
      eyebrow: 'Long-Range Freedom',
      title: 'Calculate your financial independence number.',
      description:
        'The FIRE equation leverages the 25x Annual Expenses rule (4% Safe Withdrawal Rate) to define the portfolio threshold where work becomes optional.',
      formulaLabel: 'Trinity Rule of Thumb',
      formula: 'Annual Lifestyle Expenses x 25 = Minimum Target Portfolio',
      checks: [
        'Base expenses on true annual living costs including healthcare and taxes',
        'Model realistic long-term real returns (5-7% after inflation)',
        'Adjust safe withdrawal rate (3.5% vs 4%) for early retirement horizons',
      ],
    },
    compound: {
      eyebrow: 'Exponential Compounding',
      title: 'Harness the mathematical engine of wealth.',
      description:
        'Compounding rewards patient consistency. Small, regular deposits compound aggressively once the portfolio reaches critical mass.',
      formulaLabel: 'Future Value Formula',
      formula: 'FV = PV(1 + r/n)^(nt) + PMT x [((1 + r/n)^(nt) - 1) / (r/n)]',
      checks: [
        'Distinguish your total deposited principal from earned interest',
        'Test multi-decade horizons (15, 20, 30 years) to see hockey-stick curve',
        'Automate monthly deposits to remove emotional timing friction',
      ],
    },
  },
  ar: {
    positionSize: {
      eyebrow: 'هيكلة المخاطر أولا',
      title: 'حدد حجم الصفقة قبل المخاطرة برأس المال.',
      description:
        'إدارة حجم الصفقة تحمي استمرارية حسابك. ابدأ بالمبلغ الثابت أو النسبة المئوية التي تقبل خسارتها، ودع الرياضيات تحوّلها إلى لوت دقيق.',
      formulaLabel: 'المعادلة الأساسية',
      formula: 'مبلغ المخاطرة / ((وقف الخسارة بالنقاط x قيمة النقطة) + العمولة) = اللوت القياسي',
      checks: [
        'ثبّت أقصى نسبة مخاطرة (مثل 0.5% إلى 2%) قبل الدخول',
        'قس مسافة وقف الخسارة الفنية بدقة من هيكل الصفقة',
        'الذهب (XAU/USD) يُسعَّر بنقاط 0.01$ (1.00$ لكل نقطة في اللوت القياسي)',
      ],
    },
    pipValue: {
      eyebrow: 'حساسية الحركة السعرية',
      title: 'حوّل النقاط السعرية إلى أثر مالي واضح.',
      description:
        'معرفة قيمة النقطة مسبقا تمنحك تصورا دقيقا لقيمة الربح أو الخسارة المحتملة قبل تنفيذ الأمر، مما يضبط نسبة العائد للمخاطرة.',
      formulaLabel: 'المعادلة الأساسية',
      formula: 'قيمة النقطة x عدد النقاط x حجم اللوت = الأثر المالي للحركة',
      checks: [
        'تحقق مما إذا كان الزوج مباشرا أم غير مباشر أم تقاطعيا',
        'تأكد من عرض النتيجة بعملة حسابك الفعلية (USD / SAR / AED / EUR / GBP)',
        'انتبه لاختلاف تسعير أزواج الين (0.01) عن الأزواج القياسية (0.0001)',
      ],
    },
    fire: {
      eyebrow: 'حرية طويلة الأجل',
      title: 'احسب رقم الاستقلال المالي الخاص بك.',
      description:
        'تعتمد معادلة الحرية المالية على قاعدة 25 ضعف المصاريف السنوية (معدل سحب آمن 4%) لتحديد حجم المحفظة الذي يجعل العمل خيارا لا ضرورة.',
      formulaLabel: 'قاعدة ترينيتي الإرشادية',
      formula: 'المصاريف السنوية x 25 = الحد الأدنى للمحفظة المستهدفة',
      checks: [
        'اعتمد على المصاريف الفعلية السنوية شاملة السكن والصحة والالتزامات',
        'اختبر عوائد حقيقية واقعية بعد التضخم (5% إلى 7%)',
        'عدّل معدل السحب الآمن (3.5% مقابل 4%) عند التخطيط لتقاعد مبكر طويل',
      ],
    },
    compound: {
      eyebrow: 'التراكم الأُسّي',
      title: 'استفد من المحرك الرياضي لبناء الثروة.',
      description:
        'الفائدة المركبة تكافئ الصبر والاستمرارية. الإيداعات الصغيرة المنتظمة تتسارع بقوة بمجرد وصول المحفظة إلى حجم مؤثر.',
      formulaLabel: 'معادلة القيمة المستقبلية',
      formula: 'FV = PV(1 + r/n)^(nt) + PMT x [((1 + r/n)^(nt) - 1) / (r/n)]',
      checks: [
        'فرّق بين إجمالي رأس المال المودَع والأرباح المركبة المكتسبة',
        'اختبر مدد استثمار طويلة (15 و20 و30 سنة) لرؤية أثر التضاعف',
        'فعّل الإيداعات الشهرية التلقائية لتجنب تردد التوقيت العاطفي',
      ],
    },
  },
};

const valuePillars: Record<
  CalculatorLanguage,
  Array<{ title: string; body: string; icon: typeof ShieldCheck }>
> = {
  en: [
    {
      title: 'Risk First Philosophy',
      body: 'Never let emotional confidence dictate lot size. The math precedes the entry.',
      icon: ShieldCheck,
    },
    {
      title: 'Long-Range Thinking',
      body: 'FIRE targets and compounding curves are navigational systems, not short-term guarantees.',
      icon: LineChart,
    },
    {
      title: 'Read & Apply',
      body: 'Pair calculations with distilled summaries on psychology, behavioral discipline, and wealth.',
      icon: WalletCards,
    },
  ],
  ar: [
    {
      title: 'المخاطرة أولا',
      body: 'لا تجعل الثقة العاطفية تحدد حجم اللوت أبدا. الرياضيات تسبق الدخول في أي صفقة.',
      icon: ShieldCheck,
    },
    {
      title: 'تفكير طويل الأجل',
      body: 'أهداف الحرية المالية ومنحنيات الفائدة المركبة هي بوصلة تخطيط وليست ضمانات قصيرة المدى.',
      icon: LineChart,
    },
    {
      title: 'اقرأ وطبّق',
      body: 'ادمج الحسابات الرقمية مع ملخصات مركّزة في علم النفس والانضباط وبناء الثروة.',
      icon: WalletCards,
    },
  ],
};

const defaultCalculatorRoute = CALCULATOR_ROUTES.find(
  (route) => route.path === '/calculators'
) as CalculatorRoute;

const normalizeCalculatorPath = (path: string): string => path.replace(/\/+$/, '') || '/';

const getCalculatorRoute = (path: string): CalculatorRoute => {
  const normalized = normalizeCalculatorPath(path);
  return (
    CALCULATOR_ROUTES.find((route) => normalizeCalculatorPath(route.path) === normalized) ??
    defaultCalculatorRoute
  );
};

export const normalizeDashboardCalculatorPath = (pathname: string) => {
  const normalized = (pathname.replace(/\/+$/, '') || '/').toLowerCase();
  if (normalized === '/dashboard/calculators') return '/calculators';
  const prefix = '/dashboard/calculators/';
  return normalized.startsWith(prefix) ? `/calculators/${normalized.slice(prefix.length)}` : normalized;
};

const getDashboardCalculatorHref = (path: string) => {
  const route = getCalculatorRoute(path);
  if (route.path === '/calculators') return '/dashboard/calculators';
  const englishRoute = CALCULATOR_ROUTES.find(
    (candidate) => candidate.language === 'en' && candidate.tabId === route.tabId,
  );
  return `/dashboard${englishRoute?.path || '/calculators'}`;
};

const getCalculatorPath = (
  tabId: CalculatorTab,
  language: CalculatorLanguage,
  surface: ReadingSurface = 'public',
): string => {
  const publicPath =
    CALCULATOR_ROUTES.find((route) => route.tabId === tabId && route.language === language)?.path ??
    CALCULATOR_ROUTES.find((route) => route.tabId === tabId && route.language === 'en')?.path ??
    '/calculators';
  return surface === 'dashboard' ? getDashboardCalculatorHref(publicPath) : canonicalRoutePath(publicPath);
};

const getLanguageToggleTarget = (route: CalculatorRoute): { to: string; label: string; lang: CalculatorLanguage } => {
  if (route.language === 'ar') {
    const enMatch = CALCULATOR_ROUTES.find(
      (candidate) => candidate.language === 'en' && candidate.tabId === route.tabId,
    );
    return {
      to: canonicalRoutePath(enMatch?.path ?? '/calculators'),
      label: 'English',
      lang: 'en',
    };
  }
  const arMatch = route.tabId
    ? CALCULATOR_ROUTES.find((candidate) => candidate.language === 'ar' && candidate.tabId === route.tabId)
    : CALCULATOR_ROUTES.find((candidate) => candidate.path === '/ar/tools/position-size-calculator');
  return {
    to: canonicalRoutePath(arMatch?.path ?? '/ar/tools/position-size-calculator'),
    label: 'العربية',
    lang: 'ar',
  };
};

const getTabFromRoute = (route: CalculatorRoute): CalculatorTab => route.tabId ?? 'positionSize';

interface CalculatorsPageProps {
  surface?: ReadingSurface;
}

const CalculatorsPage: React.FC<CalculatorsPageProps> = ({ surface = 'public' }) => {
  const location = useLocation();
  const [embedCopied, setEmbedCopied] = useState(false);

  const activeRoute = getCalculatorRoute(
    surface === 'dashboard' ? normalizeDashboardCalculatorPath(location.pathname) : location.pathname,
  );
  const activeTab = getTabFromRoute(activeRoute);
  const currentLanguage = activeRoute.language;
  const isArabic = currentLanguage === 'ar';

  const alternates = surface === 'dashboard' ? undefined : getCalculatorAlternates(activeRoute);
  const canonicalUrl = `${SITE_URL}${canonicalRoutePath(activeRoute.path)}`;
  const languageToggle = getLanguageToggleTarget(activeRoute);
  const embedSnippet = `<iframe src="${canonicalUrl}" width="100%" height="760" style="border:0;border-radius:16px;overflow:hidden;" loading="lazy" title="${activeRoute.h1}"></iframe><p style="font-size:12px;margin-top:6px;">${isArabic ? 'بواسطة' : 'Powered by'} <a href="${canonicalUrl}" target="_blank" rel="noopener">${activeRoute.h1} — Ta7leel</a></p>`;

  const handleCopyEmbed = async () => {
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(embedSnippet);
        setEmbedCopied(true);
        if (typeof window !== 'undefined') {
          window.setTimeout(() => setEmbedCopied(false), 2000);
        }
      }
    } catch {
      setEmbedCopied(false);
    }
  };

  useSEO({
    title: activeRoute.title,
    description: activeRoute.description,
    keywords: activeRoute.keywords,
    canonical: canonicalUrl,
    type: 'website',
    language: currentLanguage,
    alternates: alternates?.length ? alternates : undefined,
    noindex: surface === 'dashboard',
  });

  const activeCalculator =
    calculatorTabs.find((tab) => tab.id === activeTab) ?? calculatorTabs[0];
  const ActiveIcon = activeCalculator.icon;
  const activeDetail = calculatorDetails[currentLanguage][activeTab];
  const tabCopy = calculatorTabLabels[currentLanguage];
  const pillars = valuePillars[currentLanguage];

  return (
    <div className="overflow-x-hidden bg-[#FBFBFA]" dir={surface === 'dashboard' ? undefined : isArabic ? 'rtl' : 'ltr'}>
      {surface !== 'dashboard' && (
        <>
          <StructuredData
            type="webApplication"
            name={activeRoute.h1}
            description={activeRoute.description}
            url={canonicalUrl}
            inLanguage={currentLanguage}
            dateModified={activeRoute.dateModified}
            featureList={activeRoute.featureList}
          />
          <StructuredData type="faqPage" faqs={activeRoute.faqs} />
          <StructuredData
            type="breadcrumb"
            items={[
              { name: isArabic ? 'الرئيسية' : 'Home', url: '/' },
              { name: activeRoute.h1, url: canonicalUrl },
            ]}
          />
        </>
      )}
      <header className="border-b border-forest-900/[0.06] bg-white px-4 py-5 sm:px-6 sm:py-6 lg:px-8">
        <div className="container mx-auto max-w-7xl">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <h1 className="max-w-4xl font-display text-2xl font-extrabold leading-tight tracking-tight text-forest-950 text-balance sm:text-3xl lg:text-4xl">
              {activeRoute.h1}
            </h1>

            {surface !== 'dashboard' && (
              <Link
                to={languageToggle.to}
                hrefLang={languageToggle.lang}
                aria-label={isArabic ? 'Switch to English calculator' : 'التبديل إلى الحاسبة العربية'}
                className="pressable inline-flex min-h-10 shrink-0 items-center gap-2 rounded-full border border-forest-900/15 bg-forest-50 px-4 py-1.5 text-xs font-bold text-forest-900 transition-colors hover:border-forest-800 hover:bg-forest-800 hover:text-white"
              >
                <Globe className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{languageToggle.label}</span>
              </Link>
            )}
          </div>

          <div
            className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-3"
            aria-label={isArabic ? 'بيانات إعداد وتعديل الحاسبة' : 'Calculator creator and editor details'}
          >
            <div className="flex items-center gap-2.5">
              <img
                src="/images/omar-profile.webp"
                alt=""
                width={40}
                height={40}
                loading="eager"
                decoding="async"
                className="h-10 w-10 rounded-full object-cover shadow-sm ring-2 ring-forest-100"
              />
              <div className="leading-tight">
                <p className="text-[11px] font-medium text-forest-900/55">
                  {isArabic ? 'إعداد' : 'Created by'}
                </p>
                <p className="mt-0.5 text-sm font-bold text-forest-950">
                  {isArabic ? 'عمر' : 'Omar'}
                </p>
              </div>
            </div>

            <span className="hidden h-7 w-px bg-forest-900/10 sm:block" aria-hidden="true" />

            <div className="flex items-center gap-2.5">
              <img
                src="/images/layla-profile.webp"
                alt=""
                width={40}
                height={40}
                loading="eager"
                decoding="async"
                className="h-10 w-10 rounded-full object-cover shadow-sm ring-2 ring-forest-100"
              />
              <div className="leading-tight">
                <p className="text-[11px] font-medium text-forest-900/55">
                  {isArabic ? 'آخر تعديل بواسطة' : 'Last edited by'}
                </p>
                <p className="mt-0.5 text-sm font-bold text-forest-950">
                  {isArabic ? 'ليلى' : 'Layla'}
                </p>
              </div>
            </div>

            <span className="hidden h-7 w-px bg-forest-900/10 sm:block" aria-hidden="true" />

            <div className="flex items-center gap-2.5 text-forest-900/65">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-forest-50 ring-1 ring-forest-900/10">
                <CalendarDays className="h-4 w-4 text-forest-700" aria-hidden="true" />
              </span>
              <div className="leading-tight">
                <p className="text-[11px] font-medium">
                  {isArabic ? 'آخر تحديث' : 'Last updated'}
                </p>
                <p className="mt-0.5 text-sm font-bold text-forest-950">
                  {isArabic ? 'سبتمبر 2026' : 'September 2026'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* FULL-WIDTH WORKSPACE & TOOLS CONTAINER */}
      <section id="calculator-workspace" className="px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <div className="container mx-auto max-w-7xl space-y-6">
          {/* Main Calculator Card (Full max-w-7xl width) */}
          <div className="rounded-3xl bg-white p-5 shadow-card-rest border border-forest-900/[0.08] sm:p-7">
            {/* Tab Bar Header */}
            <div className="mb-6 flex flex-col gap-4 border-b border-forest-900/[0.08] pb-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-forest-800 text-white shadow-sm">
                  <ActiveIcon className="h-5 w-5 text-emerald-300" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-forest-800">
                    {activeDetail.eyebrow}
                  </p>
                  <h2 className="font-display text-xl font-extrabold leading-tight text-forest-950 sm:text-2xl">
                    {tabCopy[activeTab].label}
                  </h2>
                </div>
              </div>

              {/* Segmented Control Pill Tabs */}
              <div
                className="flex flex-wrap rounded-2xl bg-forest-50/80 p-1.5 border border-forest-900/[0.08]"
                role="tablist"
                aria-label={isArabic ? 'أدوات الحاسبات' : 'Calculator tools'}
              >
                {calculatorTabs.map((tab) => {
                  const Icon = tab.icon;
                  const isActiveTab = activeTab === tab.id;

                  return (
                    <Link
                      key={tab.id}
                      to={getCalculatorPath(tab.id, currentLanguage, surface)}
                      className={`pressable inline-flex items-center justify-center gap-2 rounded-xl px-3.5 py-1.5 text-xs font-bold transition-all duration-200 ${surface === 'dashboard' ? 'min-h-11 min-w-11' : 'min-h-9'} ${
                        isActiveTab
                          ? 'bg-forest-800 text-white shadow-sm'
                          : 'text-forest-900/70 hover:text-forest-950 hover:bg-white/60'
                      }`}
                      role="tab"
                      aria-label={tabCopy[tab.id].label}
                      aria-selected={isActiveTab}
                      aria-current={isActiveTab ? 'page' : undefined}
                    >
                      <Icon className={`h-3.5 w-3.5 ${isActiveTab ? 'text-emerald-300' : ''}`} aria-hidden="true" />
                      <span>{tabCopy[tab.id].shortLabel}</span>
                    </Link>
                  );
                })}
              </div>
            </div>

            {/* Active Calculator Component */}
            <div>
              {activeTab === 'pipValue' && <PipValueCalculator language={currentLanguage} />}
              {activeTab === 'positionSize' && <PositionSizeCalculator language={currentLanguage} />}
              {activeTab === 'fire' && <FIRECalculator language={currentLanguage} />}
              {activeTab === 'compound' && <CompoundCalculator language={currentLanguage} />}
            </div>

            {/* Educational Disclaimer */}
            <div className="mt-6 border-t border-forest-900/[0.08] pt-4 text-center">
              <p className="text-xs text-forest-900/60 leading-relaxed">
                {isArabic
                  ? 'هذه الحاسبة تقدم تقديرات رياضية لأغراض تعليمية وإحصائية فقط، ولا تمثل استشارة مالية.'
                  : 'This calculator provides mathematical estimates for educational and analytical purposes only, and does not constitute financial advice.'}
              </p>
            </div>
          </div>

          {/* Guidance stays ahead of advertising for FIRE & Compound; omitted for Position Size & Pip Value */}
          {activeTab !== 'positionSize' && activeTab !== 'pipValue' && (
            <div className="grid gap-6 sm:grid-cols-2">
              {/* Target Principle Dark Card */}
              <div className="rounded-3xl bg-forest-950 p-6 text-white border border-forest-800 shadow-card-hover">
                <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400 border border-emerald-500/20">
                  <Target className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="font-display text-xl font-bold leading-tight text-white">
                  {activeDetail.title}
                </h3>
                <p className="mt-3 text-xs leading-relaxed text-forest-200/80">
                  {activeDetail.description}
                </p>

                <div className="mt-5 rounded-2xl bg-white/[0.06] p-4 border border-white/[0.08]">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-emerald-300">
                    {activeDetail.formulaLabel}
                  </p>
                  <p className="mt-1 font-mono text-xs font-semibold leading-relaxed text-white" dir="ltr">
                    {activeDetail.formula}
                  </p>
                </div>
              </div>

              {/* Pre-Execution Checklist */}
              <div className="rounded-3xl bg-white p-6 border border-forest-900/[0.08] shadow-card-rest">
                <h3 className="mb-4 text-xs font-bold uppercase tracking-wider text-forest-800">
                  {isArabic ? 'قبل استخدام النتيجة' : 'Before you use the result'}
                </h3>
                <div className="space-y-3.5">
                  {activeDetail.checks.map((check) => (
                    <div key={check} className="flex items-start gap-2.5">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
                      <p className="text-xs font-medium leading-relaxed text-forest-900/80">
                        {check}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Single Ad Placement cleanly below calculator & guidance cards */}
          <AdSenseSlot className="w-full" />
        </div>
      </section>

      {/* EDITORIAL DEEP DIVE (Formula, Reference Table, Examples, Steps, FAQs) */}
      <section className="bg-white px-4 py-16 sm:px-6 lg:px-8 border-t border-forest-900/[0.06]">
        <div className="container mx-auto grid max-w-7xl gap-10 lg:grid-cols-[minmax(0,1fr)_360px]">
          <article className="space-y-10 min-w-0">
            {/* Header */}
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-forest-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-forest-800 border border-forest-800/15">
                {activeRoute.formulaLabel}
              </span>
              <h2 className="mt-3 font-display text-2xl font-extrabold tracking-tight text-forest-950 sm:text-3xl text-balance">
                {activeRoute.formula}
              </h2>
              <p className="mt-3 max-w-3xl text-sm leading-relaxed text-forest-900/70 sm:text-base text-pretty">
                {activeRoute.description}
              </p>
            </div>

            {/* Reference Data Table */}
            {activeRoute.referenceTable && (
              <div className="rounded-3xl bg-[#FBFBFA] p-5 sm:p-6 border border-forest-900/[0.08] shadow-card-rest">
                <div className="mb-4 flex items-start gap-2.5">
                  <Table2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" aria-hidden="true" />
                  <div>
                    <h2 className="font-display text-lg font-extrabold text-forest-950 sm:text-xl">
                      {activeRoute.referenceTable.title}
                    </h2>
                    {activeRoute.referenceTable.subtitle && (
                      <p className="mt-1 text-xs leading-relaxed text-forest-900/65">
                        {activeRoute.referenceTable.subtitle}
                      </p>
                    )}
                  </div>
                </div>
                <div className="overflow-x-auto rounded-2xl border border-forest-900/[0.08] bg-white">
                  <table className="min-w-full divide-y divide-forest-900/[0.08] text-xs sm:text-sm">
                    <thead className="bg-forest-50/70">
                      <tr>
                        {activeRoute.referenceTable.headers.map((header) => (
                          <th
                            key={header}
                            scope="col"
                            className="whitespace-nowrap px-4 py-3 text-start text-[11px] font-bold uppercase tracking-wider text-forest-900"
                          >
                            {header}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-forest-900/[0.06]">
                      {activeRoute.referenceTable.rows.map((row, rowIndex) => (
                        <tr key={rowIndex} className="transition-colors hover:bg-forest-50/40">
                          {row.map((cell, cellIndex) => (
                            <td
                              key={cellIndex}
                              className={`whitespace-nowrap px-4 py-3 tabular-nums ${
                                cellIndex === 0
                                  ? 'font-semibold text-forest-950'
                                  : 'text-forest-900/80'
                              }`}
                            >
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Practical Example & Common Mistakes Cards */}
            <div className="grid gap-5 md:grid-cols-2">
              <div className="rounded-3xl bg-[#FBFBFA] p-6 border border-forest-900/[0.08] shadow-card-rest">
                <div className="mb-3 flex items-center gap-2">
                  <Wrench className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                  <h3 className="font-display text-base font-bold text-forest-950">
                    {activeRoute.exampleTitle}
                  </h3>
                </div>
                <p className="text-xs leading-relaxed text-forest-900/75 text-pretty">
                  {activeRoute.example}
                </p>
              </div>

              <div className="rounded-3xl bg-forest-50/60 p-6 border border-forest-900/[0.08]">
                <div className="mb-3 flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-amber-600" aria-hidden="true" />
                  <h3 className="font-display text-base font-bold text-forest-950">
                    {activeRoute.mistakesTitle}
                  </h3>
                </div>
                <ul className="space-y-2">
                  {activeRoute.mistakes.map((mistake) => (
                    <li key={mistake} className="flex items-start gap-2 text-xs leading-relaxed text-forest-900/75 text-pretty">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" aria-hidden="true" />
                      <span>{mistake}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Step by Step Ordered Guide */}
            <div>
              <h2 className="font-display text-xl font-extrabold text-forest-950 sm:text-2xl">
                {activeRoute.stepsTitle}
              </h2>
              <ol className="mt-4 grid gap-3 md:grid-cols-2">
                {activeRoute.steps.map((step, index) => (
                  <li
                    key={step}
                    className="flex flex-col justify-between rounded-2xl bg-[#FBFBFA] p-5 border border-forest-900/[0.08] shadow-sm"
                  >
                    <span className="mb-3 inline-flex h-7 w-7 items-center justify-center rounded-lg bg-forest-800 text-xs font-extrabold text-white">
                      {index + 1}
                    </span>
                    <p className="text-xs font-medium leading-relaxed text-forest-900/80 text-pretty">
                      {step}
                    </p>
                  </li>
                ))}
              </ol>
            </div>

            {/* FAQ Accordion */}
            <div>
              <div className="mb-4 flex items-center gap-2">
                <HelpCircle className="h-5 w-5 text-emerald-700" aria-hidden="true" />
                <h2 className="font-display text-xl font-extrabold text-forest-950 sm:text-2xl">
                  {activeRoute.faqTitle}
                </h2>
              </div>
              <div className="divide-y divide-forest-900/[0.08] rounded-3xl bg-[#FBFBFA] border border-forest-900/[0.08] shadow-card-rest">
                {activeRoute.faqs.map((faq) => (
                  <details key={faq.question} className="group p-5">
                    <summary className="cursor-pointer list-none text-sm font-bold text-forest-950 text-pretty transition-colors hover:text-emerald-800 flex items-center justify-between">
                      <span>{faq.question}</span>
                      <ChevronRight className={`h-4 w-4 shrink-0 text-forest-900/40 transition-transform duration-200 group-open:rotate-90 group-open:text-emerald-700 ${isArabic ? 'rotate-180' : ''}`} />
                    </summary>
                    <p className="mt-3 text-xs leading-relaxed text-forest-900/70 text-pretty">
                      {faq.answer}
                    </p>
                  </details>
                ))}
              </div>
            </div>
          </article>

          {/* Sticky Context Sidebar */}
          <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
            {/* Related Tools */}
            <div className="rounded-3xl bg-[#FBFBFA] p-6 border border-forest-900/[0.08] shadow-card-rest">
              <h2 className="text-xs font-bold uppercase tracking-wider text-forest-800 mb-4">
                {activeRoute.relatedToolsTitle}
              </h2>
              <div className="space-y-2">
                {activeRoute.relatedTools.map((tool) => (
                  <Link
                    key={tool.path}
                    to={surface === 'dashboard' ? getDashboardCalculatorHref(tool.path) : canonicalRoutePath(tool.path)}
                    className="flex items-center justify-between rounded-xl bg-white px-4 py-3 text-xs font-bold text-forest-900 border border-forest-900/10 transition-all duration-200 hover:bg-forest-800 hover:text-white hover:border-forest-800 shadow-sm"
                  >
                    <span>{tool.label}</span>
                    <ChevronRight className={`h-3.5 w-3.5 text-forest-900/40 ${isArabic ? 'rotate-180' : ''}`} />
                  </Link>
                ))}
              </div>
            </div>

            {/* Related Book Summaries */}
            <div className="rounded-3xl bg-forest-50/60 p-6 border border-forest-900/[0.08]">
              <div className="mb-4 flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                <h2 className="text-xs font-bold uppercase tracking-wider text-forest-800">
                  {activeRoute.relatedSummariesTitle}
                </h2>
              </div>
              <div className="space-y-2">
                {activeRoute.relatedSummaries.map((summary) => {
                  const summaryId = summary.path.split('/').filter(Boolean).pop() || '';
                  const summaryHref = surface === 'dashboard'
                    ? (summary.path.startsWith('/ar/summary/') ? `/dashboard${canonicalRoutePath(summary.path)}` : getBookSummaryHref({ id: summaryId }, surface))
                    : canonicalRoutePath(summary.path);
                  return (
                    <Link
                      key={summary.path}
                      to={summaryHref}
                      className="flex items-center justify-between rounded-xl bg-white px-4 py-3 text-xs font-bold text-forest-900 border border-forest-900/10 transition-all duration-200 hover:bg-white hover:border-emerald-500/40 hover:shadow-sm"
                    >
                      <span>{summary.label}</span>
                      <ChevronRight className={`h-3.5 w-3.5 text-forest-900/40 ${isArabic ? 'rotate-180' : ''}`} />
                    </Link>
                  );
                })}
              </div>
            </div>

            {/* Collapsible Embed This Calculator Card */}
            {surface !== 'dashboard' && (
              <details className="group rounded-3xl bg-white border border-forest-900/[0.08] shadow-card-rest">
                <summary className="flex cursor-pointer list-none items-center justify-between px-6 py-4 text-xs font-bold uppercase tracking-wider text-forest-800 transition-colors hover:text-emerald-800">
                  <span className="flex items-center gap-2">
                    <Code2 className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                    <span>{isArabic ? 'تضمين هذه الحاسبة' : 'Embed this calculator'}</span>
                  </span>
                  <ChevronRight className={`h-4 w-4 text-forest-900/40 transition-transform duration-200 group-open:rotate-90 group-open:text-emerald-700 ${isArabic ? 'rotate-180' : ''}`} />
                </summary>
                <div className="border-t border-forest-900/[0.08] px-6 pb-5 pt-4 space-y-3">
                  <p className="text-xs leading-relaxed text-forest-900/70">
                    {isArabic
                      ? 'انسخ هذا الكود لتضمين الحاسبة مباشرة في موقعك أو مدونتك مع رابط مرجعي إلى الصفحة الأصلية.'
                      : 'Copy this snippet to embed the calculator on your site or blog with a link back to the canonical tool.'}
                  </p>
                  <pre
                    dir="ltr"
                    className="overflow-x-auto rounded-xl bg-forest-950 p-3 font-mono text-[11px] leading-relaxed text-emerald-200"
                  >
                    <code>{embedSnippet}</code>
                  </pre>
                  <button
                    type="button"
                    onClick={handleCopyEmbed}
                    className="pressable inline-flex w-full items-center justify-center gap-2 rounded-xl bg-forest-800 px-4 py-2.5 text-xs font-bold text-white transition-colors hover:bg-forest-900"
                  >
                    {embedCopied ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-300" aria-hidden="true" />
                        <span>{isArabic ? 'تم نسخ كود التضمين!' : 'Embed code copied!'}</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{isArabic ? 'نسخ كود Iframe' : 'Copy iframe snippet'}</span>
                      </>
                    )}
                  </button>
                </div>
              </details>
            )}
          </aside>
        </div>
      </section>

      {/* BOTTOM 3 VALUE PILLARS */}
      <section className="bg-[#FBFBFA] px-4 py-16 sm:px-6 lg:px-8 border-t border-forest-900/[0.06]">
        <div className="container mx-auto max-w-7xl">
          <div className="grid gap-6 md:grid-cols-3">
            {pillars.map(({ title, body, icon: Icon }) => (
              <article
                key={title}
                className="rounded-3xl bg-white p-6 border border-forest-900/[0.08] shadow-card-rest transition-all hover:shadow-card-hover"
              >
                <span className="mb-5 flex h-11 w-11 items-center justify-center rounded-2xl bg-forest-50 text-forest-800 border border-forest-900/10">
                  <Icon className="h-5 w-5 text-emerald-700" aria-hidden="true" />
                </span>
                <h3 className="font-display text-base font-bold text-forest-950">
                  {title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-forest-900/70">
                  {body}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default CalculatorsPage;
