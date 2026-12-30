import assert from 'node:assert/strict';
import test from 'node:test';
import {
  DEFAULT_FX_RATES,
  calculateCompoundSchedule,
  calculateFirePlan,
  calculatePipValuePerStandardLot,
  formatArabicYearsUnit,
} from '../utils/calculatorMath';
import { calculatePositionSizeWithCommission } from '../utils/positionSizeCommission';

const approxEqual = (actual: number, expected: number, tolerance = 1e-6, message?: string) => {
  assert.ok(
    Math.abs(actual - expected) <= tolerance,
    message ?? `Expected ${actual} to be within ${tolerance} of ${expected}`,
  );
};

test('direct USD pairs return exactly $10 per pip per standard lot', () => {
  for (const pair of ['EUR/USD', 'GBP/USD', 'AUD/USD', 'NZD/USD']) {
    const res = calculatePipValuePerStandardLot({ pair, accountCurrency: 'USD' });
    approxEqual(res.pipValueUsd, 10);
    approxEqual(res.pipValue, 10);
    assert.equal(res.pipSize, 0.0001);
  }
});

test('indirect USD pairs divide by marketPrice (USD/JPY, USD/CAD, USD/CHF)', () => {
  const jpy = calculatePipValuePerStandardLot({
    pair: 'USD/JPY',
    accountCurrency: 'USD',
    marketPrice: 152.0,
  });
  approxEqual(jpy.pipValueUsd, 1000 / 152.0);
  approxEqual(jpy.pipValue, 1000 / 152.0);
  assert.equal(jpy.pipSize, 0.01);

  const cad = calculatePipValuePerStandardLot({
    pair: 'USD/CAD',
    accountCurrency: 'USD',
    marketPrice: 1.38,
  });
  approxEqual(cad.pipValueUsd, 10 / 1.38);

  const chf = calculatePipValuePerStandardLot({
    pair: 'USD/CHF',
    accountCurrency: 'USD',
    marketPrice: 0.88,
  });
  approxEqual(chf.pipValueUsd, 10 / 0.88);
});

test('cross pairs convert via quote-to-USD rate (EUR/GBP, EUR/JPY, GBP/JPY, AUD/JPY)', () => {
  const eurGbp = calculatePipValuePerStandardLot({
    pair: 'EUR/GBP',
    accountCurrency: 'USD',
    conversionRate: 1.27,
  });
  approxEqual(eurGbp.pipValueUsd, 12.7);
  approxEqual(eurGbp.pipValue, 12.7);

  const eurJpy = calculatePipValuePerStandardLot({
    pair: 'EUR/JPY',
    accountCurrency: 'USD',
    conversionRate: 150.0,
  });
  approxEqual(eurJpy.pipValueUsd, 1000 / 150.0);

  const gbpJpy = calculatePipValuePerStandardLot({
    pair: 'GBP/JPY',
    accountCurrency: 'USD',
    conversionRate: 152.0,
  });
  approxEqual(gbpJpy.pipValueUsd, 1000 / 152.0);

  const audJpy = calculatePipValuePerStandardLot({
    pair: 'AUD/JPY',
    accountCurrency: 'USD',
    conversionRate: 152.0,
  });
  approxEqual(audJpy.pipValueUsd, 1000 / 152.0);
});

test('gold (XAU/USD) equals $1.00 per $0.01 point per 100 oz standard lot', () => {
  const gold = calculatePipValuePerStandardLot({ pair: 'XAU/USD', accountCurrency: 'USD' });
  approxEqual(gold.pipValueUsd, 1.0);
  approxEqual(gold.pipValue, 1.0);
  assert.equal(gold.pipSize, 0.01);
  assert.equal(gold.lotSize, 100);
});

test('account currency conversions handle EUR, GBP, SAR, and AED properly', () => {
  const sar = calculatePipValuePerStandardLot({ pair: 'EUR/USD', accountCurrency: 'SAR' });
  approxEqual(sar.pipValue, 10 * DEFAULT_FX_RATES['USD/SAR']);
  approxEqual(sar.pipValue, 37.5);

  const aed = calculatePipValuePerStandardLot({ pair: 'EUR/USD', accountCurrency: 'AED' });
  approxEqual(aed.pipValue, 10 * DEFAULT_FX_RATES['USD/AED']);
  approxEqual(aed.pipValue, 36.725);

  const eur = calculatePipValuePerStandardLot({ pair: 'EUR/USD', accountCurrency: 'EUR' });
  approxEqual(eur.pipValue, 10 / DEFAULT_FX_RATES['EUR/USD']);

  const gbp = calculatePipValuePerStandardLot({ pair: 'EUR/GBP', accountCurrency: 'GBP' });
  approxEqual(gbp.pipValue, 10.0);

  const goldSar = calculatePipValuePerStandardLot({ pair: 'XAU/USD', accountCurrency: 'SAR' });
  approxEqual(goldSar.pipValue, 3.75);
});

test('pip value calculator rejects invalid non-positive prices', () => {
  assert.throws(() =>
    calculatePipValuePerStandardLot({ pair: 'USD/JPY', accountCurrency: 'USD', marketPrice: 0 }),
  );
  assert.throws(() =>
    calculatePipValuePerStandardLot({ pair: 'EUR/GBP', accountCurrency: 'USD', conversionRate: -1 }),
  );
});

test('pip value feeds cleanly into calculatePositionSizeWithCommission', () => {
  const pip = calculatePipValuePerStandardLot({
    pair: 'USD/JPY',
    accountCurrency: 'USD',
    marketPrice: 150.0,
  });
  const sizing = calculatePositionSizeWithCommission({
    riskAmount: 100,
    stopLoss: 30,
    pipValue: pip.pipValue,
    includeCommission: true,
    commissionPerLot: 7,
    commissionBasis: 'roundTrip',
  });
  assert.ok(sizing.standardLots > 0);
  assert.ok(sizing.totalLossAtStop <= 100);
  approxEqual(sizing.totalLossAtStop, sizing.stopLossAmount + sizing.estimatedCommission);
});

test('FIRE handles 0% expected return without NaN', () => {
  const plan = calculateFirePlan({
    currentAge: 30,
    currentSavings: 100000,
    annualIncome: 80000,
    annualExpenses: 40000,
    expectedReturnPct: 0,
    withdrawalRatePct: 4,
    inflationPct: 0,
  });
  assert.equal(plan.fireNumber, 1_000_000);
  assert.equal(plan.leanFireNumber, 750_000);
  assert.equal(plan.fatFireNumber, 1_500_000);
  assert.equal(plan.coastFireNumber, 1_000_000);
  approxEqual(plan.yearsToFIRE, (1_000_000 - 100_000) / 40_000);
  assert.ok(Number.isFinite(plan.yearsToFIRE));
});

test('FIRE returns Infinity when target takes more than 100 years (never 0)', () => {
  const plan = calculateFirePlan({
    currentAge: 30,
    currentSavings: 0,
    annualIncome: 100_000,
    annualExpenses: 99_500,
    expectedReturnPct: 0,
    withdrawalRatePct: 4,
    inflationPct: 0,
  });
  assert.equal(plan.yearsToFIRE, Infinity);
  assert.equal(plan.fireAge, Infinity);
  assert.ok(plan.yearsToFIRE !== 0);
});

test('FIRE handles already-reached target and computes +5% savings delta', () => {
  const reached = calculateFirePlan({
    currentAge: 40,
    currentSavings: 1_500_000,
    annualIncome: 100_000,
    annualExpenses: 40_000,
    expectedReturnPct: 7,
    withdrawalRatePct: 4,
  });
  assert.equal(reached.yearsToFIRE, 0);
  assert.equal(reached.fireAge, 40);

  const active = calculateFirePlan({
    currentAge: 30,
    currentSavings: 50_000,
    annualIncome: 80_000,
    annualExpenses: 50_000,
    expectedReturnPct: 7,
    withdrawalRatePct: 4,
  });
  assert.ok(active.yearsSavedWith5PctMoreSavings !== null && active.yearsSavedWith5PctMoreSavings > 0);
  assert.ok(active.boostedYearsToFIRE < active.yearsToFIRE);
  assert.ok(active.coastFireNumber < active.fireNumber);
});

test('FIRE handles expectedReturn equal to inflation (real rate === 0)', () => {
  const plan = calculateFirePlan({
    currentAge: 30,
    currentSavings: 200_000,
    annualIncome: 100_000,
    annualExpenses: 60_000,
    expectedReturnPct: 3,
    withdrawalRatePct: 4,
    inflationPct: 3,
  });
  approxEqual(plan.yearsToFIRE, (1_500_000 - 200_000) / 40_000);
});

test('Compound schedule handles 0% return without NaN', () => {
  const res = calculateCompoundSchedule({
    initialAmount: 10_000,
    monthlyContribution: 500,
    annualRatePct: 0,
    years: 10,
    compoundFrequency: 'monthly',
    inflationPct: 0,
  });
  assert.equal(res.totalContributed, 10_000 + 500 * 120);
  assert.equal(res.totalValue, 70_000);
  assert.equal(res.interestEarned, 0);
  assert.equal(res.returnOnInvestment, 0);
  assert.equal(res.yearlyData[10].total, 70_000);
});

test('Compound schedule headline matches final yearly point across all frequencies', () => {
  const frequencies = ['annually', 'quarterly', 'monthly', 'daily'] as const;
  const totals: Record<string, number> = {};

  for (const freq of frequencies) {
    const res = calculateCompoundSchedule({
      initialAmount: 10_000,
      monthlyContribution: 500,
      annualRatePct: 8,
      years: 20,
      compoundFrequency: freq,
      inflationPct: 2.5,
    });
    const last = res.yearlyData[res.yearlyData.length - 1];
    assert.equal(res.yearlyData.length, 21);
    approxEqual(res.totalValue, last.total, 1e-8);
    approxEqual(res.totalContributed, last.contributed, 1e-8);
    approxEqual(res.interestEarned, last.interest, 1e-8);
    approxEqual(res.realTotalValue, last.realTotal, 1e-8);
    assert.ok(res.realTotalValue < res.totalValue);
    assert.equal(res.scenarios.length, 3);
    assert.ok(res.scenarios[0].totalValue < res.scenarios[1].totalValue);
    assert.ok(res.scenarios[1].totalValue < res.scenarios[2].totalValue);
    totals[freq] = res.totalValue;
  }

  // Higher compounding frequency must strictly increase total for r > 0
  assert.ok(totals.annually < totals.quarterly);
  assert.ok(totals.quarterly < totals.monthly);
  assert.ok(totals.monthly < totals.daily);

  // Check exact lump-sum formula for daily compounding with 0 monthly contribution
  const dailyLump = calculateCompoundSchedule({
    initialAmount: 10_000,
    monthlyContribution: 0,
    annualRatePct: 8,
    years: 10,
    compoundFrequency: 'daily',
  });
  approxEqual(dailyLump.totalValue, 10_000 * Math.pow(1 + 0.08 / 365, 365 * 10), 1e-6);
});

test('formatArabicYearsUnit uses proper Arabic pluralization', () => {
  assert.equal(formatArabicYearsUnit(1), 'سنة');
  assert.equal(formatArabicYearsUnit(2), 'سنتان');
  assert.equal(formatArabicYearsUnit(3), 'سنوات');
  assert.equal(formatArabicYearsUnit(5), 'سنوات');
  assert.equal(formatArabicYearsUnit(10), 'سنوات');
  assert.equal(formatArabicYearsUnit(11), 'سنة');
  assert.equal(formatArabicYearsUnit(20), 'سنة');
  assert.equal(formatArabicYearsUnit(30), 'سنة');
  assert.equal(formatArabicYearsUnit(105), 'سنوات');
  assert.equal(formatArabicYearsUnit(12.5), 'سنة');
});
