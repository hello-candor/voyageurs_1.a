
import DOMPurify from 'dompurify';

/**
 * Sanitizes an HTML string to prevent XSS attacks.
 * Uses DOMPurify to strip dangerous tags and attributes.
 * 
 * @param html - The potentially unsafe HTML string
 * @returns The sanitized HTML string
 */
export const sanitizeHtml = (html: string): string => {
  return DOMPurify.sanitize(html, {
    ALLOWED_TAGS: ['b', 'i', 'em', 'strong', 'a', 'br', 'p', 'span', 'ul', 'li', 'iframe', 'div', 'h4'],
    ALLOWED_ATTR: ['href', 'target', 'rel', 'class', 'src', 'title', 'allow', 'allowfullscreen'],
    // Defense in depth: Ensure iframes only point to trusted domains if possible
  });
};
