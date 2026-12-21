const SALUTATION_RE =
  /^(Dear\s+[^,\n:]{1,80}[,:])(?:\s*\n\s*|\s+)(?=\S)/i;

const CLOSING_PHRASES =
  '(?:Sincerely|Best regards|Kind regards|Warm regards|Yours sincerely|Yours truly|Yours faithfully|Respectfully|With regards|Best wishes|Warmly|Regards|Best)';

/**
 * Ensures clean spacing in plain-text cover letters:
 * - A blank line after the salutation ("Dear ...,\n\n")
 * - A blank line before the closing sign-off ("\n\nSincerely,")
 * - A line break between the closing sign-off and applicant name ("Sincerely,\nName")
 */
export function formatCoverLetterSpacing(raw: string): string {
  let text = String(raw || '').replace(/\r\n/g, '\n').trim();
  if (!text) return '';

  // Ensure blank line after opening salutation
  text = text.replace(SALUTATION_RE, '$1\n\n');

  // Ensure blank line before closing sign-off (only capitalized sign-offs near the tail to avoid splitting phrases like "did our best,")
  const beforeClosingRe = new RegExp(
    `(\\S)(?:[ \\t]*\\n\\s*|[ \\t]+)(${CLOSING_PHRASES},)(?=[ \\t]*(?:\\n|$|\\S))`,
    'g'
  );
  let lastBeforeMatch: { start: number; end: number; prevChar: string; closing: string } | null = null;
  let m: RegExpExecArray | null;
  while ((m = beforeClosingRe.exec(text)) !== null) {
    if (text.length - m.index <= 180) {
      lastBeforeMatch = {
        start: m.index,
        end: m.index + m[0].length,
        prevChar: m[1],
        closing: m[2],
      };
    }
  }
  if (lastBeforeMatch) {
    text =
      text.slice(0, lastBeforeMatch.start) +
      `${lastBeforeMatch.prevChar}\n\n${lastBeforeMatch.closing}` +
      text.slice(lastBeforeMatch.end);
  }

  // Ensure applicant name starts on a new line directly after the closing sign-off
  const afterClosingRe = new RegExp(
    `(^|\\n)(${CLOSING_PHRASES},)[ \\t]+(\\S[^\\n]{0,80})$`,
    'gm'
  );
  let lastAfterMatch: { start: number; end: number; lineStart: string; closing: string; rest: string } | null = null;
  while ((m = afterClosingRe.exec(text)) !== null) {
    if (text.length - m.index <= 180) {
      lastAfterMatch = {
        start: m.index,
        end: m.index + m[0].length,
        lineStart: m[1],
        closing: m[2],
        rest: m[3],
      };
    }
  }
  if (lastAfterMatch) {
    text =
      text.slice(0, lastAfterMatch.start) +
      `${lastAfterMatch.lineStart}${lastAfterMatch.closing}\n${lastAfterMatch.rest}` +
      text.slice(lastAfterMatch.end);
  }

  // Collapse excessive blank lines while preserving standard paragraph breaks
  text = text.replace(/\n{3,}/g, '\n\n');

  return text.trim();
}
