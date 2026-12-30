export type AccountCurrency = 'USD' | 'EUR' | 'GBP' | 'SAR' | 'AED';
export type CalculatorLanguage = 'en' | 'ar';
export type CompoundFrequency = 'daily' | 'monthly' | 'quarterly' | 'annually';

export const ACCOUNT_CURRENCIES: readonly AccountCurrency[] = ['USD', 'EUR', 'GBP', 'SAR', 'AED'] as const;

export const SUPPORTED_PAIRS: readonly string[] = [
  'EUR/USD',
  'GBP/USD',
  'USD/JPY',
  'USD/CAD',
  'AUD/USD',
  'NZD/USD',
  'USD/CHF',
  'EUR/GBP',
  'EUR/JPY',
  'GBP/JPY',
  'AUD/JPY',
  'XAU/USD',
] as const;

/**
 * Editable offline FX reference rates (no runtime external API calls).
 */
export const DEFAULT_FX_RATES: Record<string, number> = {
  'EUR/USD': 1.08,
  'GBP/USD': 1.27,
  'USD/JPY': 152.0,
  'USD/CHF': 0.88,
  'USD/CAD': 1.38,
  'AUD/USD': 0.66,
  'NZD/USD': 0.60,
  'USD/SAR': 3.75,
  'USD/AED': 3.6725,
};

export const DEFAULT_GOLD_PRICE = 2650.0;

export const CURRENCY_META: Record<
  AccountCurrency,
  { code: AccountCurrency; symbol: string; nameEn: string; nameAr: string }
> = {
  USD: { code: 'USD', symbol: '$', nameEn: 'US Dollar', nameAr: 'الدولار الأمريكي' },
  EUR: { code: 'EUR', symbol: '€', nameEn: 'Euro', nameAr: 'اليورو' },
  GBP: { code: 'GBP', symbol: '£', nameEn: 'British Pound', nameAr: 'الجنيه الإسترليني' },
  SAR: { code: 'SAR', symbol: 'SAR', nameEn: 'Saudi Riyal', nameAr: 'الريال السعودي' },
  AED: { code: 'AED', symbol: 'AED', nameEn: 'UAE Dirham', nameAr: 'الدرهم الإماراتي' },
};

export const COMPOUND_FREQUENCIES: Record<CompoundFrequency, number> = {
  daily: 365,
  monthly: 12,
  quarterly: 4,
  annually: 1,
};

const QUOTE_TO_USD_SPECS: Record<string, { pair: string; mode: 'multiply' | 'divide' }> = {
  JPY: { pair: 'USD/JPY', mode: 'divide' },
  CHF: { pair: 'USD/CHF', mode: 'divide' },
  CAD: { pair: 'USD/CAD', mode: 'divide' },
  GBP: { pair: 'GBP/USD', mode: 'multiply' },
  EUR: { pair: 'EUR/USD', mode: 'multiply' },
  AUD: { pair: 'AUD/USD', mode: 'multiply' },
  NZD: { pair: 'NZD/USD', mode: 'multiply' },
};

const ACCOUNT_FX_SPECS: Record<Exclude<AccountCurrency, 'USD'>, { pair: string; mode: 'multiply' | 'divide' }> = {
  EUR: { pair: 'EUR/USD', mode: 'divide' },
  GBP: { pair: 'GBP/USD', mode: 'divide' },
  SAR: { pair: 'USD/SAR', mode: 'multiply' },
  AED: { pair: 'USD/AED', mode: 'multiply' },
};

export const isAccountCurrency = (value: string): value is AccountCurrency =>
  (ACCOUNT_CURRENCIES as readonly string[]).includes(value);

export const getPipSize = (pair: string): number => {
  if (pair === 'XAU/USD') return 0.01;
  return pair.includes('JPY') ? 0.01 : 0.0001;
};

export const getStandardLotSize = (pair: string): number => {
  if (pair === 'XAU/USD') return 100;
  return 100000;
};

export interface ConversionRequirements {
  needsMarketPrice: boolean;
  needsConversionRate: boolean;
  conversionPairLabel: string | null;
  conversionMode: 'multiply' | 'divide' | null;
  defaultMarketPrice: number | null;
  defaultConversionRate: number | null;
  needsAccountFxRate: boolean;
  accountFxPairLabel: string | null;
  defaultAccountFxRate: number;
}

export const getConversionRequirements = (
  pair: string,
  accountCurrency: AccountCurrency,
  fxRates: Record<string, number> = DEFAULT_FX_RATES,
): ConversionRequirements => {
  const needsAccountFxRate = accountCurrency !== 'USD';
  const accountFxSpec = needsAccountFxRate ? ACCOUNT_FX_SPECS[accountCurrency] : null;
  const accountFxPairLabel = accountFxSpec ? accountFxSpec.pair : null;
  const defaultAccountFxRate = accountFxSpec ? (fxRates[accountFxSpec.pair] ?? 1) : 1;

  if (pair === 'XAU/USD') {
    return {
      needsMarketPrice: false,
      needsConversionRate: false,
      conversionPairLabel: null,
      conversionMode: null,
      defaultMarketPrice: DEFAULT_GOLD_PRICE,
      defaultConversionRate: null,
      needsAccountFxRate,
      accountFxPairLabel,
      defaultAccountFxRate,
    };
  }

  const [baseCurrency, quoteCurrency] = pair.split('/');

  if (quoteCurrency === 'USD') {
    return {
      needsMarketPrice: false,
      needsConversionRate: false,
      conversionPairLabel: null,
      conversionMode: null,
      defaultMarketPrice: fxRates[pair] ?? null,
      defaultConversionRate: null,
      needsAccountFxRate,
      accountFxPairLabel,
      defaultAccountFxRate,
    };
  }

  if (baseCurrency === 'USD') {
    return {
      needsMarketPrice: true,
      needsConversionRate: false,
      conversionPairLabel: null,
      conversionMode: null,
      defaultMarketPrice: fxRates[pair] ?? null,
      defaultConversionRate: null,
      needsAccountFxRate,
      accountFxPairLabel,
      defaultAccountFxRate,
    };
  }

  const spec = QUOTE_TO_USD_SPECS[quoteCurrency] ?? null;
  return {
    needsMarketPrice: false,
    needsConversionRate: Boolean(spec),
    conversionPairLabel: spec ? spec.pair : null,
    conversionMode: spec ? spec.mode : null,
    defaultMarketPrice: null,
    defaultConversionRate: spec ? (fxRates[spec.pair] ?? null) : null,
    needsAccountFxRate,
    accountFxPairLabel,
    defaultAccountFxRate,
  };
};

export const convertUsdToAccountCurrency = (
  usdAmount: number,
  accountCurrency: AccountCurrency,
  accountFxRate?: number,
  fxRates: Record<string, number> = DEFAULT_FX_RATES,
): number => {
  if (accountCurrency === 'USD') return usdAmount;
  const spec = ACCOUNT_FX_SPECS[accountCurrency];
  const rate =
    accountFxRate !== undefined && Number.isFinite(accountFxRate) && accountFxRate > 0
      ? accountFxRate
      : fxRates[spec.pair];

  if (!Number.isFinite(rate) || rate <= 0) {
    throw new Error(`Invalid conversion rate for ${spec.pair}.`);
  }

  return spec.mode === 'divide' ? usdAmount / rate : usdAmount * rate;
};

export interface PipValueInput {
  pair: string;
  accountCurrency: AccountCurrency;
  marketPrice?: number;
  conversionRate?: number;
  accountFxRate?: number;
  fxRates?: Record<string, number>;
}

export interface PipValueResult {
  pipValue: number;
  pipValueUsd: number;
  pipSize: number;
  lotSize: number;
  conversionUsed: string | null;
  conversionRateUsed: number | null;
  accountFxRateUsed: number;
}

/**
 * Calculates the value of 1 pip (or $0.01 point for XAU/USD) for 1.00 standard lot,
 * computing the USD pip value first and then converting into accountCurrency.
 */
export const calculatePipValuePerStandardLot = ({
  pair,
  accountCurrency,
  marketPrice,
  conversionRate,
  accountFxRate,
  fxRates = DEFAULT_FX_RATES,
}: PipValueInput): PipValueResult => {
  const pipSize = getPipSize(pair);
  const lotSize = getStandardLotSize(pair);

  let pipValueUsd: number;
  let conversionUsed: string | null = null;
  let conversionRateUsed: number | null = null;

  if (pair === 'XAU/USD') {
    // 1 standard lot = 100 oz; a $0.01 move (1 point) = $1.00 USD
    pipValueUsd = pipSize * lotSize;
  } else {
    const [baseCurrency, quoteCurrency] = pair.split('/');
    const rawQuotePipValue = pipSize * lotSize;

    if (quoteCurrency === 'USD') {
      // Direct pair: EUR/USD, GBP/USD, AUD/USD, NZD/USD = $10 per pip
      pipValueUsd = rawQuotePipValue;
    } else if (baseCurrency === 'USD') {
      // Indirect pair: USD/JPY, USD/CAD, USD/CHF = (pipSize * 100000) / marketPrice
      const effectivePrice =
        marketPrice !== undefined ? marketPrice : fxRates[pair];
      if (!Number.isFinite(effectivePrice) || effectivePrice <= 0) {
        throw new Error(`Please enter a valid positive market price for ${pair}.`);
      }
      pipValueUsd = rawQuotePipValue / effectivePrice;
      conversionUsed = pair;
      conversionRateUsed = effectivePrice;
    } else {
      // Cross pair: EUR/GBP, EUR/JPY, GBP/JPY, AUD/JPY, etc.
      const spec = QUOTE_TO_USD_SPECS[quoteCurrency];
      if (!spec) {
        throw new Error(`Cross-currency conversion for ${pair} is not supported.`);
      }
      const effectiveRate =
        conversionRate !== undefined ? conversionRate : fxRates[spec.pair];
      if (!Number.isFinite(effectiveRate) || effectiveRate <= 0) {
        throw new Error(`Please enter a valid positive conversion rate for ${spec.pair}.`);
      }
      pipValueUsd =
        spec.mode === 'divide'
          ? rawQuotePipValue / effectiveRate
          : rawQuotePipValue * effectiveRate;
      conversionUsed = spec.pair;
      conversionRateUsed = effectiveRate;
    }
  }

  let effectiveAccountFxRate = 1;
  if (accountCurrency !== 'USD') {
    const accountSpec = ACCOUNT_FX_SPECS[accountCurrency];
    const fallbackFromCross =
      accountFxRate === undefined && conversionUsed === accountSpec.pair && conversionRateUsed !== null
        ? conversionRateUsed
        : undefined;
    effectiveAccountFxRate =
      accountFxRate !== undefined
        ? accountFxRate
        : fallbackFromCross !== undefined
          ? fallbackFromCross
          : fxRates[accountSpec.pair];

    if (!Number.isFinite(effectiveAccountFxRate) || effectiveAccountFxRate <= 0) {
      throw new Error(`Please enter a valid positive conversion rate for ${accountSpec.pair}.`);
    }
  }

  const pipValue = convertUsdToAccountCurrency(
    pipValueUsd,
    accountCurrency,
    effectiveAccountFxRate,
    fxRates,
  );

  return {
    pipValue,
    pipValueUsd,
    pipSize,
    lotSize,
    conversionUsed,
    conversionRateUsed,
    accountFxRateUsed: effectiveAccountFxRate,
  };
};

export interface FirePlanInput {
  currentAge: number;
  currentSavings: number;
  annualIncome: number;
  annualExpenses: number;
  expectedReturnPct: number;
  withdrawalRatePct: number;
  inflationPct?: number;
}

export interface FireMilestonePoint {
  year: number;
  age: number;
  balance: number;
  leanFireNumber: number;
  fireNumber: number;
  fatFireNumber: number;
}

export interface FirePlanResult {
  fireNumber: number;
  leanFireNumber: number;
  fatFireNumber: number;
  coastFireNumber: number;
  yearsToFIRE: number;
  fireAge: number;
  annualSavings: number;
  savingsRate: number;
  realReturnPct: number;
  yearsSavedWith5PctMoreSavings: number | null;
  boostedYearsToFIRE: number;
  timeline: FireMilestonePoint[];
}

const solveYearsToTarget = (
  pv: number,
  pmt: number,
  fv: number,
  realRate: number,
  maxYears = 100,
): number => {
  if (!Number.isFinite(fv) || fv <= 0) return 0;
  if (pv >= fv) return 0;
  if (!Number.isFinite(pmt) || pmt <= 0) return Infinity;

  if (Math.abs(realRate) < 1e-10) {
    const exactYears = (fv - pv) / pmt;
    return exactYears > maxYears ? Infinity : exactYears;
  }

  let balance = pv;
  for (let year = 1; year <= maxYears; year++) {
    const nextBalance = balance * (1 + realRate) + pmt;
    if (nextBalance >= fv) {
      const delta = nextBalance - balance;
      const fraction = delta > 0 ? (fv - balance) / delta : 0;
      return (year - 1) + Math.min(Math.max(fraction, 0), 1);
    }
    balance = nextBalance;
  }

  return Infinity;
};

export const calculateFirePlan = ({
  currentAge,
  currentSavings,
  annualIncome,
  annualExpenses,
  expectedReturnPct,
  withdrawalRatePct,
  inflationPct = 0,
}: FirePlanInput): FirePlanResult => {
  const safeAge = Number.isFinite(currentAge) ? currentAge : 30;
  const safeSavings = Number.isFinite(currentSavings) ? Math.max(0, currentSavings) : 0;
  const safeIncome = Number.isFinite(annualIncome) ? Math.max(0, annualIncome) : 0;
  const safeExpenses = Number.isFinite(annualExpenses) ? Math.max(0, annualExpenses) : 0;
  const safeWithdrawalRate = Number.isFinite(withdrawalRatePct) && withdrawalRatePct > 0 ? withdrawalRatePct : 4;
  const nominalRate = Number.isFinite(expectedReturnPct) ? expectedReturnPct / 100 : 0;
  const inflationRate = Number.isFinite(inflationPct) ? inflationPct / 100 : 0;

  // Fisher equation for real rate of return; equals nominal when inflationPct === 0
  const realRate =
    inflationRate === 0
      ? nominalRate
      : (1 + nominalRate) / (1 + inflationRate) - 1;

  const annualSavings = safeIncome - safeExpenses;
  const savingsRate = safeIncome > 0 ? (annualSavings / safeIncome) * 100 : 0;

  const fireNumber = safeExpenses * (100 / safeWithdrawalRate);
  const leanFireNumber = fireNumber * 0.75;
  const fatFireNumber = fireNumber * 1.5;

  const yearsTo65 = Math.max(0, 65 - safeAge);
  const coastFireNumber =
    yearsTo65 === 0 || 1 + realRate <= 0
      ? fireNumber
      : fireNumber / Math.pow(1 + realRate, yearsTo65);

  const yearsToFIRE = solveYearsToTarget(safeSavings, annualSavings, fireNumber, realRate, 100);
  const fireAge = Number.isFinite(yearsToFIRE) ? safeAge + yearsToFIRE : Infinity;

  // +5% savings rate boost (saving an additional 5% of annual income)
  const boostedAnnualSavings = annualSavings + safeIncome * 0.05;
  const boostedYearsToFIRE =
    safeIncome > 0
      ? solveYearsToTarget(safeSavings, boostedAnnualSavings, fireNumber, realRate, 100)
      : yearsToFIRE;

  const yearsSavedWith5PctMoreSavings =
    Number.isFinite(yearsToFIRE) && Number.isFinite(boostedYearsToFIRE)
      ? Math.max(0, yearsToFIRE - boostedYearsToFIRE)
      : null;

  const horizonYears = Number.isFinite(yearsToFIRE)
    ? Math.min(Math.max(Math.ceil(yearsToFIRE) + 2, 10), 60)
    : 30;

  const timeline: FireMilestonePoint[] = [];
  let projected = safeSavings;
  for (let year = 0; year <= horizonYears; year++) {
    if (year > 0) {
      projected = Math.max(0, projected * (1 + realRate) + annualSavings);
    }
    timeline.push({
      year,
      age: safeAge + year,
      balance: projected,
      leanFireNumber,
      fireNumber,
      fatFireNumber,
    });
  }

  return {
    fireNumber,
    leanFireNumber,
    fatFireNumber,
    coastFireNumber,
    yearsToFIRE,
    fireAge,
    annualSavings,
    savingsRate,
    realReturnPct: realRate * 100,
    yearsSavedWith5PctMoreSavings,
    boostedYearsToFIRE,
    timeline,
  };
};

export interface CompoundScheduleInput {
  initialAmount: number;
  monthlyContribution: number;
  annualRatePct: number;
  years: number;
  compoundFrequency: CompoundFrequency;
  inflationPct?: number;
}

export interface CompoundYearPoint {
  year: number;
  contributed: number;
  interest: number;
  total: number;
  realContributed: number;
  realInterest: number;
  realTotal: number;
}

export interface CompoundScenario {
  id: 'conservative' | 'base' | 'optimistic';
  ratePct: number;
  totalValue: number;
  realTotalValue: number;
  interestEarned: number;
}

export interface CompoundScheduleResult {
  totalValue: number;
  totalContributed: number;
  interestEarned: number;
  returnOnInvestment: number;
  realTotalValue: number;
  realContributed: number;
  realInterestEarned: number;
  realReturnOnInvestment: number;
  effectiveAnnualYieldPct: number;
  effectiveMonthlyRate: number;
  yearlyData: CompoundYearPoint[];
  scenarios: CompoundScenario[];
}

const computeSchedulePoints = (
  initialAmount: number,
  monthlyContribution: number,
  annualRatePct: number,
  years: number,
  compoundFrequency: CompoundFrequency,
  inflationPct: number,
): {
  effectiveMonthlyRate: number;
  effectiveAnnualYieldPct: number;
  yearlyData: CompoundYearPoint[];
} => {
  const n = COMPOUND_FREQUENCIES[compoundFrequency];
  const r = annualRatePct / 100;
  const inf = inflationPct / 100;
  const effectiveMonthlyRate = r === 0 ? 0 : Math.pow(1 + r / n, n / 12) - 1;
  const effectiveAnnualYieldPct = r === 0 ? 0 : (Math.pow(1 + r / n, n) - 1) * 100;
  const safeYears = Math.max(0, Math.round(years));

  const yearlyData: CompoundYearPoint[] = [];

  for (let year = 0; year <= safeYears; year++) {
    const months = year * 12;
    let total: number;

    if (Math.abs(effectiveMonthlyRate) < 1e-12) {
      total = initialAmount + monthlyContribution * months;
    } else {
      const growthFactor = Math.pow(1 + effectiveMonthlyRate, months);
      const fvInitial = initialAmount * growthFactor;
      const fvContributions =
        monthlyContribution * ((growthFactor - 1) / effectiveMonthlyRate);
      total = fvInitial + fvContributions;
    }

    const contributed = initialAmount + monthlyContribution * months;
    const interest = total - contributed;
    const inflationFactor = inf === 0 ? 1 : Math.pow(1 + inf, year);
    const realTotal = total / inflationFactor;
    const realContributed = contributed / inflationFactor;
    const realInterest = realTotal - realContributed;

    yearlyData.push({
      year,
      contributed,
      interest,
      total,
      realContributed,
      realInterest,
      realTotal,
    });
  }

  return { effectiveMonthlyRate, effectiveAnnualYieldPct, yearlyData };
};

/**
 * Exact compounding schedule where headline totals and yearly points share
 * the exact same effective monthly rate derived from compoundFrequency.
 */
export const calculateCompoundSchedule = ({
  initialAmount,
  monthlyContribution,
  annualRatePct,
  years,
  compoundFrequency,
  inflationPct = 0,
}: CompoundScheduleInput): CompoundScheduleResult => {
  const safeInitial = Number.isFinite(initialAmount) ? Math.max(0, initialAmount) : 0;
  const safeMonthly = Number.isFinite(monthlyContribution) ? Math.max(0, monthlyContribution) : 0;
  const safeRate = Number.isFinite(annualRatePct) ? Math.max(0, annualRatePct) : 0;
  const safeYears = Number.isFinite(years) ? Math.min(Math.max(Math.round(years), 1), 60) : 1;
  const safeInflation = Number.isFinite(inflationPct) ? Math.max(0, inflationPct) : 0;

  const { effectiveMonthlyRate, effectiveAnnualYieldPct, yearlyData } = computeSchedulePoints(
    safeInitial,
    safeMonthly,
    safeRate,
    safeYears,
    compoundFrequency,
    safeInflation,
  );

  const finalPoint = yearlyData[yearlyData.length - 1];
  const returnOnInvestment =
    finalPoint.contributed > 0 ? (finalPoint.interest / finalPoint.contributed) * 100 : 0;
  const realReturnOnInvestment =
    finalPoint.realContributed > 0
      ? (finalPoint.realInterest / finalPoint.realContributed) * 100
      : 0;

  const scenarioDefs: Array<{ id: 'conservative' | 'base' | 'optimistic'; ratePct: number }> = [
    { id: 'conservative', ratePct: Math.max(0, safeRate - 2) },
    { id: 'base', ratePct: safeRate },
    { id: 'optimistic', ratePct: safeRate + 2 },
  ];

  const scenarios: CompoundScenario[] = scenarioDefs.map(({ id, ratePct }) => {
    const pts = computeSchedulePoints(
      safeInitial,
      safeMonthly,
      ratePct,
      safeYears,
      compoundFrequency,
      safeInflation,
    ).yearlyData;
    const end = pts[pts.length - 1];
    return {
      id,
      ratePct,
      totalValue: end.total,
      realTotalValue: end.realTotal,
      interestEarned: end.interest,
    };
  });

  return {
    totalValue: finalPoint.total,
    totalContributed: finalPoint.contributed,
    interestEarned: finalPoint.interest,
    returnOnInvestment,
    realTotalValue: finalPoint.realTotal,
    realContributed: finalPoint.realContributed,
    realInterestEarned: finalPoint.realInterest,
    realReturnOnInvestment,
    effectiveAnnualYieldPct,
    effectiveMonthlyRate,
    yearlyData,
    scenarios,
  };
};

/**
 * Formats currency values with Latin digits so decimals/signs remain crisp in LTR and RTL.
 */
export const formatCurrency = (
  amount: number,
  currency: AccountCurrency,
  maximumFractionDigits = 2,
  minimumFractionDigits?: number,
): string => {
  if (!Number.isFinite(amount)) return '—';
  const minFrac = minimumFractionDigits !== undefined ? minimumFractionDigits : Math.min(maximumFractionDigits, 2);
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: minFrac,
    maximumFractionDigits,
  }).format(amount);
};

export const formatCompactCurrency = (amount: number, currency: AccountCurrency): string => {
  if (!Number.isFinite(amount)) return '—';
  if (Math.abs(amount) >= 1_000_000) {
    const symbol = CURRENCY_META[currency].symbol;
    const val = (amount / 1_000_000).toFixed(2);
    return symbol.length === 1 ? `${symbol}${val}M` : `${val}M ${symbol}`;
  }
  if (Math.abs(amount) >= 1_000) {
    const symbol = CURRENCY_META[currency].symbol;
    const val = (amount / 1_000).toFixed(0);
    return symbol.length === 1 ? `${symbol}${val}k` : `${val}k ${symbol}`;
  }
  return formatCurrency(amount, currency, 0, 0);
};

/**
 * Proper Arabic unit noun for years:
 * - 3–10 (mod 100) => سنوات (e.g. 5 سنوات, 10 سنوات)
 * - 11+ / 0 / 1 / 2 / decimals => سنة (e.g. 20 سنة, 30 سنة, 11 سنة, 12.5 سنة)
 * - exact 2 => سنتان
 */
export const formatArabicYearsUnit = (years: number): string => {
  if (!Number.isFinite(years)) return 'سنة';
  const abs = Math.abs(years);
  if (!Number.isInteger(abs)) return 'سنة';
  if (abs === 2) return 'سنتان';
  const mod100 = abs % 100;
  if (mod100 >= 3 && mod100 <= 10) return 'سنوات';
  return 'سنة';
};
