import { Contact } from '../types';

/**
 * Strips formatting (spaces, dashes, parens, plus sign) to get raw digits.
 */
export function cleanPhoneNumber(phone: string): string {
  return phone.replace(/[\s\-\(\)\+]/g, '');
}

/**
 * Validates if the cleaned phone number matches standard telephone digits (7-15 digits).
 */
export function isValidPhoneNumber(phone: string): boolean {
  const cleaned = cleanPhoneNumber(phone);
  return /^[0-9]{7,15}$/.test(cleaned);
}

export interface ParseResult {
  contacts: Contact[];
  totalImported: number;
  duplicatesRemoved: number;
  invalidRemoved: number;
  errors: string[];
}

/**
 * Parses raw CSV content to extract and validate phone numbers.
 * Enforces headers containing a "phone" column.
 */
export function parseCSV(text: string): ParseResult {
  const lines = text.split(/\r?\n/);
  if (lines.length === 0 || !lines[0].trim()) {
    return {
      contacts: [],
      totalImported: 0,
      duplicatesRemoved: 0,
      invalidRemoved: 0,
      errors: ['The CSV file is empty.'],
    };
  }

  // Parse header row
  const headerLine = lines[0];
  const headers = headerLine
    .split(',')
    .map((h) => h.trim().replace(/^["']|["']$/g, '').toLowerCase());
  
  const phoneIndex = headers.indexOf('phone');

  if (phoneIndex === -1) {
    return {
      contacts: [],
      totalImported: 0,
      duplicatesRemoved: 0,
      invalidRemoved: 0,
      errors: ['Required column "phone" not found. Please ensure the first row has a "phone" header.'],
    };
  }

  const seen = new Set<string>();
  const contacts: Contact[] = [];
  let duplicatesRemoved = 0;
  let invalidRemoved = 0;
  const errors: string[] = [];

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue; // skip blank lines

    // Parse column values (stripping simple quotes)
    const cols = line.split(',').map((c) => c.trim().replace(/^["']|["']$/g, ''));
    
    if (cols.length <= phoneIndex) {
      errors.push(`Row ${i + 1}: Missing phone data.`);
      invalidRemoved++;
      continue;
    }

    const rawPhone = cols[phoneIndex];
    if (!rawPhone) {
      errors.push(`Row ${i + 1}: Phone number field is empty.`);
      invalidRemoved++;
      continue;
    }

    const cleaned = cleanPhoneNumber(rawPhone);

    if (!isValidPhoneNumber(rawPhone)) {
      errors.push(`Row ${i + 1}: "${rawPhone}" is invalid (must contain 7 to 15 digits).`);
      invalidRemoved++;
      continue;
    }

    if (seen.has(cleaned)) {
      duplicatesRemoved++;
      continue;
    }

    seen.add(cleaned);
    contacts.push({
      phone: cleaned,
      status: 'Pending',
    });
  }

  return {
    contacts,
    totalImported: contacts.length,
    duplicatesRemoved,
    invalidRemoved,
    errors,
  };
}
