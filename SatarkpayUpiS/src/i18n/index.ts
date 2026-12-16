import { Language } from '../types';
import { LANGUAGE_OPTIONS, pickLocalized } from './languages';
import { APP_PAGES_STRINGS, AppPagesStrings } from './appPages';
import { getLocalizedFlag, getLocalizedScamType } from './rulesTranslations';
import { SHELL_AND_LANDING_STRINGS, ShellAndLandingStrings } from './shellAndLanding';

export type AppStrings = ShellAndLandingStrings & AppPagesStrings;

export function getStrings(lang: Language): AppStrings {
  const shell = SHELL_AND_LANDING_STRINGS[lang] ?? SHELL_AND_LANDING_STRINGS.en;
  const pages = APP_PAGES_STRINGS[lang] ?? APP_PAGES_STRINGS.en;
  return {
    ...shell,
    ...pages,
  };
}

export { LANGUAGE_OPTIONS, pickLocalized, getLocalizedFlag, getLocalizedScamType };
