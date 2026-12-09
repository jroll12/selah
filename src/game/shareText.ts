export interface Reflection {
  observe: string;
  apply: string;
  pray: string;
}

export interface ShareInclude {
  observe: boolean;
  apply: boolean;
  pray: boolean;
}

/** Pray is off by default. Empty sections can never be included. */
export function defaultShareInclude(r: Reflection): ShareInclude {
  return { observe: hasText(r.observe), apply: hasText(r.apply), pray: false };
}

export function hasText(s: string): boolean {
  return s.trim().length > 0;
}

export function hasAnyReflection(r: Reflection): boolean {
  return hasText(r.observe) || hasText(r.apply) || hasText(r.pray);
}

/** Text shared from the preview. Always starts with the passage reference. */
export function buildShareText(
  reference: string,
  translation: string,
  r: Reflection,
  include: ShareInclude,
): string {
  const blocks: string[] = [`${reference} (${translation})`];
  if (include.observe && hasText(r.observe)) blocks.push(`Observe\n${r.observe.trim()}`);
  if (include.apply && hasText(r.apply)) blocks.push(`Apply\n${r.apply.trim()}`);
  if (include.pray && hasText(r.pray)) blocks.push(`Pray\n${r.pray.trim()}`);
  return blocks.join('\n\n');
}

/** True when the share would contain at least one section. */
export function canShare(r: Reflection, include: ShareInclude): boolean {
  return (
    (include.observe && hasText(r.observe)) ||
    (include.apply && hasText(r.apply)) ||
    (include.pray && hasText(r.pray))
  );
}
