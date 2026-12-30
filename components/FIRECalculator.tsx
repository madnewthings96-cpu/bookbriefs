import React, { useMemo, useState } from 'react';
import { Award, Flame, Lightbulb, Sparkles, Zap } from 'lucide-react';
import {
  ACCOUNT_CURRENCIES,
  CURRENCY_META,
  calculateFirePlan,
  formatArabicYearsUnit,
  formatCompactCurrency,
  formatCurrency,
  type AccountCurrency,
  type CalculatorLanguage,
} from '../utils/calculatorMath';

interface FIRECalculatorProps {
  language?: CalculatorLanguage;
}

const COPY = {
  en: {
    heading: 'Financial Independence Planner',
    subtitle: 'Calculate your FIRE target and real-world timeline to freedom.',
    badge: '25x Rule & Real Return',
    presetsLabel: 'Quick presets',
    presetStarter: 'Starter',
    presetBalanced: 'Balanced',
    presetAggressive: 'Aggressive',
    currency: 'Currency',
    ageLabel: 'Current Age',
    ageUnit: 'yrs',
    savingsLabel: 'Current Portfolio Savings',
    incomeLabel: 'Annual Net Income',
    expensesLabel: 'Annual Expenses',
    returnLabel: 'Expected Annual Return (%)',
    withdrawalLabel: 'Safe Withdrawal Rate (%)',
    inflationToggle: 'Adjust for inflation',
    inflationDesc: 'Use real return (Fisher equation) in today’s purchasing power.',
    inflationRateLabel: 'Annual Inflation (%)',
    ledgerTitle: 'Wealth Ledger',
    realBadgePrefix: 'Real',
    nominalBadgePrefix: 'Nominal',
    targetLabel: 'Target FIRE Portfolio',
    targetDescPrefix: 'Sustains',
    targetDescSuffix: '/yr',
    yearsLabel: 'Years to FIRE',
    yearsReached: 'Reached',
    yearsUnreachable: '∞',
    yearsUnit: 'yrs',
    ageProjectedLabel: 'Projected FIRE Age',
    agePrefix: 'Age',
    savingsRateLabel: 'Savings Rate',
    annualSavingsPrefix: 'Annual savings:',
    tiersTitle: 'FIRE Milestone Ladder',
    tierLean: 'Lean FIRE (75%)',
    tierCoast: 'Coast FIRE (65)',
    tierFull: 'Full FIRE (100%)',
    tierFat: 'Fat FIRE (150%)',
    currentLabel: 'Current:',
    boostTitle: 'What if you save +5% more?',
    boostReached: 'You have already surpassed your Full FIRE target!',
    boostUnreachable: 'Increasing savings above your expenses activates the compounding engine.',
    warningDeficit:
      'Your expenses currently meet or exceed your income, or the horizon exceeds 100 years. Lower expenses or boost income to reach FIRE.',
    insightTitle: 'Core Math of Financial Freedom:',
    insightBody:
      'Your savings rate dominates your early timeline. At a 50% savings rate, financial freedom arrives in ~17 years starting from zero (assuming ~5% real returns).',
  },
  ar: {
    heading: 'مخطط الاستقلال المالي والتقاعد المبكر',
    subtitle: 'احسب رقم الحرية المالية والسنوات اللازمة لتحقيقه بدقة.',
    badge: 'قاعدة 25 ضعف المصاريف',
    presetsLabel: 'نماذج سريعة',
    presetStarter: 'بداية',
    presetBalanced: 'متوازن',
    presetAggressive: 'سريع',
    currency: 'العملة',
    ageLabel: 'العمر الحالي',
    ageUnit: 'سنة',
    savingsLabel: 'المدخرات / المحفظة الحالية',
    incomeLabel: 'صافي الدخل السنوي',
    expensesLabel: 'المصاريف السنوية',
    returnLabel: 'العائد السنوي المتوقع (%)',
    withdrawalLabel: 'معدل السحب الآمن (%)',
    inflationToggle: 'تعديل وفق التضخم',
    inflationDesc: 'استخدام العائد الحقيقي لحساب القوة الشرائية اليوم.',
    inflationRateLabel: 'معدل التضخم السنوي (%)',
    ledgerTitle: 'دفتر الحرية المالية',
    realBadgePrefix: 'عائد حقيقي',
    nominalBadgePrefix: 'عائد اسمي',
    targetLabel: 'المحفظة المستهدفة (FIRE)',
    targetDescPrefix: 'تغطي',
    targetDescSuffix: 'سنوياً',
    yearsLabel: 'السنوات للوصول',
    yearsReached: 'متحقق',
    yearsUnreachable: '∞',
    yearsUnit: 'سنة',
    ageProjectedLabel: 'عمر التقاعد المتوقع',
    agePrefix: 'عمر',
    savingsRateLabel: 'معدل الادخار',
    annualSavingsPrefix: 'الادخار السنوي:',
    tiersTitle: 'سلّم مراحل الحرية المالية',
    tierLean: 'فاير مرن (75%)',
    tierCoast: 'كوست فاير (65)',
    tierFull: 'فاير الكامل (100%)',
    tierFat: 'فاير مريح (150%)',
    currentLabel: 'رصيدك الحالي:',
    boostTitle: 'ماذا لو ادّخرت +5% إضافية؟',
    boostReached: 'ممتاز! لقد تجاوزت فعلياً هدف الحرية المالية الكامل.',
    boostUnreachable: 'زيادة الادخار ليصبح أعلى من المصاريف تشغّل محرك الفائدة المركبة.',
    warningDeficit:
      'مصاريفك الحالية تعادل دخلك أو تتجاوزه، أو أن المدة تتجاوز 100 سنة. خفض المصاريف أو رفع الدخل يفعّل مسار الحرية المالية.',
    insightTitle: 'القاعدة الذهبية للحرية المالية:',
    insightBody:
      'معدل الادخار هو العامل الأهم في تقصير المدة. عند ادخار 50% من دخلك يمكنك تحقيق الحرية المالية خلال نحو 17 سنة من الصفر (بعائد حقيقي ~5%).',
  },
} as const;

const PRESETS = [
  { id: 'starter', currentAge: 26, currentSavings: 15000, annualIncome: 48000, annualExpenses: 36000, expectedReturn: 7, withdrawalRate: 4 },
  { id: 'balanced', currentAge: 30, currentSavings: 50000, annualIncome: 80000, annualExpenses: 48000, expectedReturn: 7, withdrawalRate: 4 },
  { id: 'aggressive', currentAge: 32, currentSavings: 120000, annualIncome: 120000, annualExpenses: 50000, expectedReturn: 8, withdrawalRate: 4 },
] as const;

const FIRECalculator: React.FC<FIRECalculatorProps> = ({ language = 'en' }) => {
  const isAr = language === 'ar';
  const t = COPY[language];

  const [currency, setCurrency] = useState<AccountCurrency>('USD');
  const [currentAge, setCurrentAge] = useState<number>(30);
  const [currentSavings, setCurrentSavings] = useState<number>(50000);
  const [annualIncome, setAnnualIncome] = useState<number>(80000);
  const [annualExpenses, setAnnualExpenses] = useState<number>(48000);
  const [expectedReturn, setExpectedReturn] = useState<number>(7);
  const [withdrawalRate, setWithdrawalRate] = useState<number>(4);
  const [adjustInflation, setAdjustInflation] = useState<boolean>(false);
  const [inflationPct, setInflationPct] = useState<number>(2.5);

  const plan = useMemo(
    () =>
      calculateFirePlan({
        currentAge,
        currentSavings,
        annualIncome,
        annualExpenses,
        expectedReturnPct: expectedReturn,
        withdrawalRatePct: withdrawalRate,
        inflationPct: adjustInflation ? inflationPct : 0,
      }),
    [adjustInflation, annualExpenses, annualIncome, currentAge, currentSavings, expectedReturn, inflationPct, withdrawalRate],
  );

  const applyPreset = (preset: (typeof PRESETS)[number]) => {
    setCurrentAge(preset.currentAge);
    setCurrentSavings(preset.currentSavings);
    setAnnualIncome(preset.annualIncome);
    setAnnualExpenses(preset.annualExpenses);
    setExpectedReturn(preset.expectedReturn);
    setWithdrawalRate(preset.withdrawalRate);
  };

  const formInputStyle =
    'w-full px-3.5 py-2 rounded-xl border border-forest-900/15 bg-white text-sm font-medium text-forest-950 focus:border-forest-700 focus:outline-none focus:ring-4 focus:ring-forest-700/10 transition-all shadow-sm tabular-nums';
  const formLabelStyle = 'block text-xs font-bold uppercase tracking-wider text-forest-900/80';
  const sliderStyle =
    'mt-2 h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-forest-900/10 accent-forest-800';

  const tiers = [
    { id: 'lean', label: t.tierLean, value: plan.leanFireNumber },
    { id: 'coast', label: t.tierCoast, value: plan.coastFireNumber },
    { id: 'full', label: t.tierFull, value: plan.fireNumber },
    { id: 'fat', label: t.tierFat, value: plan.fatFireNumber },
  ];

  const maxTierValue = Math.max(plan.fatFireNumber, currentSavings, 1);

  return (
    <div dir={isAr ? 'rtl' : 'ltr'} className="space-y-5">
      {/* Compact Header */}
      <div className="flex flex-col gap-3 rounded-2xl border border-forest-900/[0.08] bg-forest-50/70 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-forest-800 text-white shadow-sm">
            <Flame className="h-5 w-5 text-amber-400" />
          </div>
          <div>
            <h3 className="font-display text-base font-bold text-forest-950">{t.heading}</h3>
            <p className="text-xs text-forest-900/70">{t.subtitle}</p>
          </div>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full border border-forest-900/10 bg-white px-3 py-1 text-xs font-bold text-forest-900 shadow-sm">
          <Sparkles className="h-3.5 w-3.5 text-amber-500" />
          {t.badge}
        </span>
      </div>

      {/* Split Workbench */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:items-start">
        {/* Controls Column */}
        <div className="space-y-5 rounded-2xl border border-forest-900/10 bg-[#FBFBFA] p-5 sm:p-6 shadow-card-rest">
          {/* Currency + Presets */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-forest-900/10 pb-4">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="me-1 text-[11px] font-bold uppercase tracking-wider text-forest-900/60">
                {t.presetsLabel}:
              </span>
              {PRESETS.map((preset) => {
                const label =
                  preset.id === 'starter'
                    ? t.presetStarter
                    : preset.id === 'balanced'
                      ? t.presetBalanced
                      : t.presetAggressive;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => applyPreset(preset)}
                    className="rounded-full border border-forest-900/15 bg-white px-3 py-1 text-xs font-bold text-forest-900/80 transition-colors hover:border-forest-700 hover:bg-forest-50"
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2">
              <label htmlFor="fireCurrency" className="text-[11px] font-bold uppercase tracking-wider text-forest-900/60">
                {t.currency}
              </label>
              <select
                id="fireCurrency"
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

          {/* Sliders & Numeric Inputs */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label htmlFor="fireAge" className={formLabelStyle}>{t.ageLabel}</label>
                <span className="inline-flex items-center gap-1 text-xs font-bold text-forest-900/60">
                  <span dir="ltr" className="inline-block tabular-nums">{currentAge}</span>
                  <span>{isAr ? formatArabicYearsUnit(currentAge) : t.ageUnit}</span>
                </span>
              </div>
              <input
                id="fireAge"
                type="number"
                dir="ltr"
                value={currentAge}
                onChange={(e) => setCurrentAge(Math.max(18, Math.min(90, Number(e.target.value) || 18)))}
                className={formInputStyle}
                min={18}
                max={90}
              />
              <input
                type="range"
                aria-label={t.ageLabel}
                min={18}
                max={75}
                value={Math.min(75, Math.max(18, currentAge))}
                onChange={(e) => setCurrentAge(Number(e.target.value))}
                className={sliderStyle}
              />
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label htmlFor="fireSavings" className={formLabelStyle}>{t.savingsLabel}</label>
                <span dir="ltr" className="text-xs font-bold text-forest-900/60 tabular-nums">
                  {currency}
                </span>
              </div>
              <input
                id="fireSavings"
                type="number"
                dir="ltr"
                value={currentSavings}
                onChange={(e) => setCurrentSavings(Math.max(0, Number(e.target.value) || 0))}
                className={formInputStyle}
                min={0}
                step={5000}
              />
              <input
                type="range"
                aria-label={t.savingsLabel}
                min={0}
                max={1000000}
                step={5000}
                value={Math.min(1000000, currentSavings)}
                onChange={(e) => setCurrentSavings(Number(e.target.value))}
                className={sliderStyle}
              />
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label htmlFor="fireIncome" className={formLabelStyle}>{t.incomeLabel}</label>
                <span dir="ltr" className="text-xs font-bold text-forest-900/60 tabular-nums">
                  {currency}
                </span>
              </div>
              <input
                id="fireIncome"
                type="number"
                dir="ltr"
                value={annualIncome}
                onChange={(e) => setAnnualIncome(Math.max(0, Number(e.target.value) || 0))}
                className={formInputStyle}
                min={0}
                step={1000}
              />
              <input
                type="range"
                aria-label={t.incomeLabel}
                min={10000}
                max={500000}
                step={2000}
                value={Math.min(500000, Math.max(10000, annualIncome))}
                onChange={(e) => setAnnualIncome(Number(e.target.value))}
                className={sliderStyle}
              />
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label htmlFor="fireExpenses" className={formLabelStyle}>{t.expensesLabel}</label>
                <span dir="ltr" className="text-xs font-bold text-forest-900/60 tabular-nums">
                  {currency}
                </span>
              </div>
              <input
                id="fireExpenses"
                type="number"
                dir="ltr"
                value={annualExpenses}
                onChange={(e) => setAnnualExpenses(Math.max(0, Number(e.target.value) || 0))}
                className={formInputStyle}
                min={0}
                step={1000}
              />
              <input
                type="range"
                aria-label={t.expensesLabel}
                min={5000}
                max={400000}
                step={1000}
                value={Math.min(400000, Math.max(5000, annualExpenses))}
                onChange={(e) => setAnnualExpenses(Number(e.target.value))}
                className={sliderStyle}
              />
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label htmlFor="fireReturn" className={formLabelStyle}>{t.returnLabel}</label>
                <span dir="ltr" className="text-xs font-bold text-emerald-700 tabular-nums">
                  {expectedReturn.toFixed(1)}%
                </span>
              </div>
              <input
                id="fireReturn"
                type="number"
                dir="ltr"
                value={expectedReturn}
                onChange={(e) => setExpectedReturn(Math.max(0, Math.min(20, Number(e.target.value) || 0)))}
                className={formInputStyle}
                min={0}
                max={20}
                step={0.5}
              />
              <input
                type="range"
                aria-label={t.returnLabel}
                min={0}
                max={15}
                step={0.5}
                value={Math.min(15, Math.max(0, expectedReturn))}
                onChange={(e) => setExpectedReturn(Number(e.target.value))}
                className={sliderStyle}
              />
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label htmlFor="fireSWR" className={formLabelStyle}>{t.withdrawalLabel}</label>
                <span dir="ltr" className="text-xs font-bold text-forest-900/60 tabular-nums">
                  {withdrawalRate.toFixed(2)}%
                </span>
              </div>
              <input
                id="fireSWR"
                type="number"
                dir="ltr"
                value={withdrawalRate}
                onChange={(e) => setWithdrawalRate(Math.max(1, Math.min(10, Number(e.target.value) || 4)))}
                className={formInputStyle}
                min={1}
                max={10}
                step={0.25}
              />
              <input
                type="range"
                aria-label={t.withdrawalLabel}
                min={2}
                max={8}
                step={0.25}
                value={Math.min(8, Math.max(2, withdrawalRate))}
                onChange={(e) => setWithdrawalRate(Number(e.target.value))}
                className={sliderStyle}
              />
            </div>
          </div>

          {/* Inflation Toggle */}
          <div className="rounded-xl border border-forest-900/10 bg-white p-4">
            <label htmlFor="fireInflationToggle" className="flex cursor-pointer items-center justify-between gap-4">
              <span>
                <span className="block text-sm font-bold text-forest-950">{t.inflationToggle}</span>
                <span className="mt-0.5 block text-xs text-forest-900/60">{t.inflationDesc}</span>
              </span>
              <span className="relative inline-flex shrink-0">
                <input
                  id="fireInflationToggle"
                  type="checkbox"
                  role="switch"
                  aria-checked={adjustInflation}
                  checked={adjustInflation}
                  onChange={(e) => setAdjustInflation(e.target.checked)}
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

            {adjustInflation && (
              <div className="mt-3 flex items-center gap-3 border-t border-forest-900/10 pt-3">
                <label htmlFor="fireInflationPct" className="shrink-0 text-xs font-bold text-forest-900/80">
                  {t.inflationRateLabel}
                </label>
                <input
                  id="fireInflationPct"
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

          {/* Strategic Insight */}
          <div className="flex items-start gap-3 rounded-xl border border-forest-900/[0.06] bg-forest-50/80 p-3.5 text-xs leading-relaxed text-forest-900/80">
            <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <div>
              <span className="font-bold text-forest-950">{t.insightTitle} </span>
              {isAr ? (
                <span>
                  معدل الادخار هو العامل الأهم في تقصير المدة. عند ادخار{' '}
                  <span dir="ltr" className="inline-block font-semibold tabular-nums">50%</span>{' '}
                  من دخلك يمكنك تحقيق الحرية المالية خلال نحو{' '}
                  <span dir="ltr" className="inline-block font-semibold tabular-nums">17</span>{' '}
                  سنة من الصفر (بعائد حقيقي{' '}
                  <span dir="ltr" className="inline-block font-semibold tabular-nums">~5%</span>).
                </span>
              ) : (
                <span>{t.insightBody}</span>
              )}
            </div>
          </div>
        </div>

        {/* Sticky Wealth Ledger */}
        <div className="space-y-5 rounded-2xl border border-forest-800 bg-forest-950 p-5 sm:p-6 text-white shadow-card-hover lg:sticky lg:top-24">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-4">
            <div className="flex items-center gap-2">
              <Award className="h-4 w-4 text-emerald-400" />
              <span className="text-xs font-bold uppercase tracking-wider text-forest-100">
                {t.ledgerTitle}
              </span>
            </div>
            <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold text-emerald-300 ring-1 ring-emerald-400/25">
              {adjustInflation ? t.realBadgePrefix : t.nominalBadgePrefix}{' '}
              <span dir="ltr" className="inline-block tabular-nums">
                {adjustInflation ? plan.realReturnPct.toFixed(1) : expectedReturn.toFixed(1)}%
              </span>
            </span>
          </div>

          {/* Target FIRE Hero */}
          <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-300">
              {t.targetLabel}
            </span>
            <div dir="ltr" className="mt-1.5 font-display text-3xl font-extrabold tracking-tight text-white tabular-nums sm:text-4xl">
              {formatCurrency(plan.fireNumber, currency, 0, 0)}
            </div>
            <p className="mt-1 text-xs text-forest-200">
              {t.targetDescPrefix}{' '}
              <span dir="ltr" className="inline-block tabular-nums">
                {formatCurrency(annualExpenses, currency, 0, 0)}
              </span>
              {isAr ? ` ${t.targetDescSuffix}` : t.targetDescSuffix}
            </p>

            <div className="mt-4 grid grid-cols-2 gap-3 border-t border-white/10 pt-4">
              <div>
                <span className="block text-[11px] text-forest-300">{t.yearsLabel}</span>
                <div className="mt-0.5 font-display text-2xl font-extrabold text-emerald-300">
                  {plan.yearsToFIRE === Infinity ? (
                    <span dir="ltr" className="inline-block tabular-nums">{t.yearsUnreachable}</span>
                  ) : plan.yearsToFIRE === 0 ? (
                    t.yearsReached
                  ) : (
                    <span className="inline-flex items-baseline gap-1.5">
                      <span dir="ltr" className="inline-block tabular-nums">
                        {plan.yearsToFIRE.toFixed(1)}
                      </span>
                      <span className="text-lg font-bold">
                        {isAr ? formatArabicYearsUnit(plan.yearsToFIRE) : t.yearsUnit}
                      </span>
                    </span>
                  )}
                </div>
              </div>
              <div>
                <span className="block text-[11px] text-forest-300">{t.ageProjectedLabel}</span>
                <div className="mt-0.5 font-display text-2xl font-extrabold text-white">
                  {plan.yearsToFIRE === Infinity ? (
                    <span dir="ltr" className="inline-block tabular-nums">N/A</span>
                  ) : (
                    <span className="inline-flex items-baseline gap-1.5">
                      <span>{t.agePrefix}</span>
                      <span dir="ltr" className="inline-block tabular-nums">
                        {Math.round(plan.fireAge)}
                      </span>
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Savings Rate Gauge */}
          <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-bold uppercase tracking-wider text-forest-200">
                {t.savingsRateLabel}
              </span>
              <span
                dir="ltr"
                className={`font-display text-lg font-extrabold tabular-nums ${
                  plan.savingsRate >= 40
                    ? 'text-emerald-400'
                    : plan.savingsRate >= 15
                      ? 'text-amber-300'
                      : 'text-rose-300'
                }`}
              >
                {plan.savingsRate.toFixed(1)}%
              </span>
            </div>
            <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-white/10">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  plan.savingsRate >= 40
                    ? 'bg-emerald-400'
                    : plan.savingsRate >= 15
                      ? 'bg-amber-400'
                      : 'bg-rose-400'
                }`}
                style={{ width: `${Math.min(Math.max(plan.savingsRate, 0), 100)}%` }}
              />
            </div>
            <p className="mt-2 text-[11px] text-forest-300">
              {t.annualSavingsPrefix}{' '}
              <span dir="ltr" className="font-bold text-white tabular-nums">
                {formatCurrency(plan.annualSavings, currency, 0, 0)}
              </span>
            </p>
          </div>

          {/* FIRE Tiers Milestone Bar */}
          <div className="space-y-3 rounded-xl border border-white/10 bg-white/[0.03] p-4">
            <div className="flex items-center justify-between text-[11px]">
              <h4 className="font-bold uppercase tracking-wider text-forest-200">{t.tiersTitle}</h4>
              <span className="text-forest-300">
                {t.currentLabel}{' '}
                <span dir="ltr" className="font-bold text-white tabular-nums">
                  {formatCompactCurrency(currentSavings, currency)}
                </span>
              </span>
            </div>

            <div className="space-y-2.5">
              {tiers.map((tier) => {
                const progress = tier.value > 0 ? Math.min((currentSavings / tier.value) * 100, 100) : 100;
                const widthPct = Math.min((tier.value / maxTierValue) * 100, 100);
                const achieved = currentSavings >= tier.value;
                return (
                  <div key={tier.id} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className={achieved ? 'font-bold text-emerald-300' : 'text-forest-200'}>
                        {tier.label}
                      </span>
                      <span dir="ltr" className="font-semibold text-white tabular-nums">
                        {formatCompactCurrency(tier.value, currency)} ({progress.toFixed(0)}%)
                      </span>
                    </div>
                    <div className="relative h-2 w-full overflow-hidden rounded-full bg-white/10">
                      <div
                        className="absolute inset-y-0 start-0 rounded-full bg-white/10"
                        style={{ width: `${widthPct}%` }}
                      />
                      <div
                        className={`relative h-full rounded-full transition-all duration-500 ${
                          achieved ? 'bg-emerald-400' : 'bg-emerald-500/70'
                        }`}
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* +5% Savings Rate Delta */}
          <div className="rounded-xl border border-emerald-400/25 bg-emerald-950/60 p-4">
            <div className="flex items-center gap-2 text-xs font-bold text-emerald-300">
              <Zap className="h-4 w-4 shrink-0" />
              <span>{t.boostTitle}</span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-forest-100">
              {plan.yearsToFIRE === 0 ? (
                t.boostReached
              ) : plan.yearsSavedWith5PctMoreSavings !== null ? (
                isAr ? (
                  <>
                    زيادة ادخارك بمقدار{' '}
                    <span dir="ltr" className="inline-block font-bold text-emerald-300 tabular-nums">5%</span>{' '}
                    من دخلك تختصر{' '}
                    <span dir="ltr" className="inline-block font-bold text-emerald-300 tabular-nums">
                      {plan.yearsSavedWith5PctMoreSavings.toFixed(1)}
                    </span>{' '}
                    {formatArabicYearsUnit(plan.yearsSavedWith5PctMoreSavings)} من رحلتك (الوصول عند عمر{' '}
                    <span dir="ltr" className="inline-block font-bold text-white tabular-nums">
                      {Math.round(currentAge + plan.boostedYearsToFIRE)}
                    </span>
                    ).
                  </>
                ) : (
                  <>
                    Saving an extra{' '}
                    <span dir="ltr" className="inline-block font-bold text-emerald-300 tabular-nums">5%</span>{' '}
                    of income cuts{' '}
                    <span dir="ltr" className="inline-block font-bold text-emerald-300 tabular-nums">
                      {plan.yearsSavedWith5PctMoreSavings.toFixed(1)}
                    </span>{' '}
                    years off your timeline (reaching FIRE at age{' '}
                    <span dir="ltr" className="inline-block font-bold text-white tabular-nums">
                      {Math.round(currentAge + plan.boostedYearsToFIRE)}
                    </span>
                    ).
                  </>
                )
              ) : (
                t.boostUnreachable
              )}
            </p>
          </div>

          {plan.yearsToFIRE === Infinity && (
            <div
              role="alert"
              className="rounded-xl border border-rose-400/30 bg-rose-950/60 p-3.5 text-xs font-medium leading-relaxed text-rose-200"
            >
              {t.warningDeficit}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default FIRECalculator;
