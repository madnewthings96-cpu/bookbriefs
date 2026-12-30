import assert from 'node:assert/strict';
import test from 'node:test';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom/server';

const renderCalculatorsPage = async (location = '/calculators') => {
  const { default: CalculatorsPage } = await import('../pages/CalculatorsPage');

  return renderToStaticMarkup(
    React.createElement(
      StaticRouter,
      { location },
      React.createElement(CalculatorsPage),
    ),
  );
};

test('the calculator page introduces the tool with creator and last-editor credits', async () => {
  const markup = await renderCalculatorsPage();
  const headerMatch = markup.match(/<header[^>]*>([\s\S]*?)<\/header>/);

  assert.ok(headerMatch, 'expected a compact page header');
  const headerText = headerMatch[1].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

  assert.match(headerText, /Free trading and financial calculators/);
  assert.match(headerText, /Created by Omar/);
  assert.match(headerText, /Last edited by Layla/);
  assert.match(headerText, /Last updated September 2026/);
  assert.match(headerMatch[1], /src="\/images\/omar-profile\.webp"/);
  assert.match(headerMatch[1], /src="\/images\/layla-profile\.webp"/);
  assert.equal((headerMatch[1].match(/<h1/g) || []).length, 1);
  assert.match(headerMatch[1], /text-2xl/);
  assert.match(headerMatch[1], /sm:text-3xl/);
  assert.match(headerMatch[1], /lg:text-4xl/);
  assert.match(markup, /id="calculator-workspace"/);
  assert.match(markup, /Calculate Position Size/);
});

test('position size and pip value start directly with their forms and omit guidance cards', async () => {
  const positionMarkup = await renderCalculatorsPage('/calculators/position-size');
  const pipMarkup = await renderCalculatorsPage('/calculators/pip-value');

  assert.doesNotMatch(positionMarkup, /Position Sizing &amp; Risk Engine/);
  assert.doesNotMatch(positionMarkup, /Size the trade before you take the risk\./);
  assert.doesNotMatch(positionMarkup, /Before you use the result/);
  assert.match(positionMarkup, /Account Balance \(\$\)/);

  assert.doesNotMatch(pipMarkup, /Pip &amp; Point Value Calculator/);
  assert.doesNotMatch(pipMarkup, /Turn price points into tangible capital\./);
  assert.doesNotMatch(pipMarkup, /Before you use the result/);
  assert.match(pipMarkup, /Instrument \/ Pair/);
});

test('position size uses the balance-scale icon in its heading and active tab', async () => {
  const markup = await renderCalculatorsPage('/calculators/position-size');

  assert.equal((markup.match(/lucide-scale(?:\s|&quot;|")/g) || []).length, 2);
});

test('FIRE keeps calculator guidance ahead of the single ad placement', async () => {
  const markup = await renderCalculatorsPage('/calculators/fire');
  const calculatorIndex = markup.indexOf('Financial Independence Planner');
  const principleIndex = markup.indexOf('Calculate your financial independence number.');
  const checklistIndex = markup.indexOf('Before you use the result');
  const adIndex = markup.indexOf('aria-label="Advertisements"');

  assert.ok(calculatorIndex >= 0);
  assert.ok(principleIndex > calculatorIndex);
  assert.ok(checklistIndex > principleIndex);
  assert.ok(adIndex > checklistIndex);
  assert.equal((markup.match(/aria-label="Advertisements"/g) || []).length, 1);
});

test('Arabic position size page renders localized form labels, RTL direction, EN switch link, and reference table', async () => {
  const markup = await renderCalculatorsPage('/ar/tools/position-size-calculator');

  assert.match(markup, /dir="rtl"/);
  assert.doesNotMatch(markup, /Account Balance \(\$\)/);
  assert.doesNotMatch(markup, /Calculate Position Size/);
  assert.match(markup, /عملة الحساب/);
  assert.match(markup, /رصيد الحساب/);
  assert.match(markup, /نسبة المخاطرة/);
  assert.match(markup, /href="\/calculators\/position-size\/?"/);
  assert.match(markup, /<table[\s>][\s\S]*<thead[\s>][\s\S]*<tbody[\s>]/);
});

test('other Arabic calculator routes render localized Arabic UIs and reference tables', async () => {
  const fireMarkup = await renderCalculatorsPage('/ar/tools/fire-calculator');
  assert.match(fireMarkup, /dir="rtl"/);
  assert.doesNotMatch(fireMarkup, /Financial Independence Planner/);
  assert.match(fireMarkup, /مخطط الاستقلال المالي والتقاعد المبكر/);
  assert.match(fireMarkup, /تغطي\s*<span dir="ltr"[^>]*>\$48,000<\/span>\s*سنوياً/);
  assert.match(fireMarkup, /href="\/calculators\/fire\/?"/);
  assert.match(fireMarkup, /<table[\s>][\s\S]*<thead[\s>][\s\S]*<tbody[\s>]/);

  const compoundMarkup = await renderCalculatorsPage('/ar/tools/compound-interest-calculator');
  assert.match(compoundMarkup, /dir="rtl"/);
  assert.match(compoundMarkup, /حاسبة ومحاكاة الفائدة المركبة/);
  assert.match(compoundMarkup, /سنوات/);
  assert.doesNotMatch(compoundMarkup, /(?:>|\s)(?:5|10)\s*سنة/);
  assert.match(compoundMarkup, /href="\/calculators\/compound-interest\/?"/);
  assert.match(compoundMarkup, /<table[\s>][\s\S]*<thead[\s>][\s\S]*<tbody[\s>]/);

  const pipMarkup = await renderCalculatorsPage('/ar/tools/pip-value-calculator');
  assert.match(pipMarkup, /dir="rtl"/);
  assert.doesNotMatch(pipMarkup, /Instrument \/ Pair/);
  assert.match(pipMarkup, /الأداة المالية \/ زوج العملات/);
  assert.match(pipMarkup, /احسب قيمة النقطة/);
  assert.match(pipMarkup, /href="\/calculators\/pip-value\/?"/);
  assert.match(pipMarkup, /<table[\s>][\s\S]*<thead[\s>][\s\S]*<tbody[\s>]/);
});

test('Footer renders direct crawlable links to all English and Arabic calculator routes', async () => {
  const { default: Footer } = await import('../components/Footer');
  const markup = renderToStaticMarkup(
    React.createElement(StaticRouter, { location: '/' }, React.createElement(Footer)),
  );

  const expectedRoutes = [
    '/calculators/',
    '/calculators/position-size/',
    '/calculators/pip-value/',
    '/calculators/compound-interest/',
    '/calculators/fire/',
    '/ar/tools/position-size-calculator/',
    '/ar/tools/pip-value-calculator/',
    '/ar/tools/compound-interest-calculator/',
    '/ar/tools/fire-calculator/',
  ];

  for (const route of expectedRoutes) {
    assert.ok(
      markup.includes(`href="${route}"`),
      `expected Footer to contain crawlable link href="${route}"`,
    );
  }
});
