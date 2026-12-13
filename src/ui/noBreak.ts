/**
 * Keeps a verse range together on one line: "1 Samuel 17:45-47" should never wrap after
 * "17:45-". A word joiner after each hyphen blocks the line break there and is not read aloud.
 */
export function keepRange(text: string): string {
  return text.replace(/([-–])/g, '$1⁠');
}
