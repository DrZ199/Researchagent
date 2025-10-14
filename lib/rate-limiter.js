// Simple in-memory rate limiter
const rateLimits = new Map();

export function checkRateLimit(ip, limit, windowMs) {
  const now = Date.now();
  const key = ip;

  if (!rateLimits.has(key)) {
    rateLimits.set(key, { count: 1, resetTime: now + windowMs });
    return { allowed: true, remaining: limit - 1 };
  }

  const record = rateLimits.get(key);

  if (now > record.resetTime) {
    rateLimits.set(key, { count: 1, resetTime: now + windowMs });
    return { allowed: true, remaining: limit - 1 };
  }

  if (record.count >= limit) {
    return { allowed: false, remaining: 0, retryAfter: record.resetTime - now };
  }

  record.count++;
  return { allowed: true, remaining: limit - record.count };
}

// Clean up old entries periodically
setInterval(() => {
  const now = Date.now();
  for (const [key, record] of rateLimits.entries()) {
    if (now > record.resetTime) {
      rateLimits.delete(key);
    }
  }
}, 60000); // Clean every minute
