export type ClassValue = string | false | null | undefined;

/** Joins CSS Module class names, skipping empty/falsy values. */
export function cx(...values: ClassValue[]): string {
  return values
    .filter((value): value is string => typeof value === 'string' && value !== '')
    .join(' ');
}
