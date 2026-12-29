// Splits one line of a delimited file. A space as delimiter means any run of white space.
export function splitRow(line, delimiter) {
  if (delimiter === ' ') return line.trim().split(/\s+/);
  const cells = [''];
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (quoted) {
      if (char !== '"') cells[cells.length - 1] += char;
      else if (line[i + 1] === '"') cells[cells.length - 1] += line[++i];
      else quoted = false;
    } else if (char === '"' && !cells.at(-1).trim()) {
      cells[cells.length - 1] = '';
      quoted = true;
    } else if (char === delimiter) cells.push('');
    else cells[cells.length - 1] += char;
  }
  return cells.map((cell) => cell.trim());
}

function textCell(value, delimiter) {
  const text = String(value ?? '');
  // A leading = + - @ would run as a formula when the file is opened in a spreadsheet
  const safe = /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
  return safe.includes(delimiter) || /["\r\n]/.test(safe) ? `"${safe.replaceAll('"', '""')}"` : safe;
}

// columns: [{ title, get, digits? }]; digits marks a numeric column with fixed decimals.
// Starts with a byte order mark, without which Excel garbles Vietnamese letters.
// decimalComma writes 605120,300;… for Excel with Vietnamese regional settings.
export function toCsv(columns, items, { decimalComma = false } = {}) {
  const delimiter = decimalComma ? ';' : ',';
  const cell = ({ get, digits }, item) => {
    const value = get(item);
    if (digits === undefined) return textCell(value, delimiter);
    if (!Number.isFinite(value)) return '';
    return decimalComma ? value.toFixed(digits).replace('.', ',') : value.toFixed(digits);
  };
  const lines = [
    columns.map(({ title }) => textCell(title, delimiter)),
    ...items.map((item) => columns.map((column) => cell(column, item))),
  ];
  return `\ufeff${lines.map((line) => line.join(delimiter)).join('\r\n')}\r\n`;
}
