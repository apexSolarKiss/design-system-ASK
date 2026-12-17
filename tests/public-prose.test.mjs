// Run with node --test tests/public-prose.test.mjs.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { checkPublicProse } from '../tools/check-public-prose.mjs';

test('primary and nested quotations, contractions, omissions and possessives', () => {
  for (const text of [
    '“What does ‘open’ mean?”',
    'The reader’s copy isn’t marked.',
    'The editors’ notes date to the ’90s.',
    '“She called it ‘O’Brien’s first “blue” study’.”',
    '“The word is ‘open’”',
    '“She called it ‘the dogs’ bowls.’”',
    '“Try ‘the readers’ copy isn’t lost’ and ‘the ’90s’.”',
    '“‘Let ’em go’ was the reply.”',
    '“Here is ‘the dogs’ “special” food’.”',
    '“The song was ‘rock ’n’ roll’.”',
    '“Try ‘’tis the season’.”',
  ]) assert.deepEqual(checkPublicProse(text), [], text);
});

test('reports the offending character and its UTF-16 offset', () => {
  assert.deepEqual(checkPublicProse(`𐐀's "map"`), [
    { index: 2, character: "'", rule: 'wrong-mark' },
    { index: 5, character: '"', rule: 'wrong-mark' },
    { index: 9, character: '"', rule: 'wrong-mark' },
  ]);
  for (const text of ['«open»', '′open′', '`open`']) {
    assert.deepEqual(checkPublicProse(text).map(x => x.rule), ['wrong-mark', 'wrong-mark']);
  }
});

test('checks orientation, level and pairing', () => {
  for (const [text, rule] of [
    ['isn‘t', 'apostrophe'],
    ['‘open’', 'quotation-level'],
    ['“Say “open” twice.”', 'quotation-level'],
    ['“Say ‘open”', 'unexpected-close'],
    ['closed”', 'unexpected-close'],
    ['“open', 'unclosed'],
    ['“Close ”these quotes“ now.”', 'space-before-close'],
    ['“ open”', 'space-after-open'],
    ['’open’', 'reversed-single-open'],
    ['“They chose ’blue’ today.”', 'reversed-single-open'],
  ]) assert.ok(checkPublicProse(text).some(x => x.rule === rule), text);
});

test('only declared exact text is protected, even inside authored quotation marks', () => {
  const phrase = `The author's "map"`;
  const code = 'key="map"';
  const text = `“${phrase}” uses ${code}.`;
  const spans = [{ index: 1, text: phrase }, { index: text.indexOf(code), text: code }];
  assert.ok(checkPublicProse(text).length);
  assert.deepEqual(checkPublicProse(text, spans), []);
  assert.deepEqual(checkPublicProse(text + " It's", spans), [
    { index: text.length + 3, character: "'", rule: 'wrong-mark' },
  ]);
  assert.ok(checkPublicProse(text.replace('“', '"'), spans).length);
  assert.throws(() => checkPublicProse(text.replace("'", '’'), spans), RangeError);
  assert.throws(() => checkPublicProse(text, [...spans].reverse()), RangeError);
  assert.throws(() => checkPublicProse(text, [spans[0], spans[0]]), RangeError);
  assert.throws(() => checkPublicProse(text, [{ index: 0, text: '' }]), RangeError);
  assert.throws(() => checkPublicProse(null), TypeError);
});
