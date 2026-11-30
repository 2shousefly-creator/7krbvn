const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const html = fs.readFileSync(path.join(__dirname, '..', 'public', 'corridor.html'), 'utf8');

test('corridor: Destiny Card tier list section exists', () => {
  assert.ok(html.includes('id="danh-sach-card-theo-tier"'), 'missing #danh-sach-card-theo-tier');
  assert.ok(html.includes('Danh sách Destiny Card theo tier'));
  assert.ok(html.includes('Hiệu ứng chi tiết của từng Card xem trong danh sách dưới đây.'));
  assert.ok(!html.includes('Hiệu ứng chi tiết của từng Card xem trong game.'));
});

test('corridor: 160 card rows across 6 tier groups', () => {
  const expected = { ss: 33, s: 36, a: 31, b: 36, c: 14, d: 10 };
  let total = 0;
  for (const [tier, count] of Object.entries(expected)) {
    const m = html.match(new RegExp(`id="tier-${tier}".*?<tbody>(.*?)</tbody>`, 's'));
    assert.ok(m, `missing tier-${tier} table`);
    const rows = (m[1].match(/<tr>/g) || []).length;
    assert.equal(rows, count, `tier ${tier.toUpperCase()} should have ${count} rows, got ${rows}`);
    total += rows;
  }
  assert.equal(total, 160, `total card rows should be 160, got ${total}`);
});

test('corridor: tier headings carry counts', () => {
  assert.ok(html.includes('Tier SS — 33 Card'));
  assert.ok(html.includes('Tier S — 36 Card'));
  assert.ok(html.includes('Tier A — 31 Card'));
  assert.ok(html.includes('Tier B — 36 Card'));
  assert.ok(html.includes('Tier C — 14 Card'));
  assert.ok(html.includes('Tier D — 10 Card'));
});

test('corridor: still 6 article sections, no source attribution', () => {
  assert.equal((html.match(/class="article-section"/g) || []).length, 6);
  assert.ok(!html.includes('Atlas'));
  assert.ok(!html.includes('GameWith'));
});

test('corridor: anchor balance', () => {
  const open = (html.match(/<a /g) || []).length;
  const close = (html.match(/<\/a>/g) || []).length;
  assert.equal(open, close, `open <a (${open}) != close </a> (${close})`);
});
