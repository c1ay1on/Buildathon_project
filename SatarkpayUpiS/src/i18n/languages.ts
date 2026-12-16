import { BilingualText, Language } from '../types';

export interface LanguageOption {
  code: Language;
  nativeLabel: string;
  englishName: string;
}

export const LANGUAGE_OPTIONS: LanguageOption[] = [
  { code: 'en', nativeLabel: 'English', englishName: 'English' },
  { code: 'hi', nativeLabel: 'हिन्दी', englishName: 'Hindi' },
  { code: 'mr', nativeLabel: 'मराठी', englishName: 'Marathi' },
  { code: 'ta', nativeLabel: 'தமிழ்', englishName: 'Tamil' },
  { code: 'bn', nativeLabel: 'বাংলা', englishName: 'Bengali' },
];

export function pickLocalized(text: BilingualText, lang: Language): string {
  return text[lang] || text.en;
}
