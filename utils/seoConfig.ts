export const SITE_URL = 'https://www.ta7leel.pro';
export const BRAND_NAME = 'Ta7leel | تحليل';
export const DEFAULT_OG_IMAGE = '/favicon/ta7leel.png';

export function canonicalRoutePath(path: string): string {
  if (!path || path === '/') return '/';

  const pathname = path.split(/[?#]/, 1)[0];
  const normalized = pathname.replace(/\/+$/, '') || '/';
  if (normalized === '/') return '/';
  if (normalized === '/book-summaries') return '/summaries/';
  return `${normalized}/`;
}

export interface CategoryHub {
  slug: string;
  category: string;
  englishTitle: string;
  englishDescription: string;
  englishKeywords: string;
  arabicTitle: string;
  arabicDescription: string;
  arabicKeywords: string;
}

export type CalculatorLanguage = 'en' | 'ar';
export type CalculatorTabId = 'positionSize' | 'pipValue' | 'fire' | 'compound';

export interface HreflangAlternate {
  language: CalculatorLanguage | 'x-default';
  href: string;
}

export interface CalculatorFaq {
  question: string;
  answer: string;
}

export interface CalculatorLink {
  label: string;
  path: string;
}

export interface CalculatorReferenceTable {
  title: string;
  subtitle?: string;
  headers: string[];
  rows: string[][];
}

export interface CalculatorRoute {
  path: string;
  language: CalculatorLanguage;
  tabId?: CalculatorTabId;
  title: string;
  h1: string;
  description: string;
  keywords: string;
  eyebrow: string;
  intro: string;
  dateModified?: string;
  featureList?: string[];
  formulaLabel: string;
  formula: string;
  exampleTitle: string;
  example: string;
  referenceTable?: CalculatorReferenceTable;
  stepsTitle: string;
  steps: string[];
  mistakesTitle: string;
  mistakes: string[];
  faqTitle: string;
  faqs: CalculatorFaq[];
  relatedToolsTitle: string;
  relatedTools: CalculatorLink[];
  relatedSummariesTitle: string;
  relatedSummaries: CalculatorLink[];
}

export const CATEGORY_HUBS: CategoryHub[] = [
  {
    slug: 'trading-books',
    category: 'Trading',
    englishTitle: 'Trading Book Summaries',
    englishDescription:
      'Read practical summaries of the best trading books, including trading psychology, technical analysis, risk management, and market discipline.',
    englishKeywords:
      'trading book summaries, trading psychology books, technical analysis books, trading books, market psychology',
    arabicTitle: 'ملخصات كتب التداول',
    arabicDescription:
      'اكتشف ملخصات عملية لأفضل كتب التداول، سيكولوجية التداول، التحليل الفني، إدارة المخاطر، والانضباط في الأسواق.',
    arabicKeywords:
      'ملخصات كتب التداول, كتب سيكولوجية التداول, كتب التحليل الفني, كتب إدارة المخاطر, التداول',
  },
  {
    slug: 'investing-books',
    category: 'Finance',
    englishTitle: 'Investing Book Summaries',
    englishDescription:
      'Explore summaries of investing and personal finance books covering wealth building, compounding, value investing, and financial independence.',
    englishKeywords:
      'investing book summaries, finance book summaries, personal finance books, wealth building books, investing books',
    arabicTitle: 'ملخصات كتب الاستثمار والمال',
    arabicDescription:
      'ملخصات لأهم كتب الاستثمار والمال وبناء الثروة، من الاستثمار القيمي إلى الحرية المالية والفائدة المركبة.',
    arabicKeywords:
      'ملخصات كتب الاستثمار, ملخصات كتب المال, كتب الحرية المالية, كتب بناء الثروة, كتب التمويل الشخصي',
  },
  {
    slug: 'business-books',
    category: 'Business',
    englishTitle: 'Business Book Summaries',
    englishDescription:
      'Learn the main ideas from top business books about entrepreneurship, strategy, leadership, marketing, and execution.',
    englishKeywords:
      'business book summaries, entrepreneurship book summaries, strategy books, leadership books, startup books',
    arabicTitle: 'ملخصات كتب الأعمال وريادة الأعمال',
    arabicDescription:
      'اقرأ ملخصات كتب الأعمال وريادة الأعمال والاستراتيجية والقيادة، مع أفكار عملية قابلة للتطبيق.',
    arabicKeywords:
      'ملخصات كتب الأعمال, كتب ريادة الأعمال, كتب الإدارة, كتب القيادة, كتب الشركات الناشئة',
  },
  {
    slug: 'self-development-books',
    category: 'Self-Help',
    englishTitle: 'Self-Development Book Summaries',
    englishDescription:
      'Discover summaries of self-development books about habits, discipline, confidence, productivity, and personal growth.',
    englishKeywords:
      'self development book summaries, self help book summaries, productivity books, habit books, personal growth books',
    arabicTitle: 'ملخصات كتب تطوير الذات',
    arabicDescription:
      'أفضل ملخصات كتب تطوير الذات والعادات والانضباط والإنتاجية والنمو الشخصي في مكان واحد.',
    arabicKeywords:
      'ملخصات كتب تطوير الذات, كتب تنمية بشرية, كتب العادات, كتب الإنتاجية, كتب الانضباط',
  },
  {
    slug: 'psychology-books',
    category: 'Psychology',
    englishTitle: 'Psychology Book Summaries',
    englishDescription:
      'Read summaries of psychology books about behavior, decision-making, human nature, confidence, and mental performance.',
    englishKeywords:
      'psychology book summaries, human behavior books, decision making books, mental performance books',
    arabicTitle: 'ملخصات كتب علم النفس والسلوك',
    arabicDescription:
      'ملخصات كتب علم النفس والسلوك البشري واتخاذ القرار والثقة والأداء الذهني.',
    arabicKeywords:
      'ملخصات كتب علم النفس, كتب السلوك البشري, كتب اتخاذ القرار, كتب الأداء الذهني',
  },
];

export const CALCULATOR_ROUTES: CalculatorRoute[] = [
  {
    path: '/calculators',
    language: 'en',
    title: 'Free Trading and Financial Calculators | Ta7leel',
    h1: 'Free trading and financial calculators',
    description:
      'Use free calculators for position sizing, pip value, FIRE planning, and compound interest with practical examples, cheat sheets, and English/Arabic support.',
    keywords:
      'trading calculators, financial calculators, position size calculator, pip value calculator, FIRE calculator, compound interest calculator, XAUUSD lot size calculator',
    eyebrow: 'Free planning tools',
    intro:
      'Start with the number you need: trade risk, pip value, financial independence, or long-term compounding. Every calculator runs live in your browser with reference tables, worked examples, and full English/Arabic support.',
    dateModified: '2026-09-23',
    featureList: [
      'Forex and XAU/USD position size calculator with commission adjustment',
      'Pip value calculator for Direct, Indirect, Cross, and Gold pairs',
      'FIRE calculator with Lean, Coast, Full, and Fat milestones',
      'Compound interest calculator with daily, monthly, quarterly, and annual frequencies',
      'Full English and Arabic RTL support across USD, EUR, GBP, SAR, and AED',
    ],
    formulaLabel: 'Tool set',
    formula: 'Risk tools + planning tools = clearer money decisions',
    exampleTitle: 'How to use this page',
    example:
      'Choose the calculator that matches the decision in front of you. Traders usually start with position size, then confirm pip value. Long-term investors usually start with compound interest or FIRE.',
    referenceTable: {
      title: 'Trading & Financial Calculator Comparison Matrix',
      subtitle: 'Pick the right calculator for your next trade or long-term wealth decision.',
      headers: ['Calculator', 'Best For', 'Key Inputs', 'Core Formula', 'Primary Output'],
      rows: [
        [
          'Position Size',
          'Forex & Gold (XAU/USD) risk sizing',
          'Balance, Risk %, Stop Loss, Pair, Commission',
          'Risk Amount / (SL Pips x Pip Value)',
          'Standard, Mini & Micro Lots + R:R Ladder',
        ],
        [
          'Pip Value',
          'Measuring dollar impact per pip/point',
          'Pair, Lot Size, Pips Moved, Account Currency',
          'Pip Value/Lot x Lots x Pips',
          'Per-Pip & Total Move Value (USD/EUR/GBP/SAR/AED)',
        ],
        [
          'Compound Interest',
          'Long-term investing & savings growth',
          'Initial Amount, Monthly Deposit, Rate, Frequency, Inflation',
          'FV = P(1+r/n)^nt + PMT x [((1+r/n)^nt - 1)/(r/n)]',
          'Future Value, Real Value, 3 Scenarios & Schedule',
        ],
        [
          'FIRE Calculator',
          'Financial independence & early retirement',
          'Age, Income, Expenses, Savings, Return, SWR',
          'Annual Expenses / Safe Withdrawal Rate',
          'Lean/Coast/Full/Fat FIRE & Years to Freedom',
        ],
      ],
    },
    stepsTitle: 'Calculator workflow',
    steps: [
      'Pick the calculator for one specific decision.',
      'Enter conservative assumptions before testing optimistic scenarios.',
      'Compare the output against the reference cheat sheet below.',
      'Save the result with your trade journal, investing notes, or book summary action plan.',
    ],
    mistakesTitle: 'Common mistakes',
    mistakes: [
      'Using a calculator result without checking the pair format, currency, or inflation assumptions.',
      'Mixing short-term trading risk tools with multi-decade investing projections.',
      'Treating estimates as guarantees instead of disciplined planning ranges.',
    ],
    faqTitle: 'Financial calculator FAQ',
    faqs: [
      {
        question: 'Are these calculators free to use?',
        answer: 'Yes. All trading and financial calculators on Ta7leel are completely free to use in your browser with no sign-up required.',
      },
      {
        question: 'Which calculator should traders use first?',
        answer: 'Start with the Position Size Calculator to lock in your exact risk per trade in lots, then verify the dollar impact of price swings with the Pip Value Calculator.',
      },
      {
        question: 'Which calculator should investors use first?',
        answer: 'Start with the Compound Interest Calculator to model contribution growth, then use the FIRE Calculator to estimate when your portfolio can cover annual living expenses.',
      },
      {
        question: 'Do these calculators support Arabic and Gulf currencies?',
        answer: 'Yes. Every calculator has a dedicated Arabic RTL version and supports account currencies including USD, EUR, GBP, SAR, and AED.',
      },
      {
        question: 'Do the calculators send my financial data to a server?',
        answer: 'No. Every calculation runs locally in your browser using pure client-side math, keeping your balances, trade sizes, and financial plans private.',
      },
      {
        question: 'Are gold (XAU/USD) and JPY pairs calculated accurately?',
        answer: 'Yes. Gold (XAU/USD) uses 100 oz standard contract sizing ($1.00 per $0.01 point), JPY pairs use 2-decimal pip sizing (0.01), and cross pairs support quote-to-USD conversion rates.',
      },
    ],
    relatedToolsTitle: 'Popular calculators',
    relatedTools: [
      { label: 'Position size calculator', path: '/calculators/position-size/' },
      { label: 'Pip value calculator', path: '/calculators/pip-value/' },
      { label: 'Compound interest calculator', path: '/calculators/compound-interest/' },
      { label: 'FIRE calculator', path: '/calculators/fire/' },
    ],
    relatedSummariesTitle: 'Related book summaries',
    relatedSummaries: [
      { label: 'Best Loser Wins summary', path: '/summary/أفضل-خاسر-يفوز/' },
      { label: 'The Daily Trading Coach summary', path: '/summary/the-daily-trading-coach/' },
      { label: 'The Psychology of Money summary', path: '/summary/سيكولوجية-المال/' },
      { label: 'Die With Zero summary', path: '/summary/die-with-zero/' },
    ],
  },
  {
    path: '/calculators/pip-value',
    language: 'en',
    tabId: 'pipValue',
    title: 'Pip Value Calculator for Forex, Gold (XAUUSD) & JPY Pairs | Ta7leel',
    h1: 'Pip value calculator',
    description:
      'Calculate exact pip value for forex pairs, JPY pairs, cross pairs, and gold (XAU/USD) across standard, mini, and micro lots in USD, EUR, GBP, SAR, and AED.',
    keywords:
      'pip value calculator, forex pip value calculator, pip calculator, gold pip value calculator, XAUUSD pip value calculator, JPY pip value, how much is 100 pips worth',
    eyebrow: 'Forex risk tool',
    intro:
      'A pip value calculator converts market movement into your exact account currency. Use it before placing a trade so a 10-pip move, 100-pip move, or gold point swing has a clear dollar value.',
    dateModified: '2026-09-23',
    featureList: [
      'Direct, Indirect, Cross forex pairs, and Gold (XAU/USD)',
      'Instant 0.01 micro, 0.10 mini, and 1.00 standard lot breakdown',
      'Multi-currency conversion for USD, EUR, GBP, SAR, and AED',
      'Editable exchange rate for cross pairs and non-USD accounts',
    ],
    formulaLabel: 'Pip value formula',
    formula: 'Pip value per lot x lot size x number of pips = trade movement value',
    exampleTitle: 'Example pip value calculation',
    example:
      'On EUR/USD, one standard lot (100,000 units) is $10.00 per pip. A 0.50 lot position moving 20 pips equals $100.00 ($10 x 0.50 x 20). On gold (XAU/USD), one standard lot (100 oz) equals $1.00 per $0.01 point.',
    referenceTable: {
      title: 'Standard, Mini & Micro Lot Pip Value Reference Table (USD Account)',
      subtitle: 'Baseline values using USD/JPY 152.00, USD/CAD 1.3800, USD/CHF 0.8800, and GBP/USD 1.2700.',
      headers: ['Pair / Instrument', 'Pip / Point Size', 'Micro (0.01 Lot)', 'Mini (0.10 Lot)', 'Standard (1.00 Lot)', '100 Pips (1.00 Lot)'],
      rows: [
        ['EUR/USD, GBP/USD, AUD/USD, NZD/USD', '0.0001 (1 pip)', '$0.10', '$1.00', '$10.00', '$1,000.00'],
        ['USD/JPY (at 152.00)', '0.01 (1 pip)', '$0.07', '$0.66', '$6.58', '$657.89'],
        ['USD/CAD (at 1.3800)', '0.0001 (1 pip)', '$0.07', '$0.72', '$7.25', '$724.64'],
        ['USD/CHF (at 0.8800)', '0.0001 (1 pip)', '$0.11', '$1.14', '$11.36', '$1,136.36'],
        ['EUR/GBP (at GBP/USD 1.2700)', '0.0001 (1 pip)', '$0.13', '$1.27', '$12.70', '$1,270.00'],
        ['XAU/USD Gold (per $0.01 pt)', '$0.01 (1 point)', '$0.01', '$0.10', '$1.00', '$100.00'],
        ['XAU/USD Gold (per $1.00 move)', '$1.00 (100 pts)', '$1.00', '$10.00', '$100.00', '$10,000.00'],
      ],
    },
    stepsTitle: 'How to calculate pip value',
    steps: [
      'Choose the currency pair or gold symbol (XAU/USD).',
      'Select your account currency (USD, EUR, GBP, SAR, or AED).',
      'Enter the number of pips or points and your position size in lots.',
      'Review the instant per-pip value and mini/micro/standard lot breakdown before executing.',
    ],
    mistakesTitle: 'Pip value mistakes to avoid',
    mistakes: [
      'Treating JPY pairs like regular four-decimal forex pairs instead of 0.01 pip size.',
      'Using gold points without checking whether your broker quotes 2 or 3 decimal places on XAU/USD.',
      'Calculating pip value after entering the trade instead of verifying it before setting a stop loss.',
    ],
    faqTitle: 'Pip value calculator FAQ',
    faqs: [
      {
        question: 'How much is 100 pips worth?',
        answer: 'On direct USD pairs like EUR/USD or GBP/USD, 100 pips is worth $1,000.00 on 1.00 standard lot, $100.00 on 0.10 mini lot, and $10.00 on 0.01 micro lot. On USD/JPY around 152.00, 100 pips on 1.00 lot is about $657.89.',
      },
      {
        question: 'How much is 0.01 lot size in XAUUSD?',
        answer: 'With a standard 100 oz gold contract, 0.01 lot equals 1 troy ounce of gold. Every $0.01 point move equals $0.01, every $0.10 move equals $0.10, and every $1.00 move in gold price equals $1.00.',
      },
      {
        question: 'What is pip value in forex trading?',
        answer: 'Pip value is the exact amount of profit or loss in your account currency when price moves by one pip for a given lot size.',
      },
      {
        question: 'How much is one pip for one standard lot?',
        answer: 'For USD-quoted direct pairs (EUR/USD, GBP/USD, AUD/USD, NZD/USD), one standard lot is $10.00 per pip. Indirect pairs (USD/JPY, USD/CAD, USD/CHF), cross pairs (EUR/GBP), and gold vary with current exchange rates.',
      },
      {
        question: 'Why do JPY pairs have different pip sizes?',
        answer: 'Japanese yen pairs are quoted to 2 decimal places (or 3 with pipettes) rather than 4. One pip is 0.01 instead of 0.0001, and pip value in USD is calculated as (0.01 x 100,000) / USD/JPY price.',
      },
      {
        question: 'How do cross pairs like EUR/GBP affect pip value?',
        answer: 'Cross pairs do not include USD, so pip value is first denominated in the quote currency (GBP) and then converted to USD using the quote-to-USD rate (GBP/USD). For example, at GBP/USD = 1.27, one EUR/GBP standard lot is $12.70 per pip.',
      },
      {
        question: 'Can I calculate pip value in SAR or AED?',
        answer: 'Yes. Select SAR or AED as your account currency. The calculator converts USD pip value using the pegged GCC exchange rates (3.75 SAR or 3.6725 AED per USD), which you can also adjust manually.',
      },
    ],
    relatedToolsTitle: 'Related trading calculators',
    relatedTools: [
      { label: 'Position size calculator', path: '/calculators/position-size/' },
      { label: 'Compound interest calculator', path: '/calculators/compound-interest/' },
      { label: 'FIRE calculator', path: '/calculators/fire/' },
      { label: 'All trading & financial calculators', path: '/calculators/' },
    ],
    relatedSummariesTitle: 'Related trading summaries',
    relatedSummaries: [
      { label: 'Trading for a Living summary', path: '/summary/التداول-من-أجل-العيش/' },
      { label: 'Technical Analysis of the Financial Markets summary', path: '/summary/التحليل-الفني-للاسواق-المالية/' },
      { label: 'The Mental Game of Trading summary', path: '/summary/اللعبة-الذهنية-للتداول/' },
      { label: 'The Daily Trading Coach summary', path: '/summary/the-daily-trading-coach/' },
    ],
  },
  {
    path: '/calculators/position-size',
    language: 'en',
    tabId: 'positionSize',
    title: 'Position Size Calculator for Forex & Gold (XAUUSD) Risk | Ta7leel',
    h1: 'Position size calculator',
    description:
      'Calculate exact forex and gold (XAU/USD) lot size from account balance, risk percentage, stop loss pips, and broker commission before every trade.',
    keywords:
      'position size calculator, forex position size calculator, lot size calculator, XAUUSD lot size calculator, gold position size calculator, risk per trade calculator, how much is 0.01 lot in XAUUSD',
    eyebrow: 'Risk first',
    intro:
      'A position size calculator determines your exact lot size after you define account risk and stop loss distance—with optional broker commission included. That keeps every trade anchored to math instead of emotion.',
    dateModified: '2026-09-23',
    featureList: [
      'Live lot sizing for EUR/USD, GBP/USD, USD/JPY, GBP/JPY, and XAU/USD Gold',
      'Optional round-turn broker commission deduction per standard lot',
      'Standard, mini, and micro lot breakdown with instant copy buttons',
      'Built-in 1:1, 1:2, and 1:3 Risk-to-Reward ladder',
      'Multi-currency support (USD, EUR, GBP, SAR, AED) and shareable scenario links',
    ],
    formulaLabel: 'Position size formula',
    formula: 'Risk amount / ((stop loss pips x pip value per lot) + commission per lot) = standard lots',
    exampleTitle: 'Example position size calculation',
    example:
      'With a $10,000 account, 1% risk ($100), and a 20-pip stop loss on EUR/USD ($10/pip per standard lot), your position size is 0.50 lots ($100 / (20 x $10)). With a $7/lot round-turn commission, the calculator reduces size slightly to 0.48 lots so total loss + fees stays within $100.',
    referenceTable: {
      title: 'EUR/USD & XAU/USD Lot Size Risk Cheat Sheet (1% Risk)',
      subtitle: 'Reference lot sizes assuming zero commission. Standard XAU/USD lot = 100 oz ($1.00 per $0.01 point / $100 per $1.00 move).',
      headers: ['Account Balance', '1% Risk ($)', 'Pair / Instrument', 'Stop Loss Distance', 'Lot Size (Standard)', 'Risk per Pip / $1 Move'],
      rows: [
        ['$5,000', '$50', 'EUR/USD', '20 pips', '0.25 Lots', '$2.50 / pip'],
        ['$5,000', '$50', 'EUR/USD', '50 pips', '0.10 Lots', '$1.00 / pip'],
        ['$10,000', '$100', 'EUR/USD', '20 pips', '0.50 Lots', '$5.00 / pip'],
        ['$10,000', '$100', 'EUR/USD', '50 pips', '0.20 Lots', '$2.00 / pip'],
        ['$50,000', '$500', 'EUR/USD', '20 pips', '2.50 Lots', '$25.00 / pip'],
        ['$5,000', '$50', 'XAU/USD (Gold)', '$5.00 (500 pts)', '0.10 Lots', '$10.00 / $1 move'],
        ['$10,000', '$100', 'XAU/USD (Gold)', '$5.00 (500 pts)', '0.20 Lots', '$20.00 / $1 move'],
        ['$10,000', '$100', 'XAU/USD (Gold)', '$10.00 (1,000 pts)', '0.10 Lots', '$10.00 / $1 move'],
        ['$50,000', '$500', 'XAU/USD (Gold)', '$10.00 (1,000 pts)', '0.50 Lots', '$50.00 / $1 move'],
      ],
    },
    stepsTitle: 'How to calculate position size',
    steps: [
      'Select your account currency and enter your current account balance (or use quick presets).',
      'Choose your risk percentage per trade (typically 0.5% to 2%).',
      'Pick the currency pair or XAU/USD Gold and enter your stop loss distance.',
      'Enable broker commission if your broker charges per-lot ECN/raw fees.',
      'Use the calculated standard, mini, or micro lot size before submitting your order.',
    ],
    mistakesTitle: 'Position sizing mistakes to avoid',
    mistakes: [
      'Picking a round lot size first and widening or tightening your stop loss to match it.',
      'Ignoring round-turn broker commissions on tight-stop scalping trades.',
      'Forgetting that gold (XAU/USD), JPY pairs, and cross pairs have different pip values.',
    ],
    faqTitle: 'Position size calculator FAQ',
    faqs: [
      {
        question: 'How much is 0.01 lot size in XAUUSD?',
        answer: 'On a standard 100-ounce gold contract, 0.01 lot (micro lot) represents 1 ounce of gold. Each $1.00 move in the gold price equals $1.00 of profit or loss, and each $0.01 point move equals $0.01.',
      },
      {
        question: 'What is the best lot size for a $10,000 forex account?',
        answer: 'There is no single fixed lot size because it depends on your stop loss distance. At 1% risk ($100) on EUR/USD, a 20-pip stop equals 0.50 lots, a 25-pip stop equals 0.40 lots, and a 50-pip stop equals 0.20 lots.',
      },
      {
        question: 'What is position size in trading?',
        answer: 'Position size is the number of lots, units, or contracts you trade. It controls how much capital is lost if price hits your stop loss.',
      },
      {
        question: 'What risk percentage should I use per trade?',
        answer: 'Most disciplined traders cap risk between 0.5% and 2% per trade. Prop firm and funded accounts often use 0.25% to 1% to stay safely inside daily drawdown limits.',
      },
      {
        question: 'How do you calculate lot size with broker commission?',
        answer: 'Include the round-turn commission per standard lot in the denominator: Lots = Risk Amount / ((Stop Loss Pips x Pip Value per Lot) + Commission per Lot). This ensures total loss including fees stays within your risk budget.',
      },
      {
        question: 'What is the difference between standard, mini, and micro lots?',
        answer: 'In forex, 1.00 standard lot = 100,000 units (~$10/pip on EUR/USD), 0.10 mini lot = 10,000 units (~$1/pip), and 0.01 micro lot = 1,000 units (~$0.10/pip).',
      },
      {
        question: 'Does this position size calculator work for funded accounts?',
        answer: 'Yes. Select your funded account balance ($10K, $50K, $100K), use 0.5% or 1% risk, toggle commission on if using a raw-spread account, and check the R:R ladder before executing.',
      },
    ],
    relatedToolsTitle: 'Related trading calculators',
    relatedTools: [
      { label: 'Pip value calculator', path: '/calculators/pip-value/' },
      { label: 'Compound interest calculator', path: '/calculators/compound-interest/' },
      { label: 'FIRE calculator', path: '/calculators/fire/' },
      { label: 'All trading & financial calculators', path: '/calculators/' },
    ],
    relatedSummariesTitle: 'Related trading summaries',
    relatedSummaries: [
      { label: 'Best Loser Wins summary', path: '/summary/أفضل-خاسر-يفوز/' },
      { label: 'The Daily Trading Coach summary', path: '/summary/the-daily-trading-coach/' },
      { label: 'Market Wizards summary', path: '/summary/سحرة-السوق/' },
      { label: 'Trading in the Zone summary', path: '/summary/trading-in-the-zone/' },
    ],
  },
  {
    path: '/calculators/fire',
    language: 'en',
    tabId: 'fire',
    title: 'FIRE Calculator: Financial Independence & Early Retirement | Ta7leel',
    h1: 'FIRE calculator',
    description:
      'Estimate your Lean, Coast, Full, and Fat FIRE numbers, savings rate, and years to financial independence with inflation-adjusted returns.',
    keywords:
      'FIRE calculator, financial independence calculator, early retirement calculator, retirement number calculator, financial freedom calculator, coast FIRE calculator, savings rate FIRE',
    eyebrow: 'Financial independence',
    intro:
      'A FIRE calculator estimates the invested portfolio needed to cover your annual living expenses without relying on a paycheck. Test your savings rate, inflation, safe withdrawal rate, and Lean/Coast/Full/Fat milestones.',
    dateModified: '2026-09-23',
    featureList: [
      'Lean (75%), Coast, Full (100%), and Fat (150%) FIRE milestone bar',
      'Savings rate gauge and +5% savings rate impact delta',
      'Inflation-adjusted real return modeling (handles 0% return cleanly)',
      'Multi-currency support for USD, EUR, GBP, SAR, and AED',
    ],
    formulaLabel: 'FIRE number formula',
    formula: 'Annual expenses / safe withdrawal rate = target FIRE number (25x at 4%)',
    exampleTitle: 'Example FIRE calculation',
    example:
      'If you spend $40,000 per year and use the 4% safe withdrawal rate, your full FIRE number is $1,000,000 ($40,000 x 25). Lean FIRE (75%) is $750,000 and Fat FIRE (150%) is $1,500,000.',
    referenceTable: {
      title: 'Savings Rate vs. Years to FIRE Reference Table',
      subtitle: 'Starting from $0 invested, 4% safe withdrawal rate, constant real (after-inflation) returns.',
      headers: ['Savings Rate (% of Income)', 'Years at 5% Real Return', 'Years at 7% Real Return', 'Primary Driver'],
      rows: [
        ['10%', '51.4 years', '41.7 years', 'Traditional retirement pace'],
        ['20%', '36.7 years', '30.7 years', 'Solid long-term saving'],
        ['30%', '28.0 years', '24.0 years', 'Accelerated independence'],
        ['40%', '21.6 years', '19.0 years', 'Two-decade track'],
        ['50%', '16.6 years', '15.0 years', 'Classic FIRE benchmark'],
        ['65%', '10.5 years', '9.8 years', 'Aggressive early retirement'],
        ['75%', '7.1 years', '6.8 years', 'Extreme savings sprint'],
      ],
    },
    stepsTitle: 'How to estimate your FIRE number',
    steps: [
      'Enter your actual annual spending (housing, food, healthcare, taxes), not just income.',
      'Choose your safe withdrawal rate (4% standard, or 3.5% for extra caution over 40+ years).',
      'Enter current savings, annual income, expected return, and inflation.',
      'Review your Lean, Coast, Full, and Fat FIRE milestones plus the +5% savings delta.',
    ],
    mistakesTitle: 'FIRE planning mistakes to avoid',
    mistakes: [
      'Using gross income instead of actual yearly living expenses.',
      'Ignoring taxes, healthcare costs, major repairs, and inflation.',
      'Relying on a single optimistic return assumption instead of testing conservative ranges.',
    ],
    faqTitle: 'FIRE calculator FAQ',
    faqs: [
      {
        question: 'What does FIRE mean?',
        answer: 'FIRE stands for Financial Independence, Retire Early. It focuses on raising your savings rate and investing consistently until portfolio withdrawals can cover living expenses.',
      },
      {
        question: 'What is the 25x rule?',
        answer: 'The 25x rule multiplies annual expenses by 25 to estimate your FIRE number. It is the inverse of a 4% safe withdrawal rate (1 / 0.04 = 25).',
      },
      {
        question: 'What is the difference between Lean, Coast, Full, and Fat FIRE?',
        answer: 'Lean FIRE covers essential bare-bones expenses (~75% of target). Full FIRE covers 100% of current annual spending. Fat FIRE funds a comfortable buffer (~150%). Coast FIRE is the amount you need invested today so compounding alone reaches Full FIRE by age 65 with zero additional savings.',
      },
      {
        question: 'How does savings rate affect years to FIRE?',
        answer: 'Your savings rate pulls two levers simultaneously: it increases how much you invest and reduces the annual spending your portfolio must replace. Moving from a 10% to a 50% savings rate cuts the timeline at 5% real return from 51.4 years to 16.6 years.',
      },
      {
        question: 'How does inflation affect my FIRE number?',
        answer: 'Inflation erodes purchasing power every year. Subtracting inflation from nominal returns gives the real return rate, keeping your FIRE target expressed in today’s spending power.',
      },
      {
        question: 'Is the 4% rule safe for early retirement?',
        answer: 'The 4% rule was historically tested on 30-year retirements. For 40-to-50-year early retirements, many planners model a more conservative 3.25% to 3.75% withdrawal rate (roughly 27x to 31x expenses).',
      },
      {
        question: 'Is a FIRE calculator a retirement guarantee?',
        answer: 'No. It is a directional planning tool. Real-world outcomes depend on sequence-of-returns risk, inflation, taxes, healthcare costs, and lifestyle flexibility.',
      },
    ],
    relatedToolsTitle: 'Related financial calculators',
    relatedTools: [
      { label: 'Compound interest calculator', path: '/calculators/compound-interest/' },
      { label: 'Position size calculator', path: '/calculators/position-size/' },
      { label: 'Pip value calculator', path: '/calculators/pip-value/' },
      { label: 'All trading & financial calculators', path: '/calculators/' },
    ],
    relatedSummariesTitle: 'Related finance summaries',
    relatedSummaries: [
      { label: 'Die With Zero summary', path: '/summary/die-with-zero/' },
      { label: 'The Simple Path to Wealth summary', path: '/summary/الطريق-البسيط-للثروة/' },
      { label: 'The Psychology of Money summary', path: '/summary/سيكولوجية-المال/' },
      { label: 'I Will Teach You To Be Rich summary', path: '/summary/سأعلمك-كيف-تكون-غنياً/' },
    ],
  },
  {
    path: '/calculators/compound-interest',
    language: 'en',
    tabId: 'compound',
    title: 'Compound Interest Calculator (Daily, Monthly & Annual) | Ta7leel',
    h1: 'Compound interest calculator',
    description:
      'Calculate future investment growth with daily, monthly, quarterly, or annual compounding, monthly contributions, inflation adjustment, and 3-scenario comparisons.',
    keywords:
      'compound interest calculator, daily compound interest calculator, monthly contribution calculator, future value calculator, compound growth calculator, investment calculator with inflation',
    eyebrow: 'Long-term growth',
    intro:
      'See how starting capital, recurring deposits, compounding frequency, and time turn disciplined saving into exponential wealth—in both nominal and inflation-adjusted real dollars.',
    dateModified: '2026-09-23',
    featureList: [
      'Exact Daily (365), Monthly (12), Quarterly (4), and Annual (1) compounding',
      'Inflation-adjusted real value toggle',
      '3-scenario return comparison (Base -2%, Base, Base +2%)',
      'Interactive area chart and collapsible year-by-year schedule table',
      'Multi-currency support for USD, EUR, GBP, SAR, and AED',
    ],
    formulaLabel: 'Compound growth formula',
    formula: 'FV = P(1 + r/n)^(nt) + PMT x [((1 + r/n)^(nt) - 1) / (r/n)]',
    exampleTitle: 'Example compound interest calculation',
    example:
      'Starting with $5,000, adding $300 per month at a 7% annual return compounded monthly for 20 years grows to about $176,472—turning $77,000 in total contributions into nearly $99,500 of compound interest.',
    referenceTable: {
      title: '10, 20 & 30-Year Compounding Schedule ($10,000 Start + $500/Month)',
      subtitle: 'Monthly compounding across 5% (conservative), 7% (balanced), and 10% (historical equity nominal) annual returns.',
      headers: ['Annual Return', 'Horizon', 'Total Contributed', 'Interest Earned', 'Ending Balance'],
      rows: [
        ['5% / year', '10 years', '$70,000', '$24,111', '$94,111'],
        ['5% / year', '20 years', '$130,000', '$102,643', '$232,643'],
        ['5% / year', '30 years', '$190,000', '$270,807', '$460,807'],
        ['7% / year', '10 years', '$70,000', '$36,639', '$106,639'],
        ['7% / year', '20 years', '$130,000', '$170,851', '$300,851'],
        ['7% / year', '30 years', '$190,000', '$501,150', '$691,150'],
        ['10% / year', '10 years', '$70,000', '$59,493', '$129,493'],
        ['10% / year', '20 years', '$130,000', '$322,965', '$452,965'],
        ['10% / year', '30 years', '$190,000', '$1,138,618', '$1,328,618'],
      ],
    },
    stepsTitle: 'How to use the compound interest calculator',
    steps: [
      'Choose your currency and enter your starting balance.',
      'Add a realistic monthly contribution and investment horizon (5, 10, 20, or 30 years).',
      'Select compounding frequency (Daily, Monthly, Quarterly, or Annually).',
      'Toggle Real Value to see purchasing power after inflation.',
      'Compare the 3-scenario strip and expand the year-by-year table.',
    ],
    mistakesTitle: 'Compound interest mistakes to avoid',
    mistakes: [
      'Using overly optimistic return rates without testing a -2% downside scenario.',
      'Ignoring investment fees, taxes, and inflation over long horizons.',
      'Interrupting compounding early instead of automating consistent monthly deposits.',
    ],
    faqTitle: 'Compound interest calculator FAQ',
    faqs: [
      {
        question: 'What is compound interest?',
        answer: 'Compound interest is growth earned on both your original principal (plus deposits) and all previously earned returns that remain invested.',
      },
      {
        question: 'What is the difference between daily, monthly, and annual compounding?',
        answer: 'More frequent compounding reinvests interest sooner. On a $10,000 lump sum at 8% for 20 years, annual compounding yields $46,610, monthly compounding yields $49,268, and daily compounding yields $49,522.',
      },
      {
        question: 'How much will $10,000 grow in 20 years at 8% compound interest?',
        answer: 'With zero additional deposits, $10,000 at 8% compounded monthly grows to $49,268 in 20 years. Compounded annually, it reaches $46,610. Adding $500/month boosts the final balance dramatically.',
      },
      {
        question: 'How does the Rule of 72 relate to compound interest?',
        answer: 'Divide 72 by your annual return rate to estimate how many years it takes to double your money. At 6% it takes about 12 years; at 8% about 9 years; at 10% about 7.2 years.',
      },
      {
        question: 'Should I look at nominal or inflation-adjusted real returns?',
        answer: 'Nominal returns show raw future account numbers, while inflation-adjusted (real) returns show what that balance can actually buy in today’s money. Always toggle Real Value for 10+ year plans.',
      },
      {
        question: 'Can I include monthly contributions?',
        answer: 'Yes. Regular monthly contributions are essential because early wealth growth comes mostly from deposits before compounding takes over in later decades.',
      },
      {
        question: 'What annual return rate should I use?',
        answer: 'Use a range rather than one fixed number. Testing a conservative (-2%), base, and optimistic (+2%) scenario keeps your plan resilient.',
      },
    ],
    relatedToolsTitle: 'Related financial calculators',
    relatedTools: [
      { label: 'FIRE calculator', path: '/calculators/fire/' },
      { label: 'Position size calculator', path: '/calculators/position-size/' },
      { label: 'Pip value calculator', path: '/calculators/pip-value/' },
      { label: 'All trading & financial calculators', path: '/calculators/' },
    ],
    relatedSummariesTitle: 'Related investing summaries',
    relatedSummaries: [
      { label: 'The Little Book of Common Sense Investing summary', path: '/summary/الكتاب-الصغير-للاستثمار-بالمنطق-السليم/' },
      { label: 'The Simple Path to Wealth summary', path: '/summary/الطريق-البسيط-للثروة/' },
      { label: 'Money: Master The Game summary', path: '/summary/المال-إتقان-اللعبة/' },
      { label: 'Die With Zero summary', path: '/summary/die-with-zero/' },
    ],
  },
  {
    path: '/ar/tools/position-size-calculator',
    language: 'ar',
    tabId: 'positionSize',
    title: 'حاسبة حجم الصفقة واللوت للفوركس والذهب XAUUSD | تحليل',
    h1: 'حاسبة حجم الصفقة واللوت للفوركس والذهب XAUUSD',
    description:
      'استخدم حاسبة حجم الصفقة واللوت المجانية للفوركس والذهب XAUUSD لحساب اللوت القياسي والميني والمايكرو بدقة حسب رصيد الحساب، نسبة المخاطرة، وقف الخسارة والعمولة.',
    keywords:
      'حاسبة حجم الصفقة واللوت, حاسبة اللوت الذهب, حاسبة حجم الصفقة, حاسبة اللوت, حاسبة اللوت للذهب, الذهب XAUUSD, حاسبة تكلفة التداول, حساب حجم الصفقة في الفوركس, كم يساوي 0.01 لوت في الذهب, حاسبة المخاطرة في التداول',
    eyebrow: 'إدارة المخاطر',
    intro:
      'تساعدك حاسبة حجم الصفقة واللوت للفوركس والذهب XAUUSD على تحديد اللوت الدقيق بعد معرفة المبلغ الذي تقبل المخاطرة به ومسافة وقف الخسارة وعمولة الوسيط، حتى تقود الأرقام قرارك لا العاطفة.',
    dateModified: '2026-09-23',
    featureList: [
      'حساب فوري للوت في الفوركس وأزواج الين والذهب XAUUSD',
      'احتساب اختياري لعمولة الوسيط (Round-Turn Commission) لكل لوت',
      'تفصيل اللوت القياسي والميني والمايكرو مع أزرار نسخ سريعة',
      'سلم العائد إلى المخاطرة (1:1 و1:2 و1:3) ودعم USD وSAR وAED وEUR وGBP',
    ],
    formulaLabel: 'معادلة حجم الصفقة',
    formula: 'مبلغ المخاطرة / ((وقف الخسارة بالنقاط x قيمة النقطة لكل لوت) + العمولة لكل لوت) = حجم الصفقة باللوت',
    exampleTitle: 'مثال على حساب حجم الصفقة',
    example:
      'إذا كان رصيد الحساب 10,000 دولار والمخاطرة 1% (100 دولار) ووقف الخسارة 20 نقطة على EUR/USD (قيمة النقطة 10 دولارات للوت القياسي)، فحجم الصفقة هو 0.50 لوت. وعند تفعيل عمولة 7 دولارات للوت القياسي، تنخفض الكمية تلقائيا إلى 0.48 لوت ليبقى إجمالي الخسارة والعمولة ضمن 100 دولار.',
    referenceTable: {
      title: 'جدول مرجعي لحجم اللوت والمخاطرة 1% في EUR/USD والذهب XAUUSD',
      subtitle: 'القيم محسوبة بدون عمولة. اللوت القياسي للذهب XAU/USD = 100 أونصة (1 دولار لكل نقطة 0.01، أو 100 دولار لكل تحرك 1 دولار).',
      headers: ['رصيد الحساب', 'مخاطرة 1%', 'الزوج / الأداة', 'وقف الخسارة', 'اللوت المقترح', 'قيمة النقطة / 1$ حركة'],
      rows: [
        ['$5,000', '$50', 'EUR/USD', '20 نقطة', '0.25 لوت', '$2.50 / نقطة'],
        ['$5,000', '$50', 'EUR/USD', '50 نقطة', '0.10 لوت', '$1.00 / نقطة'],
        ['$10,000', '$100', 'EUR/USD', '20 نقطة', '0.50 لوت', '$5.00 / نقطة'],
        ['$10,000', '$100', 'EUR/USD', '50 نقطة', '0.20 لوت', '$2.00 / نقطة'],
        ['$50,000', '$500', 'EUR/USD', '20 نقطة', '2.50 لوت', '$25.00 / نقطة'],
        ['$5,000', '$50', 'XAU/USD (الذهب)', '$5.00 (500 نقطة)', '0.10 لوت', '$10.00 / حركة 1$'],
        ['$10,000', '$100', 'XAU/USD (الذهب)', '$5.00 (500 نقطة)', '0.20 لوت', '$20.00 / حركة 1$'],
        ['$10,000', '$100', 'XAU/USD (الذهب)', '$10.00 (1,000 نقطة)', '0.10 لوت', '$10.00 / حركة 1$'],
        ['$50,000', '$500', 'XAU/USD (الذهب)', '$10.00 (1,000 نقطة)', '0.50 لوت', '$50.00 / حركة 1$'],
      ],
    },
    stepsTitle: 'طريقة استخدام حاسبة حجم الصفقة واللوت',
    steps: [
      'اختر عملة حسابك وأدخل الرصيد الحالي (أو استخدم الأزرار السريعة).',
      'حدد نسبة المخاطرة المناسبة لكل صفقة (عادة بين 0.5% و2%).',
      'اختر الزوج أو الذهب XAU/USD وأدخل مسافة وقف الخسارة.',
      'فعّل خيار العمولة إذا كان وسيطك يخصم عمولة ثابتة على كل لوت.',
      'انسخ حجم اللوت القياسي أو الميني أو المايكرو قبل تنفيذ الصفقة.',
    ],
    mistakesTitle: 'أخطاء شائعة',
    mistakes: [
      'اختيار اللوت أولا ثم تعديل وقف الخسارة ليناسب حجم الصفقة.',
      'تغيير نسبة المخاطرة من صفقة لأخرى بدون قاعدة ثابتة.',
      'نسيان اختلاف قيمة النقطة في الذهب XAUUSD وأزواج الين وتجاهل العمولة.',
    ],
    faqTitle: 'أسئلة شائعة حول حاسبة حجم الصفقة واللوت',
    faqs: [
      {
        question: 'كم يساوي 0.01 لوت بالدولار في الذهب؟',
        answer: 'في عقد الذهب القياسي (100 أونصة)، يساوي 0.01 لوت (مايكرو لوت) أونصة ذهب واحدة. كل تحرك قدره 1.00 دولار في سعر الذهب يساوي 1.00 دولار ربحا أو خسارة، وكل نقطة قدرها 0.01 دولار تساوي 0.01 دولار.',
      },
      {
        question: 'كيف يمكنني حساب اللوت في الذهب؟',
        answer: 'حدد مبلغ المخاطرة بالدولار ثم اقسمه على (مسافة وقف الخسارة بالدولار × 100 أونصة). مثلا: مخاطرة 100 دولار مع وقف خسارة 5 دولارات تعني 100 ÷ (5 × 100) = 0.20 لوت.',
      },
      {
        question: '1 لوت كم يساوي بالدولار؟',
        answer: 'في أزواج الفوركس المباشرة مقابل الدولار مثل EUR/USD، يساوي 1 لوت قياسي (100,000 وحدة) حوالي 10 دولارات لكل نقطة. أما في الذهب XAU/USD، فيساوي 1 لوت قياسي (100 أونصة) 1 دولار لكل 0.01 نقطة، أي 100 دولار لكل حركة قدرها 1 دولار.',
      },
      {
        question: 'ما هو أفضل حجم لوت لحساب 10,000 دولار؟',
        answer: 'لا يوجد رقم واحد ثابت لأن اللوت يعتمد على مسافة وقف الخسارة. عند مخاطرة 1% (100 دولار) على EUR/USD: وقف 20 نقطة = 0.50 لوت، وقف 25 نقطة = 0.40 لوت، ووقف 50 نقطة = 0.20 لوت.',
      },
      {
        question: 'كيف تؤثر العمولة وحاسبة تكلفة التداول على حجم الصفقة؟',
        answer: 'تُضاف عمولة الذهاب والإياب لكل لوت قياسي إلى تكلفة الصفقة في المقام (مثل حاسبة تكلفة التداول). في الصفقات ذات الوقف الضيق (سكالبينج)، تجاهل العمولة قد يجعلك تخاطر بأكثر من نسبتك المحددة.',
      },
      {
        question: 'ما نسبة المخاطرة المناسبة لكل صفقة؟',
        answer: 'يستخدم أغلب المتداولين المنضبطين بين 0.5% و2% لكل صفقة، بينما يفضّل متداولو الحسابات الممولة بين 0.25% و1% للحفاظ على حدود التراجع اليومي.',
      },
      {
        question: 'هل تعمل الحاسبة بالريال السعودي والدرهم الإماراتي؟',
        answer: 'نعم. تدعم الحاسبة حسابات USD وEUR وGBP وSAR وAED مع إمكانية استخدام أسعار الصرف الثابتة أو تعديلها يدويا.',
      },
    ],
    relatedToolsTitle: 'حاسبات مرتبطة',
    relatedTools: [
      { label: 'حاسبة قيمة النقطة للذهب والفوركس', path: '/ar/tools/pip-value-calculator/' },
      { label: 'حاسبة الفائدة المركبة', path: '/ar/tools/compound-interest-calculator/' },
      { label: 'حاسبة الحرية المالية (FIRE)', path: '/ar/tools/fire-calculator/' },
    ],
    relatedSummariesTitle: 'ملخصات مرتبطة',
    relatedSummaries: [
      { label: 'ملخص أفضل خاسر يفوز (Best Loser Wins)', path: '/ar/summary/أفضل-خاسر-يفوز/' },
      { label: 'ملخص كيف تتداول يوميا من أجل العيش', path: '/ar/summary/كيف-تتداول-يوميا-من-أجل-العيش/' },
      { label: 'ملخص سحرة السوق (Market Wizards)', path: '/ar/summary/سحرة-السوق/' },
    ],
  },
  {
    path: '/ar/tools/pip-value-calculator',
    language: 'ar',
    tabId: 'pipValue',
    title: 'حاسبة قيمة النقطة للفوركس والذهب (XAUUSD) | تحليل',
    h1: 'حاسبة قيمة النقطة للفوركس والذهب (XAUUSD)',
    description:
      'احسب قيمة النقطة بدقة في أزواج الفوركس، أزواج الين، الأزواج التقاطعية، والذهب (XAUUSD) لكل لوت قياسي وميني ومايكرو بعملة حسابك (USD, SAR, AED, EUR, GBP).',
    keywords:
      'حاسبة قيمة النقطة للفوركس والذهب (XAUUSD), حاسبة النقاط للذهب, حساب pips الذهب, حساب نقاط الذهب, حساب نقاط xauusd, حاسبة نقاط xauusd, حساب نقاط الذهب في التداول, كيفية حساب النقاط في الذهب, حاسبة قيمة النقطة, حاسبة البيب, 1 لوت كم يساوي بالدولار, XAUUSD',
    eyebrow: 'أداة مخاطرة للفوركس',
    intro:
      'تحوّل حاسبة قيمة النقطة للفوركس والذهب (XAUUSD) حركة السوق إلى قيمة مالية واضحة بعملة حسابك، حتى تعرف قبل فتح الصفقة كم تساوي حركة 10 أو 100 نقطة على رصيدك.',
    dateModified: '2026-09-23',
    featureList: [
      'دعم الأزواج المباشرة وغير المباشرة والتقاطعية والذهب (XAU/USD)',
      'تفصيل فوري لقيمة النقطة للوت 0.01 و0.10 و1.00',
      'دعم عملات الحساب USD وEUR وGBP وSAR وAED',
      'إمكانية تعديل سعر التحويل للأزواج التقاطعية',
    ],
    formulaLabel: 'معادلة قيمة النقطة',
    formula: 'قيمة النقطة لكل لوت x حجم اللوت x عدد النقاط = قيمة حركة الصفقة',
    exampleTitle: 'مثال على قيمة النقطة',
    example:
      'في EUR/USD تكون قيمة النقطة للوت القياسي 10 دولارات. إذا كان حجم الصفقة 0.50 لوت وتحرك السعر 20 نقطة، فقيمة الحركة هي 100 دولار (10 × 0.50 × 20). وفي الذهب XAU/USD يساوي اللوت القياسي 1 دولار لكل نقطة 0.01.',
    referenceTable: {
      title: 'جدول قيمة النقطة للوت القياسي والميني والمايكرو (حساب بالدولار)',
      subtitle: 'قيم مرجعية على أساس USD/JPY = 152.00 وUSD/CAD = 1.3800 وUSD/CHF = 0.8800 وGBP/USD = 1.2700.',
      headers: ['الزوج / الأداة', 'حجم النقطة', 'مايكرو (0.01)', 'ميني (0.10)', 'قياسي (1.00)', '100 نقطة (1.00 لوت)'],
      rows: [
        ['EUR/USD, GBP/USD, AUD/USD, NZD/USD', '0.0001 (نقطة)', '$0.10', '$1.00', '$10.00', '$1,000.00'],
        ['USD/JPY (عند 152.00)', '0.01 (نقطة)', '$0.07', '$0.66', '$6.58', '$657.89'],
        ['USD/CAD (عند 1.3800)', '0.0001 (نقطة)', '$0.07', '$0.72', '$7.25', '$724.64'],
        ['USD/CHF (عند 0.8800)', '0.0001 (نقطة)', '$0.11', '$1.14', '$11.36', '$1,136.36'],
        ['EUR/GBP (عند GBP/USD 1.2700)', '0.0001 (نقطة)', '$0.13', '$1.27', '$12.70', '$1,270.00'],
        ['XAU/USD الذهب (لكل نقطة 0.01)', '$0.01', '$0.01', '$0.10', '$1.00', '$100.00'],
        ['XAU/USD الذهب (لكل حركة 1.00$)', '$1.00 (100 نقطة)', '$1.00', '$10.00', '$100.00', '$10,000.00'],
      ],
    },
    stepsTitle: 'طريقة حساب قيمة النقطة',
    steps: [
      'اختر زوج العملة أو الذهب (XAU/USD).',
      'حدد عملة حسابك (USD أو SAR أو AED أو EUR أو GBP).',
      'أدخل عدد النقاط وحجم الصفقة باللوت.',
      'راجع القيمة الإجمالية للحركة وقيمة النقطة لكل لوت 0.01 و0.10 و1.00.',
    ],
    mistakesTitle: 'أخطاء يجب تجنبها',
    mistakes: [
      'معاملة أزواج الين مثل أزواج الأربع خانات عشرية بدلا من 0.01.',
      'استخدام نقاط الذهب دون التحقق من عدد الخانات العشرية لدى الوسيط.',
      'حساب قيمة النقطة بعد فتح الصفقة بدلا من حسابها قبل تحديد المخاطرة.',
    ],
    faqTitle: 'أسئلة شائعة حول قيمة النقطة',
    faqs: [
      {
        question: 'كم يساوي 0.01 لوت بالدولار في الذهب؟',
        answer: 'في عقد الذهب القياسي (100 أونصة)، يساوي 0.01 لوت أونصة واحدة من الذهب، أي أن كل نقطة قدرها 0.01 دولار تساوي 0.01 دولار، وكل حركة بمقدار 1.00 دولار تساوي 1.00 دولار.',
      },
      {
        question: '1 لوت كم يساوي بالدولار عند تحرك نقطة واحدة؟',
        answer: 'في أزواج الدولار المباشرة مثل EUR/USD يساوي اللوت القياسي (1.00) 10 دولارات لكل نقطة. وفي USD/JPY عند سعر 152.00 يساوي حوالي 6.58 دولار. وفي الذهب XAU/USD يساوي 1 دولار لكل 0.01 نقطة.',
      },
      {
        question: 'كم تساوي 100 نقطة في الفوركس والذهب؟',
        answer: 'على EUR/USD تساوي 100 نقطة: 1,000 دولار للوت القياسي (1.00)، 100 دولار للميني (0.10)، و10 دولارات للمايكرو (0.01). وعلى الذهب تساوي حركة 100 نقطة (1.00 دولار) 100 دولار للوت القياسي.',
      },
      {
        question: 'كيفية حساب النقاط في الذهب (حساب pips الذهب وحساب نقاط XAUUSD)؟',
        answer: 'في عقد الذهب القياسي (100 أونصة)، كل تغير قدره 0.01 دولار في سعر XAUUSD يُعد نقطة واحدة (1 pip/point عند تسعير خانتين) وتساوي 1.00 دولار للوت القياسي، و0.10 دولار للميني (0.10 لوت)، و0.01 دولار للمايكرو (0.01 لوت). لذا فإن انتقال الذهب من 2650.00 إلى 2655.00 يساوي 500 نقطة أو 500 دولار لكل لوت قياسي. وتعمل هذه الصفحة أيضا كـ حاسبة نقاط xauusd وحاسبة النقاط للذهب فورية.',
      },
      {
        question: 'لماذا تختلف قيمة النقطة في أزواج الين JPY؟',
        answer: 'لأن أزواج الين تُسعَّر بخانتين عشريتين (0.01 للنقطة) وليس أربع خانات (0.0001)، وتُحسب قيمتها بالدولار بقسمة (0.01 × 100,000) على سعر الزوج الحالي.',
      },
      {
        question: 'كيف تُحسب قيمة النقطة للأزواج التقاطعية مثل EUR/GBP؟',
        answer: 'تُحسب قيمة النقطة أولا بعملة التسعير الثانية (الجنيه الإسترليني) ثم تُحوَّل إلى الدولار بضربها في سعر GBP/USD. عند سعر 1.27 تكون النقطة للوت القياسي 12.70 دولارا.',
      },
      {
        question: 'هل تدعم الحاسبة عرض قيمة النقطة بالريال أو الدرهم؟',
        answer: 'نعم. اختر SAR أو AED من قائمة عملة الحساب لتحصل على القيمة محوَّلة تلقائيا مع إمكانية تعديل سعر الصرف.',
      },
    ],
    relatedToolsTitle: 'حاسبات مرتبطة',
    relatedTools: [
      { label: 'حاسبة حجم الصفقة واللوت', path: '/ar/tools/position-size-calculator/' },
      { label: 'حاسبة الفائدة المركبة', path: '/ar/tools/compound-interest-calculator/' },
      { label: 'حاسبة الحرية المالية (FIRE)', path: '/ar/tools/fire-calculator/' },
    ],
    relatedSummariesTitle: 'ملخصات مرتبطة',
    relatedSummaries: [
      { label: 'ملخص التداول من أجل العيش', path: '/ar/summary/التداول-من-أجل-العيش/' },
      { label: 'ملخص التحليل الفني للأسواق المالية', path: '/ar/summary/التحليل-الفني-للأسواق-المالية/' },
      { label: 'ملخص أفضل خاسر يفوز', path: '/ar/summary/أفضل-خاسر-يفوز/' },
    ],
  },
  {
    path: '/ar/tools/compound-interest-calculator',
    language: 'ar',
    tabId: 'compound',
    title: 'حاسبة الفائدة المركبة الشهرية واليومية (بالمعادلة والأمثلة) | تحليل',
    h1: 'حاسبة الفائدة المركبة الشهرية واليومية (بالمعادلة والأمثلة)',
    description:
      'احسب نمو استثمارك بدقة باستخدام حاسبة الفائدة المركبة الشهرية واليومية والربع سنوية والسنوية، مع المعادلة والأمثلة العملية ومقارنة 3 سيناريوهات وحساب أثر التضخم.',
    keywords:
      'حاسبة الفائدة المركبة الشهرية واليومية (بالمعادلة والأمثلة), حاسبة الفائدة المركبة, حساب الفائدة المركبة شهريا, حاسبة الاستثمار, معادلة الفائدة المركبة, حاسبة الادخار, حاسبة العائد المركب',
    eyebrow: 'نمو طويل الأجل',
    intro:
      'توضح لك حاسبة الفائدة المركبة الشهرية واليومية (بالمعادلة والأمثلة) كيف يعمل رأس المال والمساهمات الدورية والوقت وتكرار التراكم معا لمضاعفة ثروتك، بالقيمة الاسمية أو الحقيقية بعد التضخم.',
    dateModified: '2026-09-23',
    featureList: [
      'دعم التراكم اليومي (365) والشهري (12) والربع سنوي (4) والسنوي (1)',
      'زر إظهار القيمة الحقيقية بعد خصم التضخم',
      'مقارنة 3 سيناريوهات للعائد (الأساسي -2%، الأساسي، الأساسي +2%)',
      'رسم بياني تفاعلي وجدول سنوي تفصيلي بعملات USD وSAR وAED وEUR وGBP',
    ],
    formulaLabel: 'معادلة الفائدة المركبة',
    formula: 'FV = P(1 + r/n)^(nt) + PMT x [((1 + r/n)^(nt) - 1) / (r/n)]',
    exampleTitle: 'مثال عملي على الفائدة المركبة',
    example:
      'إذا بدأت بمبلغ 5,000 دولار وأضفت 300 دولار شهريا بعائد سنوي 7% يُركَّب شهريا لمدة 20 سنة، يصل إجمالي المبلغ إلى نحو 176,472 دولارا؛ أي أن 77,000 دولار من إيداعاتك أنتجت قرابة 99,500 دولار من الأرباح المركبة.',
    referenceTable: {
      title: 'جدول الفائدة المركبة لـ 10 و20 و30 سنة (بداية 10,000$ + إيداع 500$ شهريا)',
      subtitle: 'محسوب على أساس التراكم الشهري لعوائد سنوية 5% (محافظ) و7% (متوازن) و10% (أسهم تاريخيا).',
      headers: ['العائد السنوي', 'المدة', 'إجمالي المساهمات', 'الأرباح المركبة', 'الرصيد النهائي'],
      rows: [
        ['5% سنويا', '10 سنوات', '$70,000', '$24,111', '$94,111'],
        ['5% سنويا', '20 سنة', '$130,000', '$102,643', '$232,643'],
        ['5% سنويا', '30 سنة', '$190,000', '$270,807', '$460,807'],
        ['7% سنويا', '10 سنوات', '$70,000', '$36,639', '$106,639'],
        ['7% سنويا', '20 سنة', '$130,000', '$170,851', '$300,851'],
        ['7% سنويا', '30 سنة', '$190,000', '$501,150', '$691,150'],
        ['10% سنويا', '10 سنوات', '$70,000', '$59,493', '$129,493'],
        ['10% سنويا', '20 سنة', '$130,000', '$322,965', '$452,965'],
        ['10% سنويا', '30 سنة', '$190,000', '$1,138,618', '$1,328,618'],
      ],
    },
    stepsTitle: 'طريقة استخدام حاسبة الفائدة المركبة',
    steps: [
      'اختر عملتك وأدخل رأس المال الابتدائي.',
      'أضف الإيداع الشهري الثابت وحدد عدد سنوات الاستثمار.',
      'اختر تكرار التراكم (يومي، شهري، ربع سنوي، أو سنوي).',
      'فعّل خيار القيمة الحقيقية لمعرفة القوة الشرائية بعد التضخم.',
      'قارن بين السيناريوهات الثلاثة وافتح الجدول السنوي التفصيلي.',
    ],
    mistakesTitle: 'أخطاء شائعة',
    mistakes: [
      'استخدام عائد سنوي متفائل جدا بدون اختبار سيناريو أقل بـ 2%.',
      'تجاهل الرسوم الإدارية والضرائب وأثر التضخم على المدى الطويل.',
      'إيقاف الإيداعات الشهرية مبكرا قبل أن تبدأ مرحلة النمو الأُسّي.',
    ],
    faqTitle: 'أسئلة شائعة حول الفائدة المركبة',
    faqs: [
      {
        question: 'ما هي الفائدة المركبة؟',
        answer: 'هي العائد الذي يُحسب على أصل رأس المال والإيداعات مضافا إليه الأرباح السابقة المعاد استثمارها، مما يصنع نموا متسارعا بمرور الوقت.',
      },
      {
        question: 'ما الفرق بين الفائدة المركبة اليومية والشهرية والسنوية؟',
        answer: 'كلما زاد تكرار التركيب أُعيد استثمار العائد بشكل أسرع. على مبلغ 10,000 دولار بعائد 8% لمدة 20 سنة بدون إيداعات: التركيب السنوي ينتج 46,610$، الشهري 49,268$، واليومي 49,522$.',
      },
      {
        question: 'ما هي معادلة الفائدة المركبة مع الإيداعات الشهرية؟',
        answer: 'تُحسب القيمة المستقبلية عبر FV = P(1 + r/n)^(nt) + PMT × [((1 + r/n)^(nt) − 1) / (r/n)] حيث P رأس المال وr العائد السنوي وn عدد مرات التركيب وt السنوات وPMT الدفعة الدورية.',
      },
      {
        question: 'كم يصبح 10,000 دولار بعد 20 سنة بفائدة مركبة 8%؟',
        answer: 'بدون أي إيداعات إضافية، ينمو مبلغ 10,000 دولار بعائد 8% يُركَّب شهريا إلى 49,268 دولارا بعد 20 سنة، أو 46,610 دولارات إذا كان التراكم سنويا.',
      },
      {
        question: 'كيف يؤثر التضخم على العائد الحقيقي؟',
        answer: 'يخفض التضخم القوة الشرائية للنقود سنويا. استخدام خيار القيمة الحقيقية (Real Value) يقسم الرصيد المستقبلي على معدل التضخم التراكمي ليعرض قيمته بأسعار اليوم.',
      },
      {
        question: 'ما هي قاعدة 72 في الفائدة المركبة؟',
        answer: 'اقسم الرقم 72 على نسبة العائد السنوي لمعرفة المدة التقريبية لمضاعفة رأس المال. عند 6% تحتاج نحو 12 سنة، وعند 8% نحو 9 سنوات، وعند 10% نحو 7.2 سنوات.',
      },
      {
        question: 'هل تدعم الحاسبة الريال السعودي والدرهم الإماراتي؟',
        answer: 'نعم. يمكنك التبديل مباشرة بين USD وSAR وAED وEUR وGBP مع نفس الدقة في الحساب والرسوم البيانية.',
      },
    ],
    relatedToolsTitle: 'حاسبات مرتبطة',
    relatedTools: [
      { label: 'حاسبة الحرية المالية (FIRE)', path: '/ar/tools/fire-calculator/' },
      { label: 'حاسبة حجم الصفقة واللوت', path: '/ar/tools/position-size-calculator/' },
      { label: 'حاسبة قيمة النقطة للذهب والفوركس', path: '/ar/tools/pip-value-calculator/' },
    ],
    relatedSummariesTitle: 'ملخصات مرتبطة',
    relatedSummaries: [
      { label: 'ملخص الطريق البسيط للثروة', path: '/ar/summary/الطريق-البسيط-للثروة/' },
      { label: 'ملخص سيكولوجية المال', path: '/ar/summary/سيكولوجية-المال/' },
      { label: 'ملخص مت بصفر (Die With Zero)', path: '/ar/summary/مت-بصفر/' },
    ],
  },
  {
    path: '/ar/tools/fire-calculator',
    language: 'ar',
    tabId: 'fire',
    title: 'حاسبة الحرية المالية والتقاعد المبكر (FIRE) | تحليل',
    h1: 'حاسبة الحرية المالية والتقاعد المبكر (FIRE)',
    description:
      'استخدم حاسبة الحرية المالية والتقاعد المبكر (FIRE) لتقدير رقم الاستقلال المالي، عدد السنوات المتبقية، ومستويات Lean وCoast وFull وFat FIRE مع أثر التضخم ومعدل الادخار.',
    keywords:
      'حاسبة الحرية المالية والتقاعد المبكر (FIRE), حاسبة الحرية المالية, حاسبة FIRE, حساب التقاعد المبكر, رقم الحرية المالية, قاعدة 25x, قاعدة 4%, حاسبة الاستقلال المالي',
    eyebrow: 'استقلال مالي',
    intro:
      'تقدّر حاسبة الحرية المالية والتقاعد المبكر (FIRE) حجم المحفظة المطلوبة لتغطية مصاريفك السنوية دون الاعتماد على راتب شهري، مع عرض مراحل Lean وCoast وFull وFat FIRE وتأثير زيادة ادخارك بنسبة 5%.',
    dateModified: '2026-09-23',
    featureList: [
      'حساب مستويات Lean (75%) وCoast وFull (100%) وFat (150%) FIRE',
      'مقياس معدل الادخار وتأثير زيادته بمقدار +5%',
      'احتساب العائد الحقيقي بعد التضخم ومعالجة حالة العائد 0% بدقة',
      'دعم عملات USD وSAR وAED وEUR وGBP',
    ],
    formulaLabel: 'معادلة رقم الحرية المالية',
    formula: 'المصاريف السنوية / معدل السحب الآمن = رقم الحرية المالية (25x عند 4%)',
    exampleTitle: 'مثال على رقم الحرية المالية',
    example:
      'إذا كانت مصاريفك السنوية 40,000 دولار واستخدمت قاعدة 4%، فإن رقم الحرية المالية الكامل (Full FIRE) هو 1,000,000 دولار، وLean FIRE (75%) هو 750,000 دولار، وFat FIRE (150%) هو 1,500,000 دولار.',
    referenceTable: {
      title: 'جدول معدل الادخار مقابل عدد سنوات الوصول إلى الحرية المالية (FIRE)',
      subtitle: 'بافتراض البدء من 0، ومعدل سحب آمن 4%، وعوائد حقيقية ثابتة بعد التضخم.',
      headers: ['معدل الادخار (% من الدخل)', 'سنوات عند عائد حقيقي 5%', 'سنوات عند عائد حقيقي 7%', 'دلالة المسار'],
      rows: [
        ['10%', '51.4 سنة', '41.7 سنة', 'وتيرة تقاعد تقليدية'],
        ['20%', '36.7 سنة', '30.7 سنة', 'ادخار متوازن طويل الأجل'],
        ['30%', '28.0 سنة', '24.0 سنة', 'تسريع الاستقلال المالي'],
        ['40%', '21.6 سنة', '19.0 سنة', 'خطة قرابة عقدين'],
        ['50%', '16.6 سنة', '15.0 سنة', 'معيار FIRE الكلاسيكي'],
        ['65%', '10.5 سنة', '9.8 سنة', 'تقاعد مبكر مكثّف'],
        ['75%', '7.1 سنة', '6.8 سنة', 'مسار ادخار أقصى'],
      ],
    },
    stepsTitle: 'طريقة تقدير رقم الحرية المالية',
    steps: [
      'أدخل مصاريفك السنوية الفعلية (السكن، الغذاء، الصحة، الالتزامات) وليس إجمالي الدخل.',
      'اختر معدل السحب الآمن (4% قياسي أو 3.5% لمزيد من الأمان).',
      'أضف مدخراتك الحالية، دخلك السنوي، العائد المتوقع، والتضخم.',
      'راجع مراحل Lean وCoast وFull وFat FIRE وفرق +5% في معدل الادخار.',
    ],
    mistakesTitle: 'أخطاء شائعة',
    mistakes: [
      'استخدام الدخل بدلا من المصاريف السنوية الفعلية.',
      'تجاهل التضخم والتأمين الصحي والسكن والمصاريف الطارئة.',
      'الاعتماد على عائد واحد متفائل بدلا من اختبار نطاقات محافظة.',
    ],
    faqTitle: 'أسئلة شائعة حول حاسبة الحرية المالية (FIRE)',
    faqs: [
      {
        question: 'ما معنى FIRE؟',
        answer: 'تعني Financial Independence, Retire Early، أي الاستقلال المالي والتقاعد المبكر عبر بناء محفظة استثمارية تغطي نفقات معيشتك.',
      },
      {
        question: 'ما هي قاعدة 4% وقاعدة 25x؟',
        answer: 'قاعدة 25x تضرب مصاريفك السنوية في 25 لتحديد حجم المحفظة المستهدفة، وهي المقابل الرياضي لمعدل سحب سنوي آمن يبلغ 4% (1 ÷ 0.04 = 25).',
      },
      {
        question: 'ما الفرق بين Lean FIRE وCoast FIRE وFull FIRE وFat FIRE؟',
        answer: 'Lean FIRE يغطي الأساسيات (~75% من المصاريف)، Full FIRE يغطي 100% من نمط حياتك، Fat FIRE يوفر هامش رفاهية (~150%)، أما Coast FIRE فهو المبلغ الذي لو استثمرته اليوم سيصل بك إلى Full FIRE بعمر 65 دون أي إيداعات إضافية.',
      },
      {
        question: 'كيف يؤثر معدل الادخار على سنوات الوصول إلى الحرية المالية؟',
        answer: 'رفع معدل الادخار يعمل بقوتين: يزيد المبلغ المستثمر ويخفض المصاريف التي تحتاج المحفظة لتغطيتها. رفعه من 10% إلى 50% يختصر المدة عند عائد حقيقي 5% من 51.4 سنة إلى 16.6 سنة.',
      },
      {
        question: 'كيف أحسب رقم الحرية المالية بعملتي المحلية مثل الريال أو الدرهم؟',
        answer: 'اختر SAR أو AED من قائمة العملات في الحاسبة وأدخل مصاريفك ودخلك ومدخراتك بنفس العملة للحصول على تقدير مباشر بدون حاجة للتحويل.',
      },
      {
        question: 'هل قاعدة 4% آمنة للتقاعد المبكر لمدة 40 سنة؟',
        answer: 'صُمِّمت قاعدة 4% تاريخيا لفترة 30 سنة. للمخططين لتقاعد مبكر يمتد 40 إلى 50 سنة، يُنصح باختبار معدل سحب أكثر تحفظا مثل 3.25% إلى 3.75%.',
      },
      {
        question: 'هل الحاسبة ضمان للتقاعد؟',
        answer: 'لا. هي أداة تخطيط إرشادية فقط، وتعتمد النتائج الفعلية على عوائد السوق والتضخم وتغير المصاريف والانضباط الشخصي.',
      },
    ],
    relatedToolsTitle: 'حاسبات مرتبطة',
    relatedTools: [
      { label: 'حاسبة الفائدة المركبة', path: '/ar/tools/compound-interest-calculator/' },
      { label: 'حاسبة حجم الصفقة واللوت', path: '/ar/tools/position-size-calculator/' },
      { label: 'حاسبة قيمة النقطة للذهب والفوركس', path: '/ar/tools/pip-value-calculator/' },
    ],
    relatedSummariesTitle: 'ملخصات مرتبطة',
    relatedSummaries: [
      { label: 'ملخص مت بصفر (Die With Zero)', path: '/ar/summary/مت-بصفر/' },
      { label: 'ملخص الطريق البسيط للثروة', path: '/ar/summary/الطريق-البسيط-للثروة/' },
      { label: 'ملخص سيكولوجية المال', path: '/ar/summary/سيكولوجية-المال/' },
    ],
  },
];

export function getCalculatorAlternates(route: CalculatorRoute): HreflangAlternate[] {
  if (!route.tabId) return [];
  const english = CALCULATOR_ROUTES.find(
    (candidate) => candidate.language === 'en' && candidate.tabId === route.tabId,
  );
  const arabic = CALCULATOR_ROUTES.find(
    (candidate) => candidate.language === 'ar' && candidate.tabId === route.tabId,
  );
  if (!english || !arabic) return [];

  const enHref = `${SITE_URL}${canonicalRoutePath(english.path)}`;
  const arHref = `${SITE_URL}${canonicalRoutePath(arabic.path)}`;
  return [
    { language: 'en', href: enHref },
    { language: 'ar', href: arHref },
    { language: 'x-default', href: enHref },
  ];
}

export const PRIVATE_SEO_ROUTES = ['/login', '/signup', '/profile', '/reading-challenge', '/downloads', '/feedback', '/finance-tracker', '/trading-journal'];
export const isPrivateSeoRoute = (pathname: string): boolean => {
  const normalized = (pathname.replace(/\/+$/, '') || '/').toLowerCase();
  return normalized === '/dashboard' || normalized.startsWith('/dashboard/') || PRIVATE_SEO_ROUTES.includes(normalized);
};
