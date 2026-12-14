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
  const expected = { ss: 33, s: 39, a: 29, b: 29, c: 22, d: 8 };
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
  assert.ok(html.includes('Tier S — 39 Card'));
  assert.ok(html.includes('Tier A — 29 Card'));
  assert.ok(html.includes('Tier B — 29 Card'));
  assert.ok(html.includes('Tier C — 22 Card'));
  assert.ok(html.includes('Tier D — 8 Card'));
});

test('corridor: 9 article sections, no source attribution', () => {
  assert.equal((html.match(/class="article-section"/g) || []).length, 9);
  assert.ok(!html.includes('Atlas'));
  assert.ok(!html.includes('GameWith'));
});

test('corridor: anchor balance', () => {
  const open = (html.match(/<a /g) || []).length;
  const close = (html.match(/<\/a>/g) || []).length;
  assert.equal(open, close, `open <a (${open}) != close </a> (${close})`);
});

test('corridor: incident 50 / curio 26 / growth 42 / difficulty 5 rows', () => {
  const rowsAfter = (anchor) => {
    const m = html.match(new RegExp(anchor + '[\\s\\S]*?<tbody>([\\s\\S]*?)</tbody>'));
    assert.ok(m, `missing table after ${anchor}`);
    return (m[1].match(/<tr>/g) || []).length;
  };
  assert.equal(rowsAfter('id="incident"'), 50, 'incident table should have 50 rows');
  assert.equal(rowsAfter('id="danh-sach-curio"'), 26, 'curio table should have 26 rows');
  assert.equal(rowsAfter('id="cay-season-growth"'), 19, 'season growth tree should have 19 nodes');
  assert.equal(rowsAfter('id="cay-default-growth"'), 23, 'default growth tree should have 23 nodes');
  assert.equal(rowsAfter('id="bang-do-kho"'), 5, 'difficulty table should have 5 rows');
});

test('corridor: hero tier list 94 entries across 4 Fates', () => {
  assert.ok(html.includes('id="tier-list-hero"'), 'missing #tier-list-hero');
  const expected = { pulverize: 30, safeguard: 28, pestilence: 18, strike: 18 };
  let total = 0;
  for (const [fate, count] of Object.entries(expected)) {
    const m = html.match(new RegExp(`id="tier-hero-${fate}"[\\s\\S]*?</table>`));
    assert.ok(m, `missing tier-hero-${fate} table`);
    const entries = (m[0].match(/corridor-tier-entry/g) || []).length;
    assert.equal(entries, count, `${fate} should have ${count} entries, got ${entries}`);
    total += entries;
  }
  assert.equal(total, 94, `total tier entries should be 94, got ${total}`);
  assert.equal((html.match(/>T6<\/span>/g) || []).length, 20, 'should have 20 T6 badges');
});

test('corridor: 22 suggested teams in 9 mission groups', () => {
  assert.ok(html.includes('id="doi-goi-y"'), 'missing #doi-goi-y');
  assert.equal((html.match(/class="corridor-team"/g) || []).length, 22);
  for (const key of ['attack', 'magic', 'defense', 'support', 'universal', 'score40k', 'rare', 'uncommon', 'star4']) {
    assert.ok(html.includes(`id="doi-${key}"`), `missing #doi-${key}`);
  }
});
