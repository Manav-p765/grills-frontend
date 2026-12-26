import slugs from '@/data/raw-or-undercooked.json';

/*
 * Dishes marked with an asterisk on the printed menu. The API has no field for
 * this yet, so the list is kept in src/data/raw-or-undercooked.json, which the
 * PDF menu script reads too. See 15-ACCESSIBILITY-REMEDIATION.md §3 before
 * adding, renaming, or removing a dish.
 */
const RAW_OR_UNDERCOOKED = new Set<string>(slugs);

export const RAW_OR_UNDERCOOKED_LABEL = 'May be served raw or undercooked';

export function isRawOrUndercooked(slug: string): boolean {
  return RAW_OR_UNDERCOOKED.has(slug);
}
