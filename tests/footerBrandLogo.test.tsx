import assert from 'node:assert/strict';
import test from 'node:test';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom/server.mjs';

import Footer from '../components/Footer';

test('footer uses the shared vector Ta7leel brand mark on dark forest canvas', () => {
  const markup = renderToStaticMarkup(
    <StaticRouter location="/">
      <Footer />
    </StaticRouter>,
  );

  assert.match(markup, /data-brand="ta7leel-logo"/);
  assert.match(markup, /data-variant="dark"/);
  assert.match(markup, /<svg\b[^>]*viewBox="0 0 128 96"/);
  assert.match(markup, /Ta<span[^>]*>7<\/span>leel/);
  assert.match(markup, /BookBriefs · High-Signal Reading/);
  assert.match(markup, /href="https:\/\/www\.pinterest\.com\/Ta7leelPro"/);
});
