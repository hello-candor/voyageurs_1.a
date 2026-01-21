
import DOMPurify from 'dompurify';

/**
 * Add a hook to enforce YouTube-only iframes.
 * This prevents iframe injection attacks from untrusted sources.
 */
DOMPurify.addHook('afterSanitizeAttributes', (node) => {
  if (node.tagName === 'IFRAME') {
    const src = node.getAttribute('src') || '';
    if (!src.startsWith('https://www.youtube.com/embed/')) {
      node.parentNode?.removeChild(node);
    }
  }
});

/**
 * Sanitizes an HTML string to prevent XSS attacks.
 * Uses DOMPurify to strip dangerous tags and attributes.
 * 
 * @param html - The potentially unsafe HTML string
 * @returns The sanitized HTML string
 */
export const sanitizeHtml = (html: string): string => {
  return DOMPurify.sanitize(html, {
    ALLOWED_TAGS: [
      'b', 'i', 'em', 'strong', 'a', 'br', 'p', 'span', 'ul', 'li',
      'div', 'h4', 'iframe'
    ],
    ALLOWED_ATTR: [
      'href', 'target', 'rel', 'class',
      'src', 'title', 'allow', 'allowfullscreen', 'frameborder'
    ]
  }) as string;
};
