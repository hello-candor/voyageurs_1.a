
import DOMPurify from 'dompurify';

/**
 * Sanitizes an HTML string to prevent XSS attacks.
 * Uses DOMPurify to strip dangerous tags and attributes.
 * 
 * @param html - The potentially unsafe HTML string
 * @returns The sanitized HTML string
 */
/**
 * Security: Restrict iframes to trusted sources only.
 */
DOMPurify.addHook('afterSanitizeAttributes', (node) => {
  if (node.tagName === 'IFRAME') {
    const src = node.getAttribute('src') || '';
    if (!src.startsWith('https://www.youtube.com/embed/')) {
      node.removeAttribute('src');
    }
  }
});

export const sanitizeHtml = (html: string): string => {
  return DOMPurify.sanitize(html, {
    ALLOWED_TAGS: [
      'b', 'i', 'em', 'strong', 'a', 'br', 'p', 'span', 'ul', 'li',
      'div', 'h4', 'iframe'
    ],
    ALLOWED_ATTR: [
      'href', 'target', 'rel', 'class',
      'src', 'title', 'allow', 'allowfullscreen'
    ]
  });
};
