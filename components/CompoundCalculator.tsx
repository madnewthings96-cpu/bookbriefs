import React, { useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, LineChart, Sparkles, TrendingUp } from 'lucide-react';
import {
  ACCOUNT_CURRENCIES,
  CURRENCY_META,
  calculateCompoundSchedule,
  formatArabicYearsUnit,
  formatCompactCurrency,
  formatCurrency,
  type AccountCurrency,
  type CalculatorLanguage,
  type CompoundFrequency,
} from '../utils/calculatorMath';

interface CompoundCalculatorProps {
  language?: CalculatorLanguage;
}

const COPY = {
  en: {
    heading: 'Compound Growth Visualizer',
    subtitle: 'Exact compounding schedule with inflation adjustment & scenario analysis.',
    badge: 'Real-Time Compounding',
    currency: 'Currency',
    initialLabel: 'Initial Investment',
    monthlyLabel: 'Monthly Contribution',
    rateLabel: 'Annual Return Rate (%)',
    yearsLabel: 'Investment Horizon',
    yearsUnit: 'yrs',
    freqLabel: 'Compounding Schedule',
    freqDaily: 'Daily (365/yr)',
    freqMonthly: 'Monthly (12/yr)',
    freqQuarterly: 'Quarterly (4/yr)',
    freqAnnually: 'Annually (1/yr)',
    realToggle: 'Inflation-Adjusted (“Real Value”)',
    realDesc: 'Show values in today’s purchasing power.',
    inflationLabel: 'Annual Inflation (%)',
    ledgerTitle: 'Projected Wealth Ledger',
    apyLabel: 'APY',
    realTag: 'Real',
    nominalTag: 'Nominal',
    futureLabel: 'Future Portfolio',
    principalLabel: 'Total Principal',
    interestLabel: 'Interest Generated',
    roiLabel: 'Total Return (ROI)',
    chartTitle: 'Growth Trajectory',
    principalLegend: 'Principal',
    interestLegend: 'Interest',
    yearLabel: (y: number) => `Year ${y}`,
    scenariosTitle: '3-Scenario Comparison',
    scenConservative: 'Conservative',
    scenBase: 'Base',
    scenOptimistic: 'Optimistic',
    tableToggleShow: 'Show Year-by-Year Schedule',
    tableToggleHide: 'Hide Year-by-Year Schedule',
    colYear: 'Year',
    colPrincipal: 'Principal',
    colInterest: 'Interest',
    colTotal: 'Total',
    colReal: 'Real Value',
    lawTitle: 'The Compounding Law:',
    lawBody:
      'In the early years, your contributions carry most of the weight. In the second half of the horizon, compound interest accelerates exponentially.',
  },
  ar: {
    heading: 'حاسبة ومحاكاة الفائدة المركبة',
    subtitle: 'جدول تراكمي دقيق يدعم تعديل التضخم ومقارنة ثلاثة سيناريوهات.',
    badge: 'تراكم فوري دقيق',
    currency: 'العملة',
    initialLabel: 'رأس المال المبدئي',
    monthlyLabel: 'الإضافة الشهرية',
    rateLabel: 'معدل العائد السنوي (%)',
    yearsLabel: 'الأفق الزمني',
    yearsUnit: 'سنة',
    freqLabel: 'دورية التراكم (التركيب)',
    freqDaily: 'يومي (365 مرة/سنة)',
    freqMonthly: 'شهري (12 مرة/سنة)',
    freqQuarterly: 'ربع سنوي (4 مرات/سنة)',
    freqAnnually: 'سنوي (مرة/سنة)',
    realToggle: 'معدّل وفق التضخم (القيمة الحقيقية)',
    realDesc: 'عرض القوة الشرائية الفعلية بأسعار اليوم.',
    inflationLabel: 'معدل التضخم السنوي (%)',
    ledgerTitle: 'توقعات المحفظة',
    apyLabel: 'العائد الفعلي',
    realTag: 'حقيقي',
    nominalTag: 'اسمي',
    futureLabel: 'قيمة المحفظة المستقبلية',
    principalLabel: 'إجمالي الإيداعات',
    interestLabel: 'الأرباح المركبة',
    roiLabel: 'العائد الكلي (ROI)',
    chartTitle: 'مسار نمو الثروة',
    principalLegend: 'رأس المال',
    interestLegend: 'الأرباح المركبة',
    yearLabel: (y: number) => `السنة ${y}`,
    scenariosTitle: 'مقارنة 3 سيناريوهات',
    scenConservative: 'متحفظ',
    scenBase: 'أساسي',
    scenOptimistic: 'متفائل',
    tableToggleShow: 'عرض الجدول السنوي التفصيلي',
    tableToggleHide: 'إخفاء الجدول السنوي التفصيلي',
    colYear: 'السنة',
    colPrincipal: 'الإيداعات',
    colInterest: 'الفائدة',
    colTotal: 'الإجمالي',
    colReal: 'القيمة الحقيقية',
    lawTitle: 'قانون الفائدة المركبة:',
    lawBody:
      'في السنوات الأولى تشكّل إيداعاتك الجزء الأكبر من النمو، أما في النصف الثاني من الأفق الزمني فتتضاعف الأرباح المركبة بشكل أُسّي متسارع.',
  },
} as const;

const HORIZON_PRESETS = [5, 10, 20, 30];

const CompoundCalculator: React.FC<CompoundCalculatorProps> = ({ language = 'en' }) => {
  const isAr = language === 'ar';
  const t = COPY[language];

  const [currency, setCurrency] = useState<AccountCurrency>('USD');
  const [initialAmount, setInitialAmount] = useState<number>(10000);
  const [monthlyContribution, setMonthlyContribution] = useState<number>(500);
  const [annualRate, setAnnualRate] = useState<number>(8);
  const [years, setYears] = useState<number>(20);
  const [compoundFrequency, setCompoundFrequency] = useState<CompoundFrequency>('monthly');
  const [showRealValue, setShowRealValue] = useState<boolean>(false);
  const [inflationPct, setInflationPct] = useState<number>(2.5);
  const [selectedYear, setSelectedYear] = useState<number | null>(null);
  const [showTable, setShowTable] = useState<boolean>(false);

  const schedule = useMemo(
    () =>
      calculateCompoundSchedule({
        initialAmount,
        monthlyContribution,
        annualRatePct: annualRate,
        years,
        compoundFrequency,
        inflationPct: showRealValue ? inflationPct : 0,
      }),
    [annualRate, compoundFrequency, inflationPct, initialAmount, monthlyContribution, showRealValue, years],
  );

  const headlineTotal = showRealValue ? schedule.realTotalValue : schedule.totalValue;
  const headlinePrincipal = showRealValue ? schedule.realContributed : schedule.totalContributed;
  const headlineInterest = showRealValue ? schedule.realInterestEarned : schedule.interestEarned;
  const headlineRoi = showRealValue ? schedule.realReturnOnInvestment : schedule.returnOnInvestment;

  const activePoint = useMemo(() => {
    if (selectedYear !== null && selectedYear >= 0 && selectedYear < schedule.yearlyData.length) {
      return schedule.yearlyData[selectedYear];
    }
    return schedule.yearlyData[schedule.yearlyData.length - 1];
  }, [schedule.yearlyData, selectedYear]);

  // Lightweight inline SVG Area Chart (zero external bundle, SSR-safe)
  const svgW = 460;
  const svgH = 170;
  const padL = 8;
  const padR = 8;
  const padT = 12;
  const padB = 20;
  const plotW = svgW - padL - padR;
  const plotH = svgH - padT - padB;

  const maxY = Math.max(
    ...schedule.yearlyData.map((d) => (showRealValue ? d.realTotal : d.total)),
    1,
  );
  const lastIdx = Math.max(schedule.yearlyData.length - 1, 1);

  const xAt = (idx: number) => padL + (idx / lastIdx) * plotW;
  const yAt = (val: number) => padT + plotH - (val / maxY) * plotH;

  const totalLinePts = schedule.yearlyData.map(
    (d, i) => `${xAt(i).toFixed(1)},${yAt(showRealValue ? d.realTotal : d.total).toFixed(1)}`,
  );
  const principalLinePts = schedule.yearlyData.map(
    (d, i) => `${xAt(i).toFixed(1)},${yAt(showRealValue ? d.realContributed : d.contributed).toFixed(1)}`,
  );

  const totalAreaPath = `M${xAt(0).toFixed(1)},${(padT + plotH).toFixed(1)} L${totalLinePts.join(' L')} L${xAt(lastIdx).toFixed(1)},${(padT + plotH).toFixed(1)} Z`;
  const principalAreaPath = `M${xAt(0).toFixed(1)},${(padT + plotH).toFixed(1)} L${principalLinePts.join(' L')} L${xAt(lastIdx).toFixed(1)},${(padT + plotH).toFixed(1)} Z`;

  const activeX = xAt(activePoint.year);
  const activeTotalVal = showRealValue ? activePoint.realTotal : activePoint.total;
  const activePrincipalVal = showRealValue ? activePoint.realContributed : activePoint.contributed;
  const activeInterestVal = showRealValue ? activePoint.realInterest : activePoint.interest;

  const formInputStyle =
    'w-full px-3.5 py-2 rounded-xl border border-forest-900/15 bg-white text-sm font-medium text-forest-950 focus:border-forest-700 focus:outline-none focus:ring-4 focus:ring-forest-700/10 transition-all shadow-sm tabular-nums';
  const formLabelStyle = 'block text-xs font-bold uppercase tracking-wider text-forest-900/80';
  const sliderStyle =
    'mt-2 h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-forest-900/10 accent-forest-800';

  const frequencyOptions: Array<{ value: CompoundFrequency; label: string }> = [
    { value: 'daily', label: t.freqDaily },
    { value: 'monthly', label: t.freqMonthly },
    { value: 'quarterly', label: t.freqQuarterly },
    { value: 'annually', label: t.freqAnnually },
  ];

  return (
    <div dir={isAr ? 'rtl' : 'ltr'} className="space-y-5">
      {/* Compact Header */}
      <div className="flex flex-col gap-3 rounded-2xl border border-forest-900/[0.08] bg-forest-50/70 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-forest-800 text-white shadow-sm">
            <TrendingUp className="h-5 w-5 text-emerald-300" />
          </div>
          <div>
            <h3 className="font-display text-base font-bold text-forest-950">{t.heading}</h3>
            <p className="text-xs text-forest-900/70">{t.subtitle}</p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-forest-900/10 bg-white px-3 py-1 text-xs font-bold text-forest-900 shadow-sm">
          <Sparkles className="h-3.5 w-3.5 text-emerald-600" />
          {t.badge}
        </span>
      </div>

      {/* Split Workbench */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:items-start">
        {/* Controls Column */}
        <div className="space-y-5 rounded-2xl border border-forest-900/10 bg-[#FBFBFA] p-5 sm:p-6 shadow-card-rest">
          {/* Horizon Presets + Currency */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-forest-900/10 pb-4">
            <div className="flex flex-wrap items-center gap-1.5">
              {HORIZON_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => {
                    setYears(preset);
                    setSelectedYear(null);
                  }}
                  className={`rounded-full border px-3 py-1 text-xs font-bold transition-colors ${
                    years === preset
                      ? 'border-forest-800 bg-forest-800 text-white shadow-sm'
                      : 'border-forest-900/15 bg-white text-forest-900/80 hover:border-forest-700 hover:bg-forest-50'
                  }`}
                >
                  <span className="inline-flex items-center gap-1">
                    <span dir="ltr" className="inline-block tabular-nums">
                      {preset}
                    </span>
                    <span>{isAr ? formatArabicYearsUnit(preset) : t.yearsUnit}</span>
                  </span>
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <label htmlFor="compCurrency" className="text-[11px] font-bold uppercase tracking-wider text-forest-900/60">
                {t.currency}
              </label>
              <select
                id="compCurrency"
                value={currency}
                onChange={(e) => setCurrency(e.target.value as AccountCurrency)}
                className="rounded-lg border border-forest-900/15 bg-white px-2.5 py-1.5 text-xs font-bold text-forest-950 focus:border-forest-700 focus:outline-none"
              >
                {ACCOUNT_CURRENCIES.map((code) => (
                  <option key={code} value={code}>
                    {code} ({CURRENCY_META[code].symbol})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Numeric Inputs + Synced Sliders */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label htmlFor="compInitial" className={formLabelStyle}>{t.initialLabel}</label>
                <span dir="ltr" className="text-xs font-bold text-forest-900/60 tabular-nums">{currency}</span>
              </div>
              <input
                id="compInitial"
                type="number"
                dir="ltr"
                value={initialAmount}
                onChange={(e) => setInitialAmount(Math.max(0, Number(e.target.value) || 0))}
                className={formInputStyle}
                min={0}
                step={1000}
              />
              <input
                type="range"
                aria-label={t.initialLabel}
                min={0}
                max={250000}
                step={1000}
                value={Math.min(250000, initialAmount)}
                onChange={(e) => setInitialAmount(Number(e.target.value))}
                className={sliderStyle}
              />
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label htmlFor="compMonthly" className={formLabelStyle}>{t.monthlyLabel}</label>
                <span dir="ltr" className="text-xs font-bold text-forest-900/60 tabular-nums">{currency}</span>
              </div>
              <input
                id="compMonthly"
                type="number"
                dir="ltr"
                value={monthlyContribution}
                onChange={(e) => setMonthlyContribution(Math.max(0, Number(e.target.value) || 0))}
                className={formInputStyle}
                min={0}
                step={50}
              />
              <input
                type="range"
                aria-label={t.monthlyLabel}
                min={0}
                max={10000}
                step={50}
                value={Math.min(10000, monthlyContribution)}
                onChange={(e) => setMonthlyContribution(Number(e.target.value))}
                className={sliderStyle}
              />
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label htmlFor="compRate" className={formLabelStyle}>{t.rateLabel}</label>
                <span dir="ltr" className="text-xs font-bold text-emerald-700 tabular-nums">
                  {annualRate.toFixed(1)}%
                </span>
              </div>
              <input
                id="compRate"
                type="number"
                dir="ltr"
                value={annualRate}
                onChange={(e) => setAnnualRate(Math.max(0, Math.min(30, Number(e.target.value) || 0)))}
                className={formInputStyle}
                min={0}
                max={30}
                step={0.5}
              />
              <input
                type="range"
                aria-label={t.rateLabel}
                min={0}
                max={20}
                step={0.5}
                value={Math.min(20, annualRate)}
                onChange={(e) => setAnnualRate(Number(e.target.value))}
                className={sliderStyle}
              />
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label htmlFor="compYears" className={formLabelStyle}>{t.yearsLabel}</label>
                <span className="inline-flex items-center gap-1 text-xs font-bold text-forest-900/60">
                  <span dir="ltr" className="inline-block tabular-nums">{years}</span>
                  <span>{isAr ? formatArabicYearsUnit(years) : t.yearsUnit}</span>
                </span>
              </div>
              <input
                id="compYears"
                type="number"
                dir="ltr"
                value={years}
                onChange={(e) => {
                  const val = Math.max(1, Math.min(50, Math.round(Number(e.target.value) || 1)));
                  setYears(val);
                  setSelectedYear(null);
                }}
                className={formInputStyle}
                min={1}
                max={50}
              />
              <input
                type="range"
                aria-label={t.yearsLabel}
                min={1}
                max={50}
                value={Math.min(50, Math.max(1, years))}
                onChange={(e) => {
                  setYears(Number(e.target.value));
                  setSelectedYear(null);
                }}
                className={sliderStyle}
              />
            </div>
          </div>

          {/* Compounding Frequency Selector */}
          <div>
            <span className={`${formLabelStyle} mb-2`}>{t.freqLabel}</span>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {frequencyOptions.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setCompoundFrequency(opt.value)}
                  className={`rounded-xl border px-3 py-2 text-xs font-bold transition-all ${
                    compoundFrequency === opt.value
                      ? 'border-forest-800 bg-forest-800 text-white shadow-sm'
                      : 'border-forest-900/15 bg-white text-forest-900/80 hover:border-forest-700 hover:bg-forest-50'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Inflation-Adjusted Toggle */}
          <div className="rounded-xl border border-forest-900/10 bg-white p-4">
            <label htmlFor="compRealToggle" className="flex cursor-pointer items-center justify-between gap-4">
              <span>
                <span className="block text-sm font-bold text-forest-950">{t.realToggle}</span>
                <span className="mt-0.5 block text-xs text-forest-900/60">{t.realDesc}</span>
              </span>
              <span className="relative inline-flex shrink-0">
                <input
                  id="compRealToggle"
                  type="checkbox"
                  role="switch"
                  aria-checked={showRealValue}
                  checked={showRealValue}
                  onChange={(e) => setShowRealValue(e.target.checked)}
                  className="peer sr-only"
                />
                <span
                  aria-hidden="true"
                  className="h-6 w-11 rounded-full bg-forest-900/20 transition-colors peer-checked:bg-forest-800"
                />
                <span
                  aria-hidden="true"
                  className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow-sm transition-transform ${
                    isAr
                      ? 'right-1 peer-checked:-translate-x-5'
                      : 'left-1 peer-checked:translate-x-5'
                  }`}
                />
              </span>
            </label>

            {showRealValue && (
              <div className="mt-3 flex items-center gap-3 border-t border-forest-900/10 pt-3">
                <label htmlFor="compInflationPct" className="shrink-0 text-xs font-bold text-forest-900/80">
                  {t.inflationLabel}
                </label>
                <input
                  id="compInflationPct"
                  type="number"
                  dir="ltr"
                  value={inflationPct}
                  onChange={(e) => setInflationPct(Math.max(0, Math.min(15, Number(e.target.value) || 0)))}
                  className="w-24 rounded-lg border border-forest-900/15 bg-forest-50/40 px-2.5 py-1.5 text-sm font-bold text-forest-950 tabular-nums"
                  step={0.5}
                  min={0}
                  max={15}
                />
              </div>
            )}
          </div>

          <div className="rounded-xl border border-forest-900/[0.06] bg-forest-50/80 p-3.5 text-xs leading-relaxed text-forest-900/80">
            <span className="font-bold text-forest-950">{t.lawTitle} </span>
            <span>{t.lawBody}</span>
          </div>
        </div>

        {/* Sticky Wealth Ledger */}
        <div className="space-y-5 rounded-2xl border border-forest-800 bg-forest-950 p-5 sm:p-6 text-white shadow-card-hover lg:sticky lg:top-24">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-4">
            <div className="flex items-center gap-2">
              <LineChart className="h-4 w-4 text-emerald-400" />
              <span className="text-xs font-bold uppercase tracking-wider text-forest-100">
                {t.ledgerTitle}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-bold text-forest-100">
                {t.apyLabel}{' '}
                <span dir="ltr" className="tabular-nums">
                  {schedule.effectiveAnnualYieldPct.toFixed(2)}%
                </span>
              </span>
              <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold text-emerald-300 ring-1 ring-emerald-400/25">
                {showRealValue ? t.realTag : t.nominalTag}
              </span>
            </div>
          </div>

          {/* Headline Portfolio */}
          <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-300">
              {t.futureLabel} ({t.yearLabel(years)})
            </span>
            <div dir="ltr" className="mt-1.5 font-display text-3xl font-extrabold tracking-tight text-white tabular-nums sm:text-4xl">
              {formatCurrency(headlineTotal, currency, 0, 0)}
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2 border-t border-white/10 pt-4 text-xs">
              <div>
                <span className="block text-[10px] uppercase tracking-wider text-forest-300">
                  {t.principalLabel}
                </span>
                <span dir="ltr" className="mt-0.5 inline-block font-bold text-white tabular-nums">
                  {formatCompactCurrency(headlinePrincipal, currency)}
                </span>
              </div>
              <div>
                <span className="block text-[10px] uppercase tracking-wider text-forest-300">
                  {t.interestLabel}
                </span>
                <span dir="ltr" className="mt-0.5 inline-block font-bold text-emerald-300 tabular-nums">
                  +{formatCompactCurrency(headlineInterest, currency)}
                </span>
              </div>
              <div>
                <span className="block text-[10px] uppercase tracking-wider text-forest-300">
                  {t.roiLabel}
                </span>
                <span dir="ltr" className="mt-0.5 inline-block font-bold text-emerald-300 tabular-nums">
                  +{headlineRoi.toFixed(1)}%
                </span>
              </div>
            </div>
          </div>

          {/* Interactive SVG Area Chart */}
          <div className="space-y-3 rounded-xl border border-white/10 bg-white/[0.03] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="text-[11px] font-bold uppercase tracking-wider text-forest-200">
                {t.chartTitle}
              </h4>
              <div className="flex items-center gap-3 text-[11px] text-forest-200">
                <span className="inline-flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full bg-forest-500" />
                  {t.principalLegend}
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full bg-emerald-400" />
                  {t.interestLegend}
                </span>
              </div>
            </div>

            {/* Hover/Selected Year Readout */}
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-white/[0.04] px-3 py-2 text-[11px]">
              <span className="font-bold text-white">{t.yearLabel(activePoint.year)}</span>
              <div className="flex flex-wrap items-center gap-3">
                <span dir="ltr" className="text-forest-200 tabular-nums">
                  {formatCompactCurrency(activePrincipalVal, currency)}
                </span>
                <span dir="ltr" className="font-bold text-emerald-300 tabular-nums">
                  +{formatCompactCurrency(activeInterestVal, currency)}
                </span>
                <span dir="ltr" className="font-extrabold text-white tabular-nums">
                  = {formatCompactCurrency(activeTotalVal, currency)}
                </span>
              </div>
            </div>

            <div dir="ltr" className="w-full overflow-hidden">
              <svg
                viewBox={`0 0 ${svgW} ${svgH}`}
                className="h-44 w-full select-none"
                role="img"
                aria-label={t.chartTitle}
                onMouseLeave={() => setSelectedYear(null)}
              >
                <defs>
                  <linearGradient id="compoundInterestFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#10B981" stopOpacity="0.65" />
                    <stop offset="100%" stopColor="#10B981" stopOpacity="0.08" />
                  </linearGradient>
                  <linearGradient id="compoundPrincipalFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#46856C" stopOpacity="0.75" />
                    <stop offset="100%" stopColor="#143D2D" stopOpacity="0.3" />
                  </linearGradient>
                </defs>

                {[0.25, 0.5, 0.75, 1].map((frac) => {
                  const y = padT + plotH * (1 - frac);
                  return (
                    <line
                      key={frac}
                      x1={padL}
                      x2={svgW - padR}
                      y1={y}
                      y2={y}
                      stroke="rgba(255,255,255,0.07)"
                      strokeDasharray="3 3"
                    />
                  );
                })}

                <path d={totalAreaPath} fill="url(#compoundInterestFill)" />
                <path d={principalAreaPath} fill="url(#compoundPrincipalFill)" />

                <polyline
                  fill="none"
                  stroke="#34D399"
                  strokeWidth="2"
                  points={totalLinePts.join(' ')}
                />
                <polyline
                  fill="none"
                  stroke="#9EC3B2"
                  strokeWidth="1.5"
                  points={principalLinePts.join(' ')}
                />

                <line
                  x1={activeX}
                  x2={activeX}
                  y1={padT}
                  y2={padT + plotH}
                  stroke="rgba(52,211,153,0.45)"
                  strokeDasharray="2 2"
                />
                <circle
                  cx={activeX}
                  cy={yAt(activeTotalVal)}
                  r="4"
                  fill="#34D399"
                  stroke="#061610"
                  strokeWidth="1.5"
                />

                <text x={padL} y={svgH - 4} fill="rgba(255,255,255,0.55)" fontSize="10">
                  Yr 0
                </text>
                <text
                  x={padL + plotW / 2}
                  y={svgH - 4}
                  fill="rgba(255,255,255,0.55)"
                  fontSize="10"
                  textAnchor="middle"
                >
                  Yr {Math.round(years / 2)}
                </text>
                <text
                  x={svgW - padR}
                  y={svgH - 4}
                  fill="rgba(255,255,255,0.55)"
                  fontSize="10"
                  textAnchor="end"
                >
                  Yr {years}
                </text>

                {schedule.yearlyData.map((pt) => {
                  const colW = plotW / schedule.yearlyData.length;
                  const x = xAt(pt.year) - colW / 2;
                  return (
                    <rect
                      key={pt.year}
                      x={Math.max(padL, x)}
                      y={padT}
                      width={Math.max(colW, 4)}
                      height={plotH}
                      fill="transparent"
                      className="cursor-pointer"
                      onMouseEnter={() => setSelectedYear(pt.year)}
                      onClick={() => setSelectedYear(pt.year)}
                    />
                  );
                })}
              </svg>
            </div>
          </div>

          {/* 3-Scenario Comparison Strip */}
          <div className="space-y-2">
            <h4 className="text-[11px] font-bold uppercase tracking-wider text-forest-200">
              {t.scenariosTitle}
            </h4>
            <div className="grid grid-cols-3 gap-2">
              {schedule.scenarios.map((scen) => {
                const label =
                  scen.id === 'conservative'
                    ? t.scenConservative
                    : scen.id === 'base'
                      ? t.scenBase
                      : t.scenOptimistic;
                const val = showRealValue ? scen.realTotalValue : scen.totalValue;
                return (
                  <div
                    key={scen.id}
                    className={`rounded-xl border p-2.5 text-center ${
                      scen.id === 'base'
                        ? 'border-emerald-400/40 bg-emerald-500/15'
                        : 'border-white/10 bg-white/[0.03]'
                    }`}
                  >
                    <span className="block text-[10px] font-bold text-forest-200">{label}</span>
                    <span dir="ltr" className="block text-[10px] font-semibold text-emerald-300 tabular-nums">
                      {scen.ratePct.toFixed(1)}%
                    </span>
                    <span dir="ltr" className="mt-1 block text-xs font-extrabold text-white tabular-nums">
                      {formatCompactCurrency(val, currency)}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Collapsible Year-by-Year Schedule Table */}
          <div className="rounded-xl border border-white/10 bg-white/[0.03]">
            <button
              type="button"
              onClick={() => setShowTable((prev) => !prev)}
              className="flex w-full items-center justify-between px-4 py-3 text-xs font-bold text-forest-100 transition-colors hover:bg-white/[0.04]"
              aria-expanded={showTable}
            >
              <span>{showTable ? t.tableToggleHide : t.tableToggleShow}</span>
              {showTable ? <ChevronUp className="h-4 w-4 text-emerald-400" /> : <ChevronDown className="h-4 w-4 text-emerald-400" />}
            </button>

            {showTable && (
              <div className="max-h-72 overflow-auto border-t border-white/10 px-3 pb-3">
                <table className="w-full min-w-[340px] text-[11px]">
                  <thead className="sticky top-0 bg-forest-950 text-forest-300">
                    <tr className="border-b border-white/10">
                      <th className="py-2 text-start font-semibold">{t.colYear}</th>
                      <th className="py-2 text-end font-semibold">{t.colPrincipal}</th>
                      <th className="py-2 text-end font-semibold">{t.colInterest}</th>
                      <th className="py-2 text-end font-semibold">{t.colTotal}</th>
                      {showRealValue && (
                        <th className="py-2 text-end font-semibold">{t.colReal}</th>
                      )}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.06] text-forest-100">
                    {schedule.yearlyData.map((row) => (
                      <tr key={row.year}>
                        <td className="py-1.5 text-start font-bold">
                          <span dir="ltr" className="tabular-nums">{row.year}</span>
                        </td>
                        <td className="py-1.5 text-end">
                          <span dir="ltr" className="tabular-nums">
                            {formatCompactCurrency(row.contributed, currency)}
                          </span>
                        </td>
                        <td className="py-1.5 text-end text-emerald-300">
                          <span dir="ltr" className="tabular-nums">
                            +{formatCompactCurrency(row.interest, currency)}
                          </span>
                        </td>
                        <td className="py-1.5 text-end font-bold text-white">
                          <span dir="ltr" className="tabular-nums">
                            {formatCompactCurrency(row.total, currency)}
                          </span>
                        </td>
                        {showRealValue && (
                          <td className="py-1.5 text-end text-amber-200">
                            <span dir="ltr" className="tabular-nums">
                              {formatCompactCurrency(row.realTotal, currency)}
                            </span>
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CompoundCalculator;
