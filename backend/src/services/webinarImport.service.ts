import * as XLSX from 'xlsx';
import { AppError } from '../utils/errors';

export type MappedFieldKey =
  | 'fullName'
  | 'email'
  | 'phone'
  | 'collegeName'
  | 'department'
  | 'yearOfStudy'
  | 'location';

export type ColumnMapping = Partial<Record<MappedFieldKey, string>>;

export interface ParsedSpreadsheetResult {
  fileName: string;
  sheetName: string;
  headers: string[];
  rows: Record<string, string>[];
  totalRawRows: number;
  suggestedMapping: ColumnMapping;
}

export interface CandidateRegistrationInput {
  rowNumber?: number;
  fullName?: string;
  email?: string;
  phone?: string;
  collegeName?: string;
  department?: string;
  yearOfStudy?: string;
  location?: string;
  rawRow?: Record<string, unknown>;
}

export interface ValidatedRecord extends Required<Omit<CandidateRegistrationInput, 'rawRow' | 'rowNumber'>> {
  rowNumber: number;
  rawRow?: Record<string, unknown>;
  isExistingDuplicate?: boolean;
}

export interface InvalidRecord extends CandidateRegistrationInput {
  rowNumber: number;
  reasons: string[];
}

export interface DuplicateRecord extends ValidatedRecord {
  duplicateType: 'in-file' | 'existing-db';
}

export interface ValidationReport {
  totalExcelRows: number;
  emptyRowsCount: number;
  validCount: number;
  invalidCount: number;
  duplicateCount: number;
  validRecords: ValidatedRecord[];
  invalidRecords: InvalidRecord[];
  duplicateRecords: DuplicateRecord[];
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MAX_IMPORT_ROWS = 2000;

function cleanCell(val: unknown): string {
  if (val === null || val === undefined) return '';
  if (val instanceof Date && !Number.isNaN(val.getTime())) {
    return val.toISOString();
  }
  return String(val).replace(/\s+/g, ' ').trim();
}

export function suggestColumnMapping(
  headers: string[],
  sampleRows: Record<string, string>[] = []
): ColumnMapping {
  const mapping: ColumnMapping = {};
  const used = new Set<string>();

  const matchHeader = (patterns: RegExp[]): string | undefined => {
    for (const pattern of patterns) {
      const hit = headers.find((h) => !used.has(h) && pattern.test(h.toLowerCase()));
      if (hit) {
        used.add(hit);
        return hit;
      }
    }
    return undefined;
  };

  mapping.email = matchHeader([
    /^(e-?mail|mail)(\s*(address|id))?$/i,
    /e-mail/i,
    /\b(email|mail\s*id|gmail)\b/i,
  ]);
  if (!mapping.email && sampleRows.length > 0) {
    const sampleSlice = sampleRows.slice(0, 15);
    const detectedEmailHeader = headers.find((h) => {
      const nonEmpty = sampleSlice.map((r) => cleanCell(r[h])).filter(Boolean);
      return nonEmpty.length > 0 && nonEmpty.filter((v) => EMAIL_REGEX.test(v)).length >= Math.ceil(nonEmpty.length / 2);
    });
    if (detectedEmailHeader) {
      used.add(detectedEmailHeader);
      mapping.email = detectedEmailHeader;
    }
  }
  mapping.fullName = matchHeader([
    /^(full\s*name|student\s*name|candidate\s*name|participant\s*name|name)$/i,
    /\bname\b/i,
  ]);
  mapping.phone = matchHeader([
    /^(phone(\s*number)?|mobile(\s*number)?|contact(\s*number)?|whatsapp(\s*number)?)$/i,
    /\b(phone|mobile|contact)\b/i,
  ]);
  mapping.collegeName = matchHeader([
    /^(college(\s*name)?|institution|institute|university)$/i,
    /\b(college|university|institute)\b/i,
  ]);
  mapping.department = matchHeader([
    /^(department(\s*\/\s*branch)?|branch|stream)$/i,
    /\b(department|dept|branch)\b/i,
  ]);
  mapping.yearOfStudy = matchHeader([
    /^(year(\s*of\s*study)?|study\s*year|academic\s*year|semester)$/i,
    /\byear\b/i,
  ]);
  mapping.location = matchHeader([
    /^(location|city|town|place|address)$/i,
    /\b(location|city)\b/i,
  ]);

  return mapping;
}

export function parseSpreadsheetBuffer(buffer: Buffer, fileName: string): ParsedSpreadsheetResult {
  let workbook: XLSX.WorkBook;
  try {
    workbook = XLSX.read(buffer, { type: 'buffer', cellDates: true });
  } catch {
    throw new AppError(400, 'Unable to read spreadsheet file. Please upload a valid .xlsx, .xls, or .csv file.', 'SPREADSHEET_PARSE_ERROR');
  }

  const sheetName = workbook.SheetNames[0];
  if (!sheetName) {
    throw new AppError(400, 'Spreadsheet contains no worksheets.', 'EMPTY_WORKBOOK');
  }

  const sheet = workbook.Sheets[sheetName];
  const matrix = XLSX.utils.sheet_to_json<unknown[]>(sheet, {
    header: 1,
    defval: '',
    blankrows: true,
  });

  if (matrix.length === 0) {
    throw new AppError(400, 'The uploaded spreadsheet is empty.', 'EMPTY_WORKSHEET');
  }

  // Locate the first non-empty row as header row
  const headerRowIdx = matrix.findIndex((row) => Array.isArray(row) && row.some((c) => cleanCell(c) !== ''));
  if (headerRowIdx === -1) {
    throw new AppError(400, 'No column headers detected in spreadsheet.', 'MISSING_HEADERS');
  }

  const rawHeaders = matrix[headerRowIdx];
  const seenHeaders = new Map<string, number>();
  const headers: string[] = rawHeaders.map((cell, idx) => {
    const base = cleanCell(cell) || `Column ${idx + 1}`;
    const count = seenHeaders.get(base) || 0;
    seenHeaders.set(base, count + 1);
    return count === 0 ? base : `${base} (${count + 1})`;
  });

  const dataSlice = matrix.slice(headerRowIdx + 1);
  if (dataSlice.length > MAX_IMPORT_ROWS) {
    throw new AppError(
      400,
      `Spreadsheet exceeds the ${MAX_IMPORT_ROWS} row limit per import. Split into smaller batches.`,
      'ROW_LIMIT_EXCEEDED'
    );
  }

  const rows: Record<string, string>[] = dataSlice.map((cells) => {
    const obj: Record<string, string> = {};
    headers.forEach((h, i) => {
      obj[h] = cleanCell(Array.isArray(cells) ? cells[i] : '');
    });
    return obj;
  });

  return {
    fileName,
    sheetName,
    headers,
    rows,
    totalRawRows: rows.length,
    suggestedMapping: suggestColumnMapping(headers, rows),
  };
}

export function validateAndClassifyRows(
  rows: CandidateRegistrationInput[],
  existingEmailsSet: Set<string> = new Set()
): ValidationReport {
  const validRecords: ValidatedRecord[] = [];
  const invalidRecords: InvalidRecord[] = [];
  const duplicateRecords: DuplicateRecord[] = [];
  const seenEmails = new Set<string>();
  let emptyRowsCount = 0;

  rows.forEach((row, index) => {
    const rowNumber = row.rowNumber ?? index + 1;
    const fullName = cleanCell(row.fullName);
    const email = cleanCell(row.email).toLowerCase();
    const phone = cleanCell(row.phone);
    const collegeName = cleanCell(row.collegeName);
    const department = cleanCell(row.department);
    const yearOfStudy = cleanCell(row.yearOfStudy);
    const location = cleanCell(row.location);

    const isEmpty =
      !fullName && !email && !phone && !collegeName && !department && !yearOfStudy && !location;
    if (isEmpty) {
      emptyRowsCount += 1;
      return;
    }

    const reasons: string[] = [];
    if (!fullName || fullName.length < 2) {
      reasons.push('Missing or invalid full name');
    }
    if (!email) {
      reasons.push('Missing email address');
    } else if (!EMAIL_REGEX.test(email)) {
      reasons.push(`Invalid email format (${email})`);
    }

    if (reasons.length > 0) {
      invalidRecords.push({
        rowNumber,
        fullName,
        email,
        phone,
        collegeName,
        department,
        yearOfStudy,
        location,
        rawRow: row.rawRow,
        reasons,
      });
      return;
    }

    const normalized: ValidatedRecord = {
      rowNumber,
      fullName,
      email,
      phone,
      collegeName,
      department,
      yearOfStudy,
      location,
      rawRow: row.rawRow,
    };

    if (seenEmails.has(email)) {
      duplicateRecords.push({ ...normalized, duplicateType: 'in-file' });
      return;
    }
    seenEmails.add(email);

    if (existingEmailsSet.has(email)) {
      duplicateRecords.push({
        ...normalized,
        isExistingDuplicate: true,
        duplicateType: 'existing-db',
      });
      return;
    }

    validRecords.push(normalized);
  });

  return {
    totalExcelRows: rows.length,
    emptyRowsCount,
    validCount: validRecords.length,
    invalidCount: invalidRecords.length,
    duplicateCount: duplicateRecords.length,
    validRecords,
    invalidRecords,
    duplicateRecords,
  };
}

export function neutralizeCsvFormula(value: unknown): string {
  const str = String(value ?? '').replace(/\r?\n/g, ' ');
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  if (/[",]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}
