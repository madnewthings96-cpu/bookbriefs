import React, { useMemo, useRef, useState } from 'react';
import { ArrowRight, Check, Copy, Info, Sparkles } from 'lucide-react';
import {
  ACCOUNT_CURRENCIES,
  CURRENCY_META,
  DEFAULT_FX_RATES,
  SUPPORTED_PAIRS,
  calculatePipValuePerStandardLot,
  formatCurrency,
  getConversionRequirements,
  type AccountCurrency,
  type CalculatorLanguage,
} from '../utils/calculatorMath';

interface PipValueCalculatorProps {
  language?: CalculatorLanguage;
}

const COPY = {
  en: {
    pairLabel: 'Instrument / Pair',
    goldSpot: '(Gold Spot)',
    movementLabel: (isGold: boolean) =>
      isGold ? 'Price Movement (Points)' : 'Price Movement (Pips)',
    lotsLabel: 'Position Size (Lots)',
    accountCurrency: 'Account Currency',
    marketPriceLabel: (pair: string) => `Current Market Price (${pair})`,
    conversionLabel: (pair: string) => `Conversion Rate (${pair})`,
    accountFxLabel: (pair: string, ccy: string) => `FX Rate (${pair}) for ${ccy} Account`,
    offlineFxNote: 'Offline reference rate — editable to match your broker quote.',
    goldNote:
      'For Gold (XAU/USD), 1 standard lot = 100 oz. A $1.00 move equals 100 points ($100 per standard lot, $1.00 per point).',
    submit: 'Calculate Pip Value',
    ticketTitle: 'Movement Valuation',
    liveBadge: 'Instant',
    totalValue: (pips: string, isGold: boolean) =>
      `Total Value (${pips} ${isGold ? 'Points' : 'Pips'})`,
    totalSubtitle: (lots: string, pair: string) => `For ${lots} lots on ${pair}`,
    perPip: (isGold: boolean) => (isGold ? 'Value Per Point' : 'Value Per Single Pip'),
    copyValue: 'Copy',
    copied: 'Copied!',
    ladderTitle: 'Instant Lot Breakdown',
    colLots: 'Lot Size',
    colPerPip: (isGold: boolean) => (isGold ? 'Per Point' : 'Per Pip'),
    colTotal: (pips: string, isGold: boolean) => `${pips} ${isGold ? 'Pts' : 'Pips'}`,
    standardTag: 'Standard',
    miniTag: 'Mini',
    microTag: 'Micro',
    formulaNote: (usdVal: string, ccy: string, rate: string | null) =>
      rate
        ? `Base USD value: ${usdVal} per standard lot · Converted to ${ccy} using ${rate}.`
        : `Base USD value: ${usdVal} per standard lot.`,
    errLots: 'Enter a valid positive position size in lots.',
    errPips: 'Enter a valid positive number of pips or points.',
    errPrice: (pair: string) => `Enter a valid positive rate for ${pair}.`,
    awaitingInputs: 'Enter valid pair, lot size, and movement to calculate value.',
  },
  ar: {
    pairLabel: 'الأداة المالية / زوج العملات',
    goldSpot: '(الذهب الفوري)',
    movementLabel: (isGold: boolean) =>
      isGold ? 'حركة السعر (نقطة سعرية Points)' : 'حركة السعر (نقطة Pips)',
    lotsLabel: 'حجم الصفقة (لوت)',
    accountCurrency: 'عملة الحساب',
    marketPriceLabel: (pair: string) => `السعر الحالي (${pair})`,
    conversionLabel: (pair: string) => `سعر التحويل (${pair})`,
    accountFxLabel: (pair: string, ccy: string) => `سعر الصرف (${pair}) لحساب ${ccy}`,
    offlineFxNote: 'سعر مرجعي محلي — يمكنك تعديله ليطابق سعر الوسيط.',
    goldNote:
      'في الذهب (XAU/USD)، 1 لوت قياسي = 100 أونصة. تحرك 1.00$ يساوي 100 نقطة سعرية (100$ للوت القياسي، و1.00$ لكل نقطة).',
    submit: 'احسب قيمة النقطة',
    ticketTitle: 'تقييم حركة السعر',
    liveBadge: 'فوري',
    totalValue: (pips: string, isGold: boolean) =>
      `إجمالي قيمة الحركة (${pips} ${isGold ? 'نقطة سعرية' : 'نقطة'})`,
    totalSubtitle: (lots: string, pair: string) => `لصفقة ${lots} لوت على ${pair}`,
    perPip: (isGold: boolean) => (isGold ? 'قيمة النقطة السعرية الواحدة' : 'قيمة النقطة الواحدة'),
    copyValue: 'نسخ',
    copied: 'تم النسخ!',
    ladderTitle: 'تفصيل فوري حسب حجم اللوت',
    colLots: 'حجم اللوت',
    colPerPip: (isGold: boolean) => (isGold ? 'لكل نقطة سعرية' : 'لكل نقطة'),
    colTotal: (pips: string, isGold: boolean) => `${pips} ${isGold ? 'ن.س' : 'نقطة'}`,
    standardTag: 'قياسي',
    miniTag: 'ميني',
    microTag: 'مايكرو',
    formulaNote: (usdVal: string, ccy: string, rate: string | null) =>
      rate
        ? `القيمة الأساسية بالدولار: ${usdVal} للوت القياسي · محوّلة إلى ${ccy} بسعر ${rate}.`
        : `القيمة الأساسية بالدولار: ${usdVal} للوت القياسي.`,
    errLots: 'يرجى إدخال حجم صفقة موجب صحيح باللوت.',
    errPips: 'يرجى إدخال عدد نقاط موجب صحيح.',
    errPrice: (pair: string) => `يرجى إدخال سعر تحويل موجب صحيح لـ ${pair}.`,
    awaitingInputs: 'أدخل قيماً صحيحة لعرض قيمة النقطة فوراً.',
  },
} as const;

const PAIR_PRESETS = ['EUR/USD', 'XAU/USD', 'GBP/JPY', 'USD/JPY'];
const LOT_PRESETS = ['0.01', '0.10', '1.00'];

const PipValueCalculator: React.FC<PipValueCalculatorProps> = ({ language = 'en' }) => {
  const isAr = language === 'ar';
  const t = COPY[language];
  const ticketRef = useRef<HTMLDivElement>(null);

  const [currencyPair, setCurrencyPair] = useState('EUR/USD');
  const [pips, setPips] = useState('10');
  const [positionSize, setPositionSize] = useState('1.00');
  const [accountCurrency, setAccountCurrency] = useState<AccountCurrency>('USD');
  const [marketPrice, setMarketPrice] = useState(String(DEFAULT_FX_RATES['USD/JPY']));
  const [conversionRate, setConversionRate] = useState(String(DEFAULT_FX_RATES['USD/JPY']));
  const [accountFxRate, setAccountFxRate] = useState('1');
  const [copied, setCopied] = useState(false);

  const isGold = currencyPair === 'XAU/USD';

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
      setConversionRate(String(req.defaultConversionRate));
    }
  };

  const handleCurrencyChange = (nextCurrency: AccountCurrency) => {
    setAccountCurrency(nextCurrency);
    const req = getConversionRequirements(currencyPair, nextCurrency);
    setAccountFxRate(String(req.defaultAccountFxRate));
  };

  const showSameRateForAccountAndCross =
    conversionReq.needsConversionRate &&
    conversionReq.needsAccountFxRate &&
    conversionReq.conversionPairLabel === conversionReq.accountFxPairLabel;

  const computation = useMemo(() => {
    const size = parseFloat(positionSize);
    const pipsCount = parseFloat(pips);

    if (!Number.isFinite(size) || size <= 0) {
      return { result: null, error: t.errLots };
    }
    if (!Number.isFinite(pipsCount) || pipsCount <= 0) {
      return { result: null, error: t.errPips };
    }

    let parsedMarketPrice: number | undefined;
    if (conversionReq.needsMarketPrice) {
      const mp = parseFloat(marketPrice);
      if (!Number.isFinite(mp) || mp <= 0) {
        return { result: null, error: t.errPrice(currencyPair) };
      }
      parsedMarketPrice = mp;
    }

    let parsedConversionRate: number | undefined;
    if (conversionReq.needsConversionRate) {
      const cr = parseFloat(conversionRate);
      if (!Number.isFinite(cr) || cr <= 0) {
        return { result: null, error: t.errPrice(conversionReq.conversionPairLabel ?? currencyPair) };
      }
      parsedConversionRate = cr;
    }

    let parsedAccountFxRate: number | undefined;
    if (conversionReq.needsAccountFxRate) {
      const fx = parseFloat(showSameRateForAccountAndCross ? conversionRate : accountFxRate);
      if (!Number.isFinite(fx) || fx <= 0) {
        return { result: null, error: t.errPrice(conversionReq.accountFxPairLabel ?? accountCurrency) };
      }
      parsedAccountFxRate = fx;
    }

    try {
      const standardInfo = calculatePipValuePerStandardLot({
        pair: currencyPair,
        accountCurrency,
        marketPrice: parsedMarketPrice,
        conversionRate: parsedConversionRate,
        accountFxRate: parsedAccountFxRate,
      });

      const perPipValue = standardInfo.pipValue * size;
      const totalValue = perPipValue * pipsCount;

      return {
        error: null,
        result: {
          standardPipValue: standardInfo.pipValue,
          standardPipValueUsd: standardInfo.pipValueUsd,
          perPipValue,
          totalValue,
          pipsCount,
          size,
          accountFxRateUsed: standardInfo.accountFxRateUsed,
          accountFxPairLabel: conversionReq.accountFxPairLabel,
        },
      };
    } catch (err) {
      return { result: null, error: err instanceof Error ? err.message : t.errLots };
    }
  }, [
    accountCurrency,
    accountFxRate,
    conversionRate,
    conversionReq,
    currencyPair,
    marketPrice,
    pips,
    positionSize,
    showSameRateForAccountAndCross,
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

  const handleCopy = async () => {
    if (!result || typeof navigator === 'undefined' || !navigator.clipboard) return;
    try {
      await navigator.clipboard.writeText(formatCurrency(result.totalValue, accountCurrency));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard unavailable
    }
  };

  const formInputStyle =
    'w-full px-3.5 py-2.5 rounded-xl border border-forest-900/15 bg-white text-sm font-medium text-forest-950 placeholder:text-forest-900/35 focus:border-forest-700 focus:outline-none focus:ring-4 focus:ring-forest-700/10 transition-all shadow-sm tabular-nums';
  const formLabelStyle = 'block text-xs font-bold uppercase tracking-wider text-forest-900/80 mb-1.5';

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

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="currencyPair" className={formLabelStyle}>
              {t.pairLabel}
            </label>
            <select
              id="currencyPair"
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

          <div>
            <label htmlFor="pips" className={formLabelStyle}>
              {t.movementLabel(isGold)}
            </label>
            <input
              type="number"
              id="pips"
              dir="ltr"
              value={pips}
              onChange={(e) => setPips(e.target.value)}
              className={formInputStyle}
              placeholder="10"
              min="0"
              step="0.1"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="positionSize" className={formLabelStyle}>
              {t.lotsLabel}
            </label>
            <input
              type="number"
              id="positionSize"
              dir="ltr"
              value={positionSize}
              onChange={(e) => setPositionSize(e.target.value)}
              className={formInputStyle}
              placeholder="1.00"
              min="0"
              step="0.01"
            />
            <div className="mt-2 flex flex-wrap gap-1.5">
              {LOT_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setPositionSize(preset)}
                  className={`rounded-lg border px-2.5 py-1 text-[11px] font-bold transition-colors ${
                    parseFloat(positionSize) === parseFloat(preset)
                      ? 'border-emerald-600 bg-emerald-50 text-forest-900'
                      : 'border-forest-900/10 bg-white text-forest-900/70 hover:bg-forest-50'
                  }`}
                >
                  <span dir="ltr" className="tabular-nums">
                    {preset} Lot
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="accountCurrency" className={formLabelStyle}>
              {t.accountCurrency}
            </label>
            <select
              id="accountCurrency"
              value={accountCurrency}
              onChange={(e) => handleCurrencyChange(e.target.value as AccountCurrency)}
              className={formInputStyle}
            >
              {ACCOUNT_CURRENCIES.map((code) => (
                <option key={code} value={code}>
                  {code} — {isAr ? CURRENCY_META[code].nameAr : CURRENCY_META[code].nameEn}
                </option>
              ))}
            </select>
          </div>
        </div>

        {(conversionReq.needsMarketPrice ||
          conversionReq.needsConversionRate ||
          (conversionReq.needsAccountFxRate && !showSameRateForAccountAndCross)) && (
          <div className="space-y-3 rounded-xl border border-forest-900/10 bg-forest-50/50 p-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {conversionReq.needsMarketPrice && (
                <div>
                  <label htmlFor="pipMarketPrice" className={formLabelStyle}>
                    {t.marketPriceLabel(currencyPair)}
                  </label>
                  <input
                    type="number"
                    id="pipMarketPrice"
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
                  <label htmlFor="pipConversionRate" className={formLabelStyle}>
                    {t.conversionLabel(conversionReq.conversionPairLabel)}
                  </label>
                  <input
                    type="number"
                    id="pipConversionRate"
                    dir="ltr"
                    value={conversionRate}
                    onChange={(e) => {
                      setConversionRate(e.target.value);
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
                    <label htmlFor="pipAccountFxRate" className={formLabelStyle}>
                      {t.accountFxLabel(conversionReq.accountFxPairLabel, accountCurrency)}
                    </label>
                    <input
                      type="number"
                      id="pipAccountFxRate"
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

        {isGold && (
          <div className="flex items-start gap-2 rounded-xl border border-amber-500/25 bg-amber-50/70 px-3.5 py-2.5 text-xs leading-relaxed text-amber-950">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            {isAr ? (
              <span>
                في الذهب (<span dir="ltr" className="inline-block font-semibold">XAU/USD</span>)،{' '}
                <span dir="ltr" className="inline-block font-semibold tabular-nums">1</span> لوت قياسي ={' '}
                <span dir="ltr" className="inline-block font-semibold tabular-nums">100</span> أونصة. تحرك{' '}
                <span dir="ltr" className="inline-block font-semibold tabular-nums">$1.00</span> يساوي{' '}
                <span dir="ltr" className="inline-block font-semibold tabular-nums">100</span> نقطة سعرية (
                <span dir="ltr" className="inline-block font-semibold tabular-nums">$100</span> للوت القياسي، و
                <span dir="ltr" className="inline-block font-semibold tabular-nums">$1.00</span> لكل نقطة).
              </span>
            ) : (
              <span>{t.goldNote}</span>
            )}
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="rounded-xl border border-rose-500/25 bg-rose-50 px-4 py-2.5 text-xs font-semibold text-rose-800"
          >
            {error}
          </div>
        )}

        <button
          type="submit"
          className="pressable inline-flex w-full items-center justify-center gap-2 rounded-xl bg-forest-800 px-6 py-3.5 text-sm font-bold text-white shadow-card-rest transition-all duration-200 hover:bg-forest-700 hover:shadow-card-hover active:scale-[0.98]"
        >
          <span>{t.submit}</span>
          <ArrowRight className={`h-4 w-4 text-emerald-300 ${isAr ? 'rotate-180' : ''}`} />
        </button>
      </form>

      {/* Sticky Live Ticket */}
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
            {/* Total Movement Value Hero */}
            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-300">
                    {t.totalValue(pips, isGold)}
                  </span>
                  <div
                    dir="ltr"
                    className="mt-1.5 font-display text-3xl font-extrabold tracking-tight text-white tabular-nums sm:text-4xl"
                  >
                    {formatCurrency(result.totalValue, accountCurrency)}
                  </div>
                  <p className="mt-1 text-xs text-forest-200">
                    {isAr ? (
                      <>
                        لصفقة <span dir="ltr" className="inline-block font-semibold tabular-nums">{positionSize}</span> لوت على{' '}
                        <span dir="ltr" className="inline-block font-semibold">{currencyPair}</span>
                      </>
                    ) : (
                      t.totalSubtitle(positionSize, currencyPair)
                    )}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-emerald-400/30 bg-emerald-500/15 px-3 py-2 text-xs font-bold text-emerald-200 transition-colors hover:bg-emerald-500/25"
                >
                  {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  <span>{copied ? t.copied : t.copyValue}</span>
                </button>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3.5 text-xs">
                <span className="text-forest-300">{t.perPip(isGold)}</span>
                <span dir="ltr" className="font-bold text-emerald-300 tabular-nums">
                  {formatCurrency(result.perPipValue, accountCurrency)}
                </span>
              </div>
            </div>

            {/* Instant 0.01 / 0.10 / 1.00 Lots Mini Breakdown */}
            <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
              <h4 className="mb-3 text-[11px] font-bold uppercase tracking-wider text-forest-200">
                {t.ladderTitle}
              </h4>
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-white/10 text-forest-300">
                      <th className="pb-2 text-start font-semibold">{t.colLots}</th>
                      <th className="pb-2 text-end font-semibold">{t.colPerPip(isGold)}</th>
                      <th className="pb-2 text-end font-semibold">{t.colTotal(pips, isGold)}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.06]">
                    {[
                      { lots: 0.01, tag: t.microTag },
                      { lots: 0.1, tag: t.miniTag },
                      { lots: 1.0, tag: t.standardTag },
                    ].map(({ lots, tag }) => {
                      const unitVal = result.standardPipValue * lots;
                      const moveVal = unitVal * result.pipsCount;
                      const isActive = Math.abs(result.size - lots) < 1e-6;
                      return (
                        <tr
                          key={lots}
                          className={isActive ? 'font-bold text-emerald-300' : 'text-forest-100'}
                        >
                          <td className="py-2.5 text-start">
                            <span dir="ltr" className="font-bold tabular-nums">
                              {lots.toFixed(2)}
                            </span>{' '}
                            <span className="text-[11px] font-normal text-forest-300">({tag})</span>
                          </td>
                          <td className="py-2.5 text-end">
                            <span dir="ltr" className="tabular-nums">
                              {formatCurrency(unitVal, accountCurrency)}
                            </span>
                          </td>
                          <td className="py-2.5 text-end">
                            <span dir="ltr" className="tabular-nums">
                              {formatCurrency(moveVal, accountCurrency)}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Transparent Formula Note */}
            <p className="flex items-start gap-2 text-[11px] leading-relaxed text-forest-300">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
              {isAr ? (
                <span>
                  القيمة الأساسية بالدولار:{' '}
                  <span dir="ltr" className="inline-block font-semibold text-forest-100 tabular-nums">
                    {formatCurrency(result.standardPipValueUsd, 'USD')}
                  </span>{' '}
                  للوت القياسي
                  {result.accountFxPairLabel && (
                    <>
                      {' '}· محوّلة إلى <span dir="ltr" className="inline-block font-semibold">{accountCurrency}</span> بسعر{' '}
                      <span dir="ltr" className="inline-block font-semibold tabular-nums">
                        {result.accountFxPairLabel} @ {result.accountFxRateUsed}
                      </span>
                    </>
                  )}
                  .
                </span>
              ) : (
                <span>
                  {t.formulaNote(
                    formatCurrency(result.standardPipValueUsd, 'USD'),
                    accountCurrency,
                    result.accountFxPairLabel
                      ? `${result.accountFxPairLabel} @ ${result.accountFxRateUsed}`
                      : null,
                  )}
                </span>
              )}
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

export default PipValueCalculator;
