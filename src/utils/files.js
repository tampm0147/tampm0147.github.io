// Text of a file in the encodings that Vietnamese survey and office software writes: UTF-8,
// UTF-16 ("Unicode text" in Excel) and Windows-1258 (plain "CSV" in Excel).
export function decodeText(bytes) {
  const [a, b] = bytes;
  if (a === 0xff && b === 0xfe) return new TextDecoder('utf-16le').decode(bytes);
  if (a === 0xfe && b === 0xff) return new TextDecoder('utf-16be').decode(bytes);
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch {
    return new TextDecoder('windows-1258').decode(bytes).normalize('NFC');
  }
}

export async function readTextFile(file, maxMegabytes) {
  if (file.size > maxMegabytes * 1e6) {
    throw new Error(`File nặng ${(file.size / 1e6).toFixed(0)} MB, trình duyệt chỉ nhận tối đa ${maxMegabytes} MB.`);
  }
  const text = decodeText(new Uint8Array(await file.arrayBuffer()));
  if (text.includes('\0')) throw new Error('Đây không phải file văn bản. Hãy xuất ra CSV, TXT hoặc GeoJSON trước.');
  if (!text.trim()) throw new Error('File trống.');
  return text;
}
