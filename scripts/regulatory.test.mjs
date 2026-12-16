import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { privacyPolicy, termsPage, trustPage, privacyLink, updatedLabel, visitCounting } from '../src/data/regulatory.ts';

// Approved public articles at 35775fe. A digest is a review guard, never a second
// source for the site. Review the date and record the decision before updating it.
const approved = {
  privacy: '6e15a63a93ea21a4d6adf13ab8cc39a2446b7fadd1eeb4185a2e92a53dd527ac',
  terms: '1937d898b4b51681d06f6458692a986a05eba998b3cb480592e1b3e0f2c8fded',
  trust: '092f2c500976221d2d89d4812ec2e4a21c726d3ce131f5718dc8f8710bc23a6b',
};

const normalize = str => str.replace(/\s+/g, ' ').trim();

function articleContent(html) {
  const article = html.match(/<article\b[^>]*>([\s\S]*?)<\/article>/)?.[1];
  assert.ok(article, 'Missing legal article');
  // Keep punctuation attached to a linked address (e.g. the full stop after it).
  const text = normalize(article.replace(/<\/?a\b[^>]*>/g, '').replace(/<[^>]+>/g, ' '));
  const links = Array.from(article.matchAll(/<a\b[^>]*\bhref="([^"]*)"/g), match => match[1]);
  const digest = createHash('sha256').update(JSON.stringify([text, links])).digest('hex');
  return { text, links, digest };
}

// Catch a field being silently ignored or replaced by hard-coded page copy.
function checkFields(data, visible, path, html) {
  for (const [key, value] of Object.entries(data)) {
    if (key === 'id') assert.ok(html.includes('id="' + value + '"'), path + ' missing anchor');
    else if (typeof value === 'object') checkFields(value, visible, path + '.' + key, html);
    else if (value) assert.ok(visible.includes(normalize(value)), path + '.' + key + ' missing from published page');
  }
}

for (const [page, policy] of Object.entries({ privacy: privacyPolicy, terms: termsPage, trust: trustPage })) {
  const html = readFileSync(new URL('../dist/' + page + '.html', import.meta.url), 'utf8');
  test(page + ' renders the approved content and date from regulatory.ts', () => {
    const { text, links, digest } = articleContent(html);
    // These are internal publication metadata, not visible parts of the article.
    const { version, published, reviewStatus, pageTitle, description, contentsLabel, ...fields } = policy;
    const visible = [text, ...links].join(' ').replaceAll('&amp;', '&').replaceAll('&#39;', "'").replaceAll('&nbsp;', ' ');
    checkFields(fields, visible, page, html);
    assert.equal(html.match(/<title>(.*?)<\/title>/)?.[1].replaceAll('&amp;', '&'), pageTitle);
    assert.ok(html.includes('name="description" content="' + description + '"'));
    if (contentsLabel) assert.ok(html.includes('aria-label="' + contentsLabel + '"'));
    assert.ok(text.includes(updatedLabel + ' ' + policy.lastUpdated));
    if (page === 'privacy') {
      assert.ok(links.includes(visitCounting.url) && text.includes(visitCounting.action));
    } else {
      assert.ok(links.includes(privacyLink.url) && text.includes(privacyLink.label));
    }
    assert.equal(digest, approved[page], 'Review the changed ' + page + ' text, links and update date before publication');
  });

  test(page + ' detects changed wording and links even when the date stays the same', () => {
    assert.notEqual(articleContent(html.replace('</h1>', ' changed</h1>')).digest, approved[page]);
    const changedLink = html.replace(/(<article\b[\s\S]*?<a\b[^>]*\bhref=")[^"]*"/, '$1/changed"');
    assert.notEqual(articleContent(changedLink).digest, approved[page]);
  });
}
