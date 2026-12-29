// 1.195.420,5  1,195,420.5  1 195 420,5: groups of three digits, one kind of separator for the
// groups and another one for the decimals
const GROUPED = /^[+-]?\d{1,3}([ .,'])\d{3}(?:\1\d{3})*(?:([.,])\d+)?$/;

// Reads a number as Vietnamese or international files write it. Returns null for anything else,
// where parseFloat would quietly return a wrong value ("1.195.420,5" -> 1.195, "12ab" -> 12).
export function parseNumber(input) {
  const text = String(input ?? '')
    .trim()
    .replace(/[\u00a0\u2009\u202f]/g, ' ')
    .replace(/^\u2212/, '-')
    .replace(/\s*(?:m|°)$/i, '');

  if (/^[+-]?\d+(?:\.\d+)?(?:e[+-]?\d+)?$/i.test(text)) return Number(text);
  if (/^[+-]?\d+,\d+$/.test(text)) return Number(text.replace(',', '.'));

  const [, group, decimal] = GROUPED.exec(text) ?? [];
  if (!group || group === decimal) return null;
  const digits = text.split(group).join('');
  return Number(decimal ? digits.replace(decimal, '.') : digits);
}
