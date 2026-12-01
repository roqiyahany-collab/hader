const ADMIN_COOKIE_NAME = 'hader_admin_session';
const ADMIN_COOKIE_VALUE = 'authenticated';

/**
 * Returns cookie options for the signed httpOnly admin session cookie.
 * Uses HTTPS-only flag dynamically when behind a TLS proxy (e.g., Railway) or direct HTTPS.
 */
function getAdminCookieOptions(req) {
  const isHttps = Boolean(req.secure || req.headers['x-forwarded-proto'] === 'https');
  return {
    httpOnly: true,
    signed: true,
    sameSite: 'lax',
    secure: isHttps,
    maxAge: 24 * 60 * 60 * 1000 // 24 hours
  };
}

/**
 * Middleware that ensures the incoming request carries a valid signed httpOnly admin session cookie.
 */
function requireAdmin(req, res, next) {
  if (!req.signedCookies || req.signedCookies[ADMIN_COOKIE_NAME] !== ADMIN_COOKIE_VALUE) {
    return res.status(401).json({ message: 'غير مصرح بالوصول. يرجى تسجيل الدخول كأدمن.' });
  }
  return next();
}

module.exports = {
  ADMIN_COOKIE_NAME,
  ADMIN_COOKIE_VALUE,
  getAdminCookieOptions,
  requireAdmin
};
