import { Request, Response, NextFunction } from "express";

/**
 * Apply Content Security Policy headers to prevent XSS attacks
 */
export function applyCspHeaders(req: Request, res: Response, next: NextFunction) {
  res.setHeader(
    "Content-Security-Policy",
    "default-src 'self'; " +
      "script-src 'self' 'unsafe-inline' 'unsafe-eval'; " +
      "style-src 'self' 'unsafe-inline'; " +
      "img-src 'self' data: https:; " +
      "font-src 'self' data:; " +
      "connect-src 'self' https:; " +
      "frame-ancestors 'none'; " +
      "base-uri 'self'; " +
      "form-action 'self'"
  );

  // Additional security headers
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("X-XSS-Protection", "1; mode=block");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("Permissions-Policy", "geolocation=(), microphone=(), camera=()");

  next();
}

/**
 * Validate that user has accepted invite before accessing protected endpoints
 */
export async function requireInviteAccess(
  req: Request,
  res: Response,
  next: NextFunction
) {
  // This would check if the user's session has been validated with an invite code
  // For now, we rely on the frontend to validate and the backend to verify vote/comment/post operations
  next();
}
