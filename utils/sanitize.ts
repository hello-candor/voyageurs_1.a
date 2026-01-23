
import DOMPurify from 'dompurify';

/**
 * Sanitizes an HTML string to prevent XSS attacks.
 * Uses DOMPurify to strip dangerous tags and attributes.
 *
 * @param html - The potentially unsafe HTML string
 * @returns The sanitized HTML string
 */
// Security: Add a hook to enforce YouTube-only iframes to prevent XSS and clickjacking
DOMPurify.addHook('uponSanitizeElement', (node, data) => {
  if (data.tagName === 'iframe') {
    const src = node.getAttribute('src') || '';
    if (!src.startsWith('https://www.youtube.com/embed/')) {
      // Remove dangerous or untrusted iframe sources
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
      'src', 'width', 'height', 'allow', 'allowfullscreen'
    ]
  });
};
