import { hasText, type Reflection, type ShareInclude } from '../../game/shareText';

export type ShareSection = keyof ShareInclude;

export const SHARE_SECTIONS: readonly { key: ShareSection; label: string }[] = [
  { key: 'observe', label: 'Observe' },
  { key: 'apply', label: 'Apply' },
  { key: 'pray', label: 'Pray' },
];

/** A section can be toggled only when the user wrote something in it. */
export function sectionEnabled(r: Reflection, key: ShareSection): boolean {
  return hasText(r[key]);
}

/** Flips one section. Empty sections stay off. */
export function toggleInclude(
  include: ShareInclude,
  r: Reflection,
  key: ShareSection,
): ShareInclude {
  if (!sectionEnabled(r, key)) return include;
  return { ...include, [key]: !include[key] };
}

/** True when the section is switched on and has text, which is what the preview shows. */
export function sectionChecked(include: ShareInclude, r: Reflection, key: ShareSection): boolean {
  return include[key] && sectionEnabled(r, key);
}

export const SHARE_COPY = {
  title: 'Share reflection',
  intro: 'Choose what goes in. Prayers stay private unless you turn them on.',
  empty: 'Nothing selected yet.',
  emptySection: 'Nothing written',
  copied: 'Copied to the clipboard',
  failed: 'Could not share.',
} as const;
