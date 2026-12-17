// Check one complete unit of rendered English prose. Offsets use JS string indices.
export function checkPublicProse(text, protectedSpans = []) {
  if (typeof text !== 'string' || !Array.isArray(protectedSpans)) {
    throw new TypeError('Expected text and an optional array of protected spans');
  }

  // Validate each literal against its source before hiding it from the quote scan.
  // Keep a word in its place so adjacent punctuation retains its context and offset.
  const parts = [];
  let end = 0;
  for (const { index, text: literal } of protectedSpans) {
    if (!Number.isSafeInteger(index) || index < end || typeof literal !== 'string' ||
        !literal.length || !text.startsWith(literal, index)) {
      throw new RangeError(`Invalid or changed protected text at ${index}`);
    }
    parts.push(text.slice(end, index), 'x'.repeat(literal.length));
    end = index + literal.length;
  }
  const prose = parts.join('') + text.slice(end);
  const issues = [];
  const open = [];
  // Exclude contractions and common leading omissions before looking for pairs.
  const omission = /^’(?:\p{N}|(?:n|em|tis|twas|twere|twill|twould|til|cause|bout|round)\b)/iu;
  const marks = [];
  for (const { index, 0: character } of prose.matchAll(/[\p{Quotation_Mark}`´ʼ′″]/gu)) {
    const before = /[\p{L}\p{M}\p{N}]$/u.test(prose.slice(Math.max(0, index - 2), index));
    const after = /^[\p{L}\p{N}]/u.test(prose.slice(index + 1, index + 3));
    if (character === '’' && after && (before || omission.test(prose.slice(index)))) continue;
    marks.push({ index, character, before, after });
  }
  for (const [position, { index, character, before, after }] of marks.entries()) {
    const next = marks[position + 1]?.character;
    const mark = { index, character };
    if (character === '’' && after) {
      if (next === '’') issues.push({ ...mark, rule: 'reversed-single-open' });
    } else if (character === '‘' && before && after) {
      issues.push({ ...mark, rule: 'apostrophe' });
    } else if (character === '“' || character === '‘') {
      const expected = open.length % 2 ? '‘' : '“';
      if (character !== expected) issues.push({ ...mark, rule: 'quotation-level' });
      if (/\s/u.test(prose[index + 1])) issues.push({ ...mark, rule: 'space-after-open' });
      open.push(mark);
    } else if (character === '’' || character === '”') {
      const nested = open.at(-1)?.character === '‘';
      // A possessive can precede either the closing single or a deeper quotation.
      if (character === '’' && before && (!nested || next === '’' || next === '“')) continue;
      if (/\s/u.test(prose[index - 1])) issues.push({ ...mark, rule: 'space-before-close' });
      if (!open.length || character !== (nested ? '’' : '”')) {
        issues.push({ ...mark, rule: 'unexpected-close' });
      } else {
        open.pop();
      }
    } else {
      issues.push({ ...mark, rule: 'wrong-mark' });
    }
  }
  for (const mark of open) issues.push({ ...mark, rule: 'unclosed' });
  return issues.sort((a, b) => a.index - b.index);
}
