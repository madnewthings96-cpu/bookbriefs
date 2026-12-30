import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  Copy,
  DollarSign,
  Info,
  Link2,
  Percent,
  Sparkles,
} from 'lucide-react';
import {
  ACCOUNT_CURRENCIES,
  CURRENCY_META,
  DEFAULT_FX_RATES,
  SUPPORTED_PAIRS,
  calculatePipValuePerStandardLot,
  formatCurrency,
  getConversionRequirements,
  isAccountCurrency,
  type AccountCurrency,
  type CalculatorLanguage,
} from '../utils/calculatorMath';
import {
  calculatePositionSizeWithCommission,
  type CommissionBasis,
} from '../utils/positionSizeCommission';

interface PositionSizeCalculatorProps {
  language?: CalculatorLanguage;
}

type RiskType = 'percentage' | 'monetary';

const COPY = {
  en: {
    accountCurrency: 'Account Currency',
    balanceLabel: (symbol: string) => `Account Balance (${symbol})`,
    riskType: 'Risk Type',
    percentage: 'Percentage (%)',
    monetary: 'Monetary',
    riskPercentLabel: 'Risk Percentage (%)',
    riskAmountLabel: (symbol: string) => `Risk Amount (${symbol})`,
    stopLossLabel: (isGold: boolean) => `Stop Loss (${isGold ? 'Points' : 'Pips'})`,
    pairLabel: 'Instrument / Currency Pair',
    goldSpot: '(Gold Spot)',
    marketPriceLabel: (pair: string) => `Current Market Price of ${pair}`,
    conversionLabel: (pair: string) => `Conversion Rate (${pair})`,
    accountFxLabel: (pair: string, ccy: string) => `FX Rate (${pair}) for ${ccy} Account`,
    offlineFxNote: 'Offline reference rate — editable to match your broker quote.',
    includeCommission: 'Include broker commission',
    includeCommissionDesc: 'Optional · Deduct opening and closing fees from your risk budget.',
    commissionPerLot: 'Commission per standard lot',
    commissionQuoted: 'Commission quoted',
    roundTrip: 'Round trip (open + close)',
    perSide: 'Per side (each way)',
    commissionHelp: (ccy: string) =>
      `Enter your broker’s fee for 1.00 standard lot in ${ccy}. For example, 3.50 per side equals 7.00 round trip.`,
    goldNote: 'Gold (XAU/USD): Enter stop loss in price points ($0.01 = 1 point = $1.00 per 1.00 standard lot of 100 oz).',
    submit: 'Calculate Position Size',
    ticketTitle: 'Live Execution Ticket',
    liveBadge: 'Instant',
    riskBudget: 'Risk Budget',
    capitalAtRisk: 'Capital at Risk',
    primaryStandard: 'Primary Standard Lot',
    standardUnits: 'Standard Lots (100k units)',
    goldStandardUnits: 'Standard Lots (100 oz)',
    miniSize: 'Mini Size',
    miniUnits: 'Mini Lots (10k units)',
    microSize: 'Micro Size',
    microUnits: 'Micro Lots (1k units)',
    copyLot: 'Copy Lot',
    copied: 'Copied!',
    copyLink: 'Copy Scenario Link',
    linkCopied: 'Link Copied',
    pipValueLabel: (isGold: boolean) => (isGold ? 'Point Value (1.00 Lot)' : 'Pip Value (1.00 Lot)'),
    commBreakdownTitle: 'Commission Breakdown',
    stopLossLoss: 'Stop-loss loss',
    estCommission: 'Estimated commission (open + close)',
    totalLossAtStop: 'Estimated loss at stop',
    minLotWarning: 'The calculated size is below 0.01 standard lots. Check your broker’s minimum trade size.',
    roundedNote: 'Lot size rounded down to 0.01 standard lots to stay within your risk budget.',
    rrTitle: 'Risk-to-Reward Ladder',
    rrMove: (isGold: boolean) => (isGold ? 'Points' : 'Pips'),
    footerNoteComm: 'Commission is estimated from your entered rate. Spread, slippage, and swap are excluded.',
    footerNoteBase: 'Always verify broker spread and commission before placing the order.',
    errBalance: 'Enter a valid positive account balance for percentage-based risk.',
    errRiskSl: 'Enter valid positive numbers for risk and stop loss.',
    errMarketPrice: (pair: string) => `Enter a valid positive market price for ${pair}.`,
    errConversion: (pair: string) => `Enter a valid positive conversion rate for ${pair}.`,
    errCommission: 'Enter a valid non-negative commission per lot.',
    awaitingInputs: 'Complete the inputs to preview your live execution ticket.',
    ozShort: 'oz',
  },
  ar: {
    accountCurrency: 'عملة الحساب',
    balanceLabel: (symbol: string) => `رصيد الحساب (${symbol})`,
    riskType: 'نوع المخاطرة',
    percentage: 'نسبة مئوية (%)',
    monetary: 'مبلغ ثابت',
    riskPercentLabel: 'نسبة المخاطرة (%)',
    riskAmountLabel: (symbol: string) => `مبلغ المخاطرة (${symbol})`,
    stopLossLabel: (isGold: boolean) => `وقف الخسارة (${isGold ? 'نقطة سعرية Points' : 'نقطة Pips'})`,
    pairLabel: 'الأداة المالية / زوج العملات',
    goldSpot: '(الذهب الفوري)',
    marketPriceLabel: (pair: string) => `السعر الحالي لزوج ${pair}`,
    conversionLabel: (pair: string) => `سعر التحويل (${pair})`,
    accountFxLabel: (pair: string, ccy: string) => `سعر الصرف (${pair}) لحساب ${ccy}`,
    offlineFxNote: 'سعر مرجعي محلي — يمكنك تعديله ليطابق سعر الوسيط.',
    includeCommission: 'احتساب عمولة الوسيط',
    includeCommissionDesc: 'اختياري · خصم عمولة الفتح والإغلاق من ميزانية المخاطرة.',
    commissionPerLot: 'العمولة لكل لوت قياسي',
    commissionQuoted: 'طريقة احتساب العمولة',
    roundTrip: 'ذهاب وإياب (فتح + إغلاق)',
    perSide: 'لكل اتجاه (Per Side)',
    commissionHelp: (ccy: string) =>
      `أدخل عمولة الوسيط لـ 1.00 لوت قياسي بعملة ${ccy}. مثال: 3.50 لكل اتجاه تعادل 7.00 ذهاب وإياب.`,
    goldNote: 'الذهب (XAU/USD): أدخل وقف الخسارة بالنقاط السعرية (0.01$ = نقطة واحدة = 1.00$ للوت القياسي 100 أونصة).',
    submit: 'احسب حجم الصفقة',
    ticketTitle: 'تذكرة التنفيذ المباشرة',
    liveBadge: 'فوري',
    riskBudget: 'ميزانية المخاطرة',
    capitalAtRisk: 'رأس المال المعرض للخطر',
    primaryStandard: 'الحجم الموصى به (لوت قياسي)',
    standardUnits: 'لوت قياسي (100 ألف وحدة)',
    goldStandardUnits: 'لوت قياسي (100 أونصة)',
    miniSize: 'ميني لوت',
    miniUnits: 'ميني لوت (10 آلاف وحدة)',
    microSize: 'مايكرو لوت',
    microUnits: 'مايكرو لوت (ألف وحدة)',
    copyLot: 'نسخ اللوت',
    copied: 'تم النسخ!',
    copyLink: 'نسخ رابط السيناريو',
    linkCopied: 'تم نسخ الرابط',
    pipValueLabel: (isGold: boolean) => (isGold ? 'قيمة النقطة السعرية (1.00 لوت)' : 'قيمة النقطة (1.00 لوت)'),
    commBreakdownTitle: 'تفاصيل العمولة',
    stopLossLoss: 'خسارة وقف الخسارة',
    estCommission: 'العمولة المقدرة (فتح + إغلاق)',
    totalLossAtStop: 'إجمالي الخسارة عند الوقف',
    minLotWarning: 'الحجم المحسوب أقل من 0.01 لوت قياسي. تحقق من الحد الأدنى لدى الوسيط.',
    roundedNote: 'تم تقريب اللوت لأسفل إلى أقرب 0.01 للبقاء داخل ميزانية المخاطرة.',
    rrTitle: 'سُلّم العائد إلى المخاطرة',
    rrMove: (isGold: boolean) => (isGold ? 'نقطة سعرية' : 'نقطة'),
    footerNoteComm: 'العمولة مقدرة حسب السعر المدخل. لا تشمل السبريد أو الانزلاق أو التبييت.',
    footerNoteBase: 'تحقق دائماً من السبريد وعمولة الوسيط قبل تنفيذ الأمر للحفاظ على مخاطرتك.',
    errBalance: 'يرجى إدخال رصيد حساب موجب صحيح لحساب النسبة المئوية.',
    errRiskSl: 'يرجى إدخال قيم موجبة صحيحة للمخاطرة ووقف الخسارة.',
    errMarketPrice: (pair: string) => `يرجى إدخال سعر حالي صحيح لزوج ${pair}.`,
    errConversion: (pair: string) => `يرجى إدخال سعر تحويل صحيح لـ ${pair}.`,
    errCommission: 'يرجى إدخال عمولة غير سالبة صحيحة لكل لوت.',
    awaitingInputs: 'أكمل القيم لعرض تذكرة التنفيذ المباشرة.',
    ozShort: 'أونصة',
  },
} as const;

const BALANCE_PRESETS = [5000, 10000, 50000, 100000];
const RISK_PRESETS = [0.5, 1, 2];
const PAIR_PRESETS = ['EUR/USD', 'XAU/USD', 'GBP/JPY', 'USD/JPY'];

const PositionSizeCalculator: React.FC<PositionSizeCalculatorProps> = ({ language = 'en' }) => {
  const isAr = language === 'ar';
  const t = COPY[language];
  const ticketRef = useRef<HTMLDivElement>(null);

  const [accountCurrency, setAccountCurrency] = useState<AccountCurrency>('USD');
  const [accountBalance, setAccountBalance] = useState('10000');
  const [riskType, setRiskType] = useState<RiskType>('percentage');
  const [riskValue, setRiskValue] = useState('1');
  const [stopLossPips, setStopLossPips] = useState('20');
  const [currencyPair, setCurrencyPair] = useState('EUR/USD');
  const [marketPrice, setMarketPrice] = useState(String(DEFAULT_FX_RATES['USD/JPY']));
  const [conversionPrice, setConversionPrice] = useState(String(DEFAULT_FX_RATES['USD/JPY']));
  const [accountFxRate, setAccountFxRate] = useState('1');
  const [includeCommission, setIncludeCommission] = useState(false);
  const [commissionPerLot, setCommissionPerLot] = useState('7');
  const [commissionBasis, setCommissionBasis] = useState<CommissionBasis>('roundTrip');
  const [copiedLot, setCopiedLot] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  // Hydrate scenario parameters from URL query string (client-only, SSR-safe)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const pairParam = params.get('pair');
    const ccyParam = params.get('ccy');
    const balParam = params.get('balance');
    const riskParam = params.get('risk');
    const riskTypeParam = params.get('riskType');
    const slParam = params.get('sl');
    const commParam = params.get('comm');
    const commBasisParam = params.get('commBasis');

    const resolvedCcy: AccountCurrency = ccyParam && isAccountCurrency(ccyParam) ? ccyParam : 'USD';
    const resolvedPair = pairParam && SUPPORTED_PAIRS.includes(pairParam) ? pairParam : 'EUR/USD';

    if (pairParam && SUPPORTED_PAIRS.includes(pairParam)) {
      setCurrencyPair(pairParam);
      const req = getConversionRequirements(resolvedPair, resolvedCcy);
      if (req.defaultMarketPrice !== null) setMarketPrice(String(req.defaultMarketPrice));
      if (req.defaultConversionRate !== null) setConversionPrice(String(req.defaultConversionRate));
    }
    if (ccyParam && isAccountCurrency(ccyParam)) {
      setAccountCurrency(ccyParam);
      const req = getConversionRequirements(resolvedPair, ccyParam);
      setAccountFxRate(String(req.defaultAccountFxRate));
    }
    if (balParam && Number.isFinite(Number(balParam)) && Number(balParam) > 0) setAccountBalance(balParam);
    if (riskParam && Number.isFinite(Number(riskParam)) && Number(riskParam) > 0) setRiskValue(riskParam);
    if (riskTypeParam === 'percentage' || riskTypeParam === 'monetary') setRiskType(riskTypeParam);
    if (slParam && Number.isFinite(Number(slParam)) && Number(slParam) > 0) setStopLossPips(slParam);
    if (commParam !== null && Number.isFinite(Number(commParam)) && Number(commParam) >= 0) {
      setIncludeCommission(true);
      setCommissionPerLot(commParam);
    }
    if (commBasisParam === 'perSide' || commBasisParam === 'roundTrip') setCommissionBasis(commBasisParam);
  }, []);

  const conversionReq = useMemo(
    () => getConversionRequirements(currencyPair, accountCurrency),
    [currencyPair, accountCurrency],
  );

  const handlePairChange = (nextPair: string) => {
    setCurrencyPair(nextPair);
    const req = getConversionRequirements(nextPair, accountCurrency);
    if (req.needsMarketPrice && req.defaultMarketPrice !== null) {
      setMarketPrice(String(req.defaultMarketPrice));
    }
    if (req.needsConversionRate && req.defaultConversionRate !== null) {
      setConversionPrice(String(req.defaultConversionRate));
    }
  };

  const handleAccountCurrencyChange = (nextCurrency: AccountCurrency) => {
    setAccountCurrency(nextCurrency);
    const req = getConversionRequirements(currencyPair, nextCurrency);
    setAccountFxRate(String(req.defaultAccountFxRate));
  };

  const isGold = currencyPair === 'XAU/USD';
  const currencySymbol = CURRENCY_META[accountCurrency].symbol;

  const showSameRateForAccountAndCross =
    conversionReq.needsConversionRate &&
    conversionReq.needsAccountFxRate &&
    conversionReq.conversionPairLabel === conversionReq.accountFxPairLabel;

  const computation = useMemo(() => {
    const balance = parseFloat(accountBalance);
    const riskInput = parseFloat(riskValue);
    const sl = parseFloat(stopLossPips);

    if (riskType === 'percentage' && (!Number.isFinite(balance) || balance <= 0)) {
      return { result: null, error: t.errBalance };
    }
    if (!Number.isFinite(riskInput) || riskInput <= 0 || !Number.isFinite(sl) || sl <= 0) {
      return { result: null, error: t.errRiskSl };
    }

    let parsedMarketPrice: number | undefined;
    if (conversionReq.needsMarketPrice) {
      const mp = parseFloat(marketPrice);
      if (!Number.isFinite(mp) || mp <= 0) {
        return { result: null, error: t.errMarketPrice(currencyPair) };
      }
      parsedMarketPrice = mp;
    }

    let parsedConversionRate: number | undefined;
    if (conversionReq.needsConversionRate) {
      const cr = parseFloat(conversionPrice);
      if (!Number.isFinite(cr) || cr <= 0) {
        return { result: null, error: t.errConversion(conversionReq.conversionPairLabel ?? currencyPair) };
      }
      parsedConversionRate = cr;
    }

    let parsedAccountFxRate: number | undefined;
    if (conversionReq.needsAccountFxRate) {
      const fx = parseFloat(showSameRateForAccountAndCross ? conversionPrice : accountFxRate);
      if (!Number.isFinite(fx) || fx <= 0) {
        return { result: null, error: t.errConversion(conversionReq.accountFxPairLabel ?? accountCurrency) };
      }
      parsedAccountFxRate = fx;
    }

    const parsedComm = parseFloat(commissionPerLot);
    if (includeCommission && (!Number.isFinite(parsedComm) || parsedComm < 0)) {
      return { result: null, error: t.errCommission };
    }

    const riskAmount = riskType === 'percentage' ? balance * (riskInput / 100) : riskInput;

    try {
      const pipInfo = calculatePipValuePerStandardLot({
        pair: currencyPair,
        accountCurrency,
        marketPrice: parsedMarketPrice,
        conversionRate: parsedConversionRate,
        accountFxRate: parsedAccountFxRate,
      });

      const sizing = calculatePositionSizeWithCommission({
        riskAmount,
        stopLoss: sl,
        pipValue: pipInfo.pipValue,
        includeCommission,
        commissionPerLot: includeCommission ? parsedComm : 0,
        commissionBasis,
      });

      return {
        error: null,
        result: {
          ...sizing,
          pipValue: pipInfo.pipValue,
          pipValueUsd: pipInfo.pipValueUsd,
          miniLots: sizing.standardLots * 10,
          microLots: sizing.standardLots * 100,
          riskAmount,
          stopLoss: sl,
          accountCurrency,
          includeCommission,
        },
      };
    } catch (err) {
      return {
        result: null,
        error: err instanceof Error ? err.message : t.errRiskSl,
      };
    }
  }, [
    accountBalance,
    accountCurrency,
    accountFxRate,
    commissionBasis,
    commissionPerLot,
    conversionPrice,
    conversionReq,
    currencyPair,
    includeCommission,
    marketPrice,
    riskType,
    riskValue,
    showSameRateForAccountAndCross,
    stopLossPips,
    t,
  ]);

  const { result, error } = computation;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (typeof window !== 'undefined' && ticketRef.current) {
      ticketRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      ticketRef.current.focus({ preventScroll: true });
    }
  };

  const handleCopyLot = async () => {
    if (!result || typeof navigator === 'undefined' || !navigator.clipboard) return;
    try {
      await navigator.clipboard.writeText(result.standardLots.toFixed(2));
      setCopiedLot(true);
      window.setTimeout(() => setCopiedLot(false), 1800);
    } catch {
      // Clipboard unavailable
    }
  };

  const handleCopyLink = async () => {
    if (typeof window === 'undefined' || typeof navigator === 'undefined' || !navigator.clipboard) return;
    const url = new URL(window.location.href);
    url.searchParams.set('pair', currencyPair);
    url.searchParams.set('ccy', accountCurrency);
    url.searchParams.set('balance', accountBalance);
    url.searchParams.set('riskType', riskType);
    url.searchParams.set('risk', riskValue);
    url.searchParams.set('sl', stopLossPips);
    if (includeCommission) {
      url.searchParams.set('comm', commissionPerLot);
      url.searchParams.set('commBasis', commissionBasis);
    } else {
      url.searchParams.delete('comm');
      url.searchParams.delete('commBasis');
    }
    try {
      await navigator.clipboard.writeText(url.toString());
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 1800);
    } catch {
      // Clipboard unavailable
    }
  };

  const formInputStyle =
    'w-full px-3.5 py-2.5 rounded-xl border border-forest-900/15 bg-white text-sm font-medium text-forest-950 placeholder:text-forest-900/35 focus:border-forest-700 focus:outline-none focus:ring-4 focus:ring-forest-700/10 transition-all shadow-sm tabular-nums';
  const formLabelStyle = 'block text-xs font-bold uppercase tracking-wider text-forest-900/80 mb-1.5';

  const balanceLabelText = isAr
    ? t.balanceLabel(currencySymbol)
    : accountCurrency === 'USD'
      ? 'Account Balance ($)'
      : t.balanceLabel(currencySymbol);

  return (
    <div
      dir={isAr ? 'rtl' : 'ltr'}
      className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:items-start"
    >
      {/* Controls Column */}
      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-2xl border border-forest-900/10 bg-[#FBFBFA] p-5 sm:p-6 shadow-card-rest"
      >
        {/* Quick Pair Chips */}
        <div className="flex flex-wrap items-center gap-2">
          {PAIR_PRESETS.map((pair) => (
            <button
              key={pair}
              type="button"
              onClick={() => handlePairChange(pair)}
              className={`rounded-full border px-3 py-1.5 text-xs font-bold transition-all ${
                currencyPair === pair
                  ? 'border-forest-800 bg-forest-800 text-white shadow-sm'
                  : 'border-forest-900/15 bg-white text-forest-900/80 hover:border-forest-700 hover:bg-forest-50'
              }`}
            >
              <span dir="ltr" className="tabular-nums">
                {pair}
              </span>
            </button>
          ))}
        </div>

        {/* Row 1: Account Currency & Balance */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="accountCurrencyPos" className={formLabelStyle}>
              {t.accountCurrency}
            </label>
            <select
              id="accountCurrencyPos"
              value={accountCurrency}
              onChange={(e) => handleAccountCurrencyChange(e.target.value as AccountCurrency)}
              className={formInputStyle}
            >
              {ACCOUNT_CURRENCIES.map((code) => (
                <option key={code} value={code}>
                  {code} — {isAr ? CURRENCY_META[code].nameAr : CURRENCY_META[code].nameEn}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="accountBalance" className={formLabelStyle}>
              {balanceLabelText}
            </label>
            <div className="relative">
              <input
                type="number"
                id="accountBalance"
                dir="ltr"
                value={accountBalance}
                onChange={(e) => setAccountBalance(e.target.value)}
                className={`${formInputStyle} pr-14`}
                placeholder="10000"
                min="0"
                step="100"
              />
              <span
                dir="ltr"
                className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-forest-900/45 tabular-nums"
              >
                {accountCurrency}
              </span>
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {BALANCE_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setAccountBalance(String(preset))}
                  className={`rounded-lg border px-2 py-1 text-[11px] font-bold transition-colors ${
                    Number(accountBalance) === preset
                      ? 'border-emerald-600 bg-emerald-50 text-forest-900'
                      : 'border-forest-900/10 bg-white text-forest-900/70 hover:bg-forest-50'
                  }`}
                >
                  <span dir="ltr" className="tabular-nums">
                    {currencySymbol.length === 1 ? `${currencySymbol}${preset / 1000}K` : `${preset / 1000}K`}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Row 2: Risk Type Toggle & Value */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <span className={formLabelStyle}>{t.riskType}</span>
            <div className="flex rounded-xl border border-forest-900/10 bg-forest-50 p-1">
              <button
                type="button"
                onClick={() => setRiskType('percentage')}
                className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold transition-all ${
                  riskType === 'percentage'
                    ? 'bg-forest-800 text-white shadow-sm'
                    : 'text-forest-900/70 hover:text-forest-950'
                }`}
              >
                <Percent className="h-3.5 w-3.5" />
                <span>{t.percentage}</span>
              </button>
              <button
                type="button"
                onClick={() => setRiskType('monetary')}
                className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold transition-all ${
                  riskType === 'monetary'
                    ? 'bg-forest-800 text-white shadow-sm'
                    : 'text-forest-900/70 hover:text-forest-950'
                }`}
              >
                <DollarSign className="h-3.5 w-3.5" />
                <span>
                  {t.monetary} (<span dir="ltr">{currencySymbol}</span>)
                </span>
              </button>
            </div>
          </div>

          <div>
            <label htmlFor="riskValue" className={formLabelStyle}>
              {riskType === 'percentage' ? t.riskPercentLabel : t.riskAmountLabel(currencySymbol)}
            </label>
            <div className="relative">
              <input
                type="number"
                id="riskValue"
                dir="ltr"
                value={riskValue}
                onChange={(e) => setRiskValue(e.target.value)}
                className={`${formInputStyle} pr-14`}
                placeholder={riskType === 'percentage' ? '1' : '100'}
                min="0"
                step={riskType === 'percentage' ? '0.1' : '1'}
              />
              <span
                dir="ltr"
                className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-forest-900/45 tabular-nums"
              >
                {riskType === 'percentage' ? '%' : accountCurrency}
              </span>
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {RISK_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => {
                    setRiskType('percentage');
                    setRiskValue(String(preset));
                  }}
                  className={`rounded-lg border px-2.5 py-1 text-[11px] font-bold transition-colors ${
                    riskType === 'percentage' && Number(riskValue) === preset
                      ? 'border-emerald-600 bg-emerald-50 text-forest-900'
                      : 'border-forest-900/10 bg-white text-forest-900/70 hover:bg-forest-50'
                  }`}
                >
                  <span dir="ltr" className="tabular-nums">
                    {preset}%
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Row 3: Stop Loss & Pair */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="stopLoss" className={formLabelStyle}>
              {t.stopLossLabel(isGold)}
            </label>
            <input
              type="number"
              id="stopLoss"
              dir="ltr"
              value={stopLossPips}
              onChange={(e) => setStopLossPips(e.target.value)}
              className={formInputStyle}
              placeholder="20"
              min="0"
              step="0.1"
            />
          </div>

          <div>
            <label htmlFor="posCurrencyPair" className={formLabelStyle}>
              {t.pairLabel}
            </label>
            <select
              id="posCurrencyPair"
              value={currencyPair}
              onChange={(e) => handlePairChange(e.target.value)}
              className={formInputStyle}
            >
              {SUPPORTED_PAIRS.map((pair) => (
                <option key={pair} value={pair}>
                  {pair} {pair === 'XAU/USD' ? t.goldSpot : ''}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Dynamic Offline Reference FX Rates */}
        {(conversionReq.needsMarketPrice ||
          conversionReq.needsConversionRate ||
          (conversionReq.needsAccountFxRate && !showSameRateForAccountAndCross)) && (
          <div className="space-y-3 rounded-xl border border-forest-900/10 bg-forest-50/50 p-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {conversionReq.needsMarketPrice && (
                <div>
                  <label htmlFor="marketPrice" className={formLabelStyle}>
                    {t.marketPriceLabel(currencyPair)}
                  </label>
                  <input
                    type="number"
                    id="marketPrice"
                    dir="ltr"
                    value={marketPrice}
                    onChange={(e) => setMarketPrice(e.target.value)}
                    className={formInputStyle}
                    step="0.0001"
                    min="0"
                  />
                </div>
              )}

              {conversionReq.needsConversionRate && conversionReq.conversionPairLabel && (
                <div>
                  <label htmlFor="conversionPrice" className={formLabelStyle}>
                    {t.conversionLabel(conversionReq.conversionPairLabel)}
                  </label>
                  <input
                    type="number"
                    id="conversionPrice"
                    dir="ltr"
                    value={conversionPrice}
                    onChange={(e) => {
                      setConversionPrice(e.target.value);
                      if (showSameRateForAccountAndCross) setAccountFxRate(e.target.value);
                    }}
                    className={formInputStyle}
                    step="0.0001"
                    min="0"
                  />
                </div>
              )}

              {conversionReq.needsAccountFxRate &&
                conversionReq.accountFxPairLabel &&
                !showSameRateForAccountAndCross && (
                  <div>
                    <label htmlFor="accountFxRatePos" className={formLabelStyle}>
                      {t.accountFxLabel(conversionReq.accountFxPairLabel, accountCurrency)}
                    </label>
                    <input
                      type="number"
                      id="accountFxRatePos"
                      dir="ltr"
                      value={accountFxRate}
                      onChange={(e) => setAccountFxRate(e.target.value)}
                      className={formInputStyle}
                      step="0.0001"
                      min="0"
                    />
                  </div>
                )}
            </div>
            <p className="text-[11px] text-forest-900/60">{t.offlineFxNote}</p>
          </div>
        )}

        {/* Commission Toggle */}
        <div className="rounded-xl border border-forest-900/10 bg-white p-4">
          <label
            htmlFor="includeCommission"
            className="flex cursor-pointer items-center justify-between gap-4"
          >
            <span>
              <span className="block text-sm font-bold text-forest-950">
                {t.includeCommission}
              </span>
              <span className="mt-0.5 block text-xs leading-relaxed text-forest-900/60">
                {t.includeCommissionDesc}
              </span>
            </span>
            <span className="relative inline-flex shrink-0">
              <input
                id="includeCommission"
                type="checkbox"
                role="switch"
                aria-checked={includeCommission}
                aria-controls={includeCommission ? 'commissionFields' : undefined}
                checked={includeCommission}
                onChange={(e) => setIncludeCommission(e.target.checked)}
                className="peer sr-only"
              />
              <span
                aria-hidden="true"
                className="h-6 w-11 rounded-full bg-forest-900/20 transition-colors peer-checked:bg-forest-800 peer-focus-visible:ring-4 peer-focus-visible:ring-forest-700/20"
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

          {includeCommission && (
            <div id="commissionFields" className="mt-4 border-t border-forest-900/10 pt-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="commissionPerLot" className={formLabelStyle}>
                    {t.commissionPerLot}
                  </label>
                  <div className="relative">
                    <input
                      id="commissionPerLot"
                      type="number"
                      dir="ltr"
                      value={commissionPerLot}
                      onChange={(e) => setCommissionPerLot(e.target.value)}
                      className={`${formInputStyle} pr-14`}
                      placeholder="7.00"
                      min="0"
                      step="0.01"
                      aria-describedby="commissionHelp"
                    />
                    <span
                      dir="ltr"
                      className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-forest-900/45"
                    >
                      {accountCurrency}
                    </span>
                  </div>
                </div>
                <div>
                  <label htmlFor="commissionBasis" className={formLabelStyle}>
                    {t.commissionQuoted}
                  </label>
                  <select
                    id="commissionBasis"
                    value={commissionBasis}
                    onChange={(e) => setCommissionBasis(e.target.value as CommissionBasis)}
                    className={formInputStyle}
                  >
                    <option value="roundTrip">{t.roundTrip}</option>
                    <option value="perSide">{t.perSide}</option>
                  </select>
                </div>
              </div>
              <p id="commissionHelp" className="mt-2.5 text-xs leading-relaxed text-forest-900/60">
                {isAr ? (
                  <>
                    أدخل عمولة الوسيط لـ{' '}
                    <span dir="ltr" className="inline-block font-semibold tabular-nums">1.00</span>{' '}
                    لوت قياسي بعملة{' '}
                    <span dir="ltr" className="inline-block font-semibold">{accountCurrency}</span>. مثال:{' '}
                    <span dir="ltr" className="inline-block font-semibold tabular-nums">3.50</span>{' '}
                    لكل اتجاه تعادل{' '}
                    <span dir="ltr" className="inline-block font-semibold tabular-nums">7.00</span>{' '}
                    ذهاب وإياب.
                  </>
                ) : (
                  t.commissionHelp(accountCurrency)
                )}
              </p>
            </div>
          )}
        </div>

        {/* Gold Guidance Note */}
        {isGold && (
          <div className="flex items-start gap-2 rounded-xl border border-amber-500/25 bg-amber-50/70 px-3.5 py-2.5 text-xs leading-relaxed text-amber-950">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            {isAr ? (
              <span>
                الذهب (<span dir="ltr" className="inline-block font-semibold">XAU/USD</span>): أدخل وقف الخسارة بالنقاط السعرية (
                <span dir="ltr" className="inline-block font-semibold tabular-nums">$0.01</span> = نقطة واحدة ={' '}
                <span dir="ltr" className="inline-block font-semibold tabular-nums">$1.00</span> للوت القياسي{' '}
                <span dir="ltr" className="inline-block font-semibold tabular-nums">100</span> أونصة).
              </span>
            ) : (
              <span>{t.goldNote}</span>
            )}
          </div>
        )}

        {/* Inline Validation Hint */}
        {error && (
          <div
            role="alert"
            className="rounded-xl border border-rose-500/25 bg-rose-50 px-4 py-2.5 text-xs font-semibold text-rose-800"
          >
            {error}
          </div>
        )}

        {/* Primary Action (focuses/scrolls live ticket without clearing result) */}
        <button
          type="submit"
          className="pressable inline-flex w-full items-center justify-center gap-2 rounded-xl bg-forest-800 px-6 py-3.5 text-sm font-bold text-white shadow-card-rest transition-all duration-200 hover:bg-forest-700 hover:shadow-card-hover active:scale-[0.98]"
        >
          <span>{t.submit}</span>
          <ArrowRight className={`h-4 w-4 text-emerald-300 ${isAr ? 'rotate-180' : ''}`} />
        </button>
      </form>

      {/* Sticky Live Execution Ticket */}
      <div
        ref={ticketRef}
        tabIndex={-1}
        className="rounded-2xl border border-forest-800 bg-forest-950 p-5 sm:p-6 text-white shadow-card-hover outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 lg:sticky lg:top-24"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-4">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-emerald-400" />
            <span className="text-xs font-bold uppercase tracking-wider text-forest-100">
              {t.ticketTitle}
            </span>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold text-emerald-300 ring-1 ring-emerald-400/25">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            {t.liveBadge} · <span dir="ltr">{currencyPair}</span>
          </span>
        </div>

        {result ? (
          <div className="mt-5 space-y-5">
            {/* Hero Lot Readout */}
            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-300">
                    {t.primaryStandard}
                  </span>
                  <div
                    dir="ltr"
                    className="mt-1.5 font-display text-4xl font-extrabold tracking-tight text-white tabular-nums sm:text-5xl"
                  >
                    {result.standardLots.toFixed(2)}{' '}
                    <span className="text-base font-semibold text-forest-200">Lots</span>
                  </div>
                  <p className="mt-1 text-xs text-forest-200">
                    {isGold ? t.goldStandardUnits : t.standardUnits}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleCopyLot}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-emerald-400/30 bg-emerald-500/15 px-3 py-2 text-xs font-bold text-emerald-200 transition-colors hover:bg-emerald-500/25"
                >
                  {copiedLot ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  <span>{copiedLot ? t.copied : t.copyLot}</span>
                </button>
              </div>

              {/* Risk Budget & Pip Value Row */}
              <div className="mt-4 grid grid-cols-2 gap-3 border-t border-white/10 pt-4 text-xs">
                <div>
                  <span className="block text-forest-300">
                    {result.includeCommission ? t.riskBudget : t.capitalAtRisk}
                  </span>
                  <span dir="ltr" className="mt-0.5 inline-block font-bold text-white tabular-nums">
                    {formatCurrency(result.riskAmount, result.accountCurrency)}
                  </span>
                </div>
                <div>
                  <span className="block text-forest-300">{t.pipValueLabel(isGold)}</span>
                  <span dir="ltr" className="mt-0.5 inline-block font-bold text-emerald-300 tabular-nums">
                    {formatCurrency(result.pipValue, result.accountCurrency)}
                  </span>
                </div>
              </div>
            </div>

            {/* Mini / Micro Breakdown */}
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-forest-300">
                  {t.miniSize}
                </span>
                <div dir="ltr" className="mt-1 font-display text-2xl font-extrabold text-white tabular-nums">
                  {result.miniLots.toFixed(2)}
                </div>
                <p className="mt-0.5 text-[11px] text-forest-300">
                  {isGold ? `10 ${t.ozShort}` : t.miniUnits}
                </p>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-forest-300">
                  {t.microSize}
                </span>
                <div dir="ltr" className="mt-1 font-display text-2xl font-extrabold text-white tabular-nums">
                  {result.microLots.toFixed(2)}
                </div>
                <p className="mt-0.5 text-[11px] text-forest-300">
                  {isGold ? `1 ${t.ozShort}` : t.microUnits}
                </p>
              </div>
            </div>

            {/* Commission Breakdown */}
            {result.includeCommission && (
              <div className="rounded-xl border border-emerald-400/20 bg-emerald-950/50 p-4">
                <h4 className="mb-2.5 text-[11px] font-bold uppercase tracking-wider text-emerald-300">
                  {t.commBreakdownTitle}
                </h4>
                <dl className="space-y-2 text-xs text-forest-100">
                  <div className="flex items-center justify-between gap-3">
                    <dt>{t.stopLossLoss}</dt>
                    <dd dir="ltr" className="font-semibold tabular-nums">
                      {formatCurrency(result.stopLossAmount, result.accountCurrency)}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <dt>{t.estCommission}</dt>
                    <dd dir="ltr" className="font-semibold tabular-nums">
                      {formatCurrency(result.estimatedCommission, result.accountCurrency)}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-3 border-t border-white/10 pt-2 font-bold text-white">
                    <dt>{t.totalLossAtStop}</dt>
                    <dd dir="ltr" className="tabular-nums text-emerald-300">
                      {formatCurrency(result.totalLossAtStop, result.accountCurrency)}
                    </dd>
                  </div>
                </dl>
                <p className="mt-2.5 text-[11px] leading-relaxed text-forest-200/80">
                  {result.standardLots === 0 ? t.minLotWarning : t.roundedNote}
                </p>
              </div>
            )}

            {/* Risk-to-Reward Ladder */}
            <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
              <div className="mb-3 flex items-center justify-between">
                <h4 className="text-[11px] font-bold uppercase tracking-wider text-forest-200">
                  {t.rrTitle}
                </h4>
                <span className="text-[11px] text-forest-300">{t.rrMove(isGold)}</span>
              </div>
              <div className="space-y-2">
                {[1, 2, 3].map((ratio) => {
                  const targetMove = result.stopLoss * ratio;
                  const reward = result.riskAmount * ratio;
                  return (
                    <div
                      key={ratio}
                      className="flex items-center justify-between rounded-lg bg-white/[0.04] px-3 py-2 text-xs"
                    >
                      <div className="flex items-center gap-2.5">
                        <span
                          dir="ltr"
                          className="rounded bg-emerald-500/20 px-2 py-0.5 font-extrabold text-emerald-300 tabular-nums"
                        >
                          1:{ratio}
                        </span>
                        <span dir="ltr" className="text-forest-200 tabular-nums">
                          +{targetMove.toFixed(1)}
                        </span>
                      </div>
                      <span dir="ltr" className="font-bold text-emerald-300 tabular-nums">
                        +{formatCurrency(reward, result.accountCurrency)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Scenario Share Button */}
            <button
              type="button"
              onClick={handleCopyLink}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.05] px-4 py-2.5 text-xs font-bold text-forest-100 transition-colors hover:bg-white/10"
            >
              {copiedLink ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Link2 className="h-3.5 w-3.5 text-emerald-400" />}
              <span>{copiedLink ? t.linkCopied : t.copyLink}</span>
            </button>

            <p className="flex items-start gap-2 text-[11px] leading-relaxed text-forest-300">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
              <span>{result.includeCommission ? t.footerNoteComm : t.footerNoteBase}</span>
            </p>
          </div>
        ) : (
          <div className="mt-6 rounded-xl border border-white/10 bg-white/[0.03] p-6 text-center text-sm text-forest-200">
            {t.awaitingInputs}
          </div>
        )}
      </div>
    </div>
  );
};

export default PositionSizeCalculator;
