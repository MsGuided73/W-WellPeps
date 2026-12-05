/**
 * Links the first mention of a treatment in a Learning Center article to that treatment's page.
 *
 * The article text itself is physician-reviewed and stored in Supabase, so it is not edited: the link is
 * added when the page is built, around words the article already uses. Only running text is linked, never
 * a heading, and never text that is already inside a link.
 */

export interface MentionLink {
  /** The words to link, as the article writes them ("oral minoxidil"). Matched whole, in any letter case. */
  phrase: string;
  href: string;
}

export interface LinkedHtml {
  html: string;
  /** The links whose phrase was not found, so the caller can try them on the next block of text. */
  remaining: MentionLink[];
}

const escapeRegExp = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** A phrase as a whole term: not part of a longer word or a hyphenated name. */
const phrasePattern = (phrase: string): RegExp => new RegExp(`(?<![\\w-])${escapeRegExp(phrase)}(?![\\w-])`, 'i');

/** Tags whose text is left alone. */
const SKIP_TAG = /^(a|h[1-6])$/;

/**
 * Wraps the first mention of each phrase in a link. Each phrase is linked once at most; a phrase the HTML
 * does not contain is returned in `remaining`.
 */
export function linkFirstMentions(html: string, links: readonly MentionLink[]): LinkedHtml {
  let remaining = [...links];
  if (remaining.length === 0) return { html, remaining };

  let skipDepth = 0;
  const out = html.split(/(<[^>]+>)/).map((part) => {
    if (part.startsWith('<')) {
      const tag = /^<(\/?)([a-zA-Z][a-zA-Z0-9]*)/.exec(part);
      if (tag && SKIP_TAG.test(tag[2].toLowerCase())) skipDepth = Math.max(0, skipDepth + (tag[1] ? -1 : 1));
      return part;
    }
    if (skipDepth > 0 || !part.trim()) return part;
    return linkInText(part, remaining, (used) => { remaining = remaining.filter((l) => l !== used); });
  });
  return { html: out.join(''), remaining };
}

/** Links, within one run of text, the earliest mention of each phrase still waiting, left to right. */
function linkInText(text: string, links: readonly MentionLink[], markUsed: (link: MentionLink) => void): string {
  const hits = links
    .map((link) => ({ link, match: phrasePattern(link.phrase).exec(text) }))
    .filter((h): h is { link: MentionLink; match: RegExpExecArray } => h.match !== null)
    .sort((a, b) => a.match.index - b.match.index || b.match[0].length - a.match[0].length);

  let result = '';
  let from = 0;
  for (const { link, match } of hits) {
    if (match.index < from) continue; // overlaps a mention already linked; it stays waiting for a later one
    result += `${text.slice(from, match.index)}<a href="${link.href}">${match[0]}</a>`;
    from = match.index + match[0].length;
    markUsed(link);
  }
  return result + text.slice(from);
}
