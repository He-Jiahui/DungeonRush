import type { LocaleId } from './types';
/** Each permitted English fallback in a preview must have a reason. */
export const pending: Partial<Record<LocaleId, Record<string,string>>> = {};
