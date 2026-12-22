// Reads the first sheet of an .xlsx file, or a .csv file, into rows of text.
// Runs in the browser only (DecompressionStream, DOMParser); no extra package.
// Made for Google Forms / Google Sheets exports, which are plain .xlsx files.

export async function readSpreadsheet(file: File): Promise<string[][]> {
  const name = file.name.toLowerCase();
  if (name.endsWith(".csv")) return parseCsv(await file.text());
  if (name.endsWith(".xlsx")) return readXlsx(await file.arrayBuffer());
  throw new Error("Choose an .xlsx or .csv file.");
}

// ---- CSV -----------------------------------------------------------------

export function parseCsv(text: string): string[][] {
  const input = text.replace(/^﻿/, "");
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < input.length; i++) {
    const ch = input[i];
    if (quoted) {
      if (ch === '"' && input[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') {
        quoted = false;
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      quoted = true;
    } else if (ch === ",") {
      row.push(cell);
      cell = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && input[i + 1] === "\n") i++;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else {
      cell += ch;
    }
  }
  if (cell !== "" || row.length) {
    row.push(cell);
    rows.push(row);
  }
  return rows;
}

// ---- XLSX (a zip of XML files) ---------------------------------------------

type ZipEntry = { method: number; compressedSize: number; localOffset: number };

function zipEntries(buffer: ArrayBuffer): Map<string, ZipEntry> {
  const view = new DataView(buffer);
  // End of central directory: the last 0x06054b50 record.
  let end = -1;
  for (let i = buffer.byteLength - 22; i >= Math.max(0, buffer.byteLength - 65_557); i--) {
    if (view.getUint32(i, true) === 0x06054b50) {
      end = i;
      break;
    }
  }
  if (end < 0) throw new Error("This file is not a valid .xlsx file.");
  const count = view.getUint16(end + 10, true);
  let offset = view.getUint32(end + 16, true);
  const decoder = new TextDecoder();
  const entries = new Map<string, ZipEntry>();
  for (let n = 0; n < count; n++) {
    if (view.getUint32(offset, true) !== 0x02014b50) break;
    const nameLength = view.getUint16(offset + 28, true);
    const extraLength = view.getUint16(offset + 30, true);
    const commentLength = view.getUint16(offset + 32, true);
    const name = decoder.decode(new Uint8Array(buffer, offset + 46, nameLength));
    entries.set(name, {
      method: view.getUint16(offset + 10, true),
      compressedSize: view.getUint32(offset + 20, true),
      localOffset: view.getUint32(offset + 42, true),
    });
    offset += 46 + nameLength + extraLength + commentLength;
  }
  return entries;
}

async function unzipText(buffer: ArrayBuffer, entries: Map<string, ZipEntry>, path: string): Promise<string | null> {
  const entry = entries.get(path);
  if (!entry) return null;
  const view = new DataView(buffer);
  const start = entry.localOffset + 30 + view.getUint16(entry.localOffset + 26, true) + view.getUint16(entry.localOffset + 28, true);
  const data = new Uint8Array(buffer, start, entry.compressedSize);
  if (entry.method === 0) return new TextDecoder().decode(data);
  if (entry.method !== 8) throw new Error("This .xlsx file uses an unsupported compression.");
  const stream = new Blob([data]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
  return new Response(stream).text();
}

const xml = (text: string) => new DOMParser().parseFromString(text, "application/xml");
const all = (node: Document | Element, tag: string) => Array.from(node.getElementsByTagNameNS("*", tag));

// "B12" → 1 (zero-based column).
function columnIndex(ref: string): number {
  const letters = ref.replace(/[^A-Z]/gi, "").toUpperCase();
  let index = 0;
  for (const letter of letters) index = index * 26 + (letter.charCodeAt(0) - 64);
  return index - 1;
}

async function readXlsx(buffer: ArrayBuffer): Promise<string[][]> {
  const entries = zipEntries(buffer);

  // Shared strings: rich text runs are joined; phonetic hints are skipped.
  const shared: string[] = [];
  const sharedXml = await unzipText(buffer, entries, "xl/sharedStrings.xml");
  if (sharedXml) {
    for (const si of all(xml(sharedXml), "si")) {
      shared.push(
        all(si, "t")
          .filter((t) => t.parentElement?.localName !== "rPh")
          .map((t) => t.textContent ?? "")
          .join("")
      );
    }
  }

  // The first sheet in the workbook, found through its relationship.
  let sheetPath = "xl/worksheets/sheet1.xml";
  const workbook = await unzipText(buffer, entries, "xl/workbook.xml");
  const rels = await unzipText(buffer, entries, "xl/_rels/workbook.xml.rels");
  if (workbook && rels) {
    const first = all(xml(workbook), "sheet")[0];
    const id = first?.getAttribute("r:id") ?? first?.getAttributeNS("http://schemas.openxmlformats.org/officeDocument/2006/relationships", "id");
    const target = all(xml(rels), "Relationship").find((r) => r.getAttribute("Id") === id)?.getAttribute("Target");
    if (target) sheetPath = target.startsWith("/") ? target.slice(1) : `xl/${target.replace(/^\.\//, "")}`;
  }
  const sheetXml = await unzipText(buffer, entries, sheetPath);
  if (!sheetXml) throw new Error("Could not find a sheet in this file.");

  const rows: string[][] = [];
  for (const rowEl of all(xml(sheetXml), "row")) {
    const rowNumber = Number(rowEl.getAttribute("r")) || rows.length + 1;
    const row: string[] = [];
    for (const c of all(rowEl, "c")) {
      const ref = c.getAttribute("r");
      const col = ref ? columnIndex(ref) : row.length;
      const type = c.getAttribute("t");
      const v = all(c, "v")[0]?.textContent ?? "";
      let value: string;
      if (type === "s") value = shared[Number(v)] ?? "";
      else if (type === "inlineStr") value = all(c, "t").map((t) => t.textContent ?? "").join("");
      else if (type === "b") value = v === "1" ? "TRUE" : "FALSE";
      else value = v;
      row[col] = value;
    }
    rows[rowNumber - 1] = Array.from(row, (cell) => cell ?? "");
  }
  return Array.from(rows, (row) => row ?? []);
}

// Excel stores dates as days since 1899-12-30; Google Forms timestamps are
// in the form's own time zone, so they are shown as is ("21 Dec 2026, 14:03").
export function excelDateText(value: string): string {
  if (!/^\d+(\.\d+)?$/.test(value.trim())) return value.trim();
  const date = new Date(Math.round((Number(value) - 25569) * 86_400_000));
  if (Number.isNaN(date.getTime())) return value.trim();
  return date.toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "UTC",
  });
}
