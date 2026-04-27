/**
 * Sanitize user input to prevent XSS attacks.
 * Escapes HTML special characters.
 */
export function sanitizeInput(input: string): string {
  if (!input) return "";
  
  const htmlEscapeMap: Record<string, string> = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  };

  return input.replace(/[&<>"']/g, (char) => htmlEscapeMap[char] ?? char);
}

/**
 * Validate input length to prevent abuse.
 */
export function validateInputLength(
  input: string,
  maxLength: number
): boolean {
  return !!(input && input.length > 0 && input.length <= maxLength);
}

/**
 * Validate URL format (basic check).
 */
export function validateUrl(url: string): boolean {
  if (!url) return true; // URL is optional
  
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}

export const INPUT_LIMITS = {
  postTitle: 500,
  postBody: 10000,
  commentBody: 5000,
  inviteCode: 32,
};
