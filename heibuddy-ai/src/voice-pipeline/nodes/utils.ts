import { WAKE_WORD_VARIANTS } from '../../config/categories';

export function generateRequestId(): string {
  return `req_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
}

export function localWakeWordCheck(text: string): {
  matched: boolean;
  command: string;
} {
  const normalized = text
    .toLowerCase()
    .replace(/[.,!?;:'"]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  for (const variant of WAKE_WORD_VARIANTS) {
    const index = normalized.indexOf(variant);
    if (index !== -1) {
      const command = normalized.substring(index + variant.length).trim();
      return { matched: true, command };
    }
  }

  return { matched: false, command: '' };
}

export const LANGUAGE_NAMES: Record<string, string> = {
  en: 'English',
  hi: 'Hindi (Devanagari script)',
  bn: 'Bengali',
  ta: 'Tamil',
  te: 'Telugu',
  kn: 'Kannada',
  ml: 'Malayalam',
  pa: 'Punjabi',
  mr: 'Marathi',
  gu: 'Gujarati',
};
