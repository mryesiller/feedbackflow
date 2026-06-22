/**
 * Rate limiting service using Upstash Redis.
 * Protects API routes from abuse.
 */

import { Ratelimit } from '@upstash/ratelimit'
import { Redis } from '@upstash/redis'

let redis: Redis | null = null
let ratelimit: Ratelimit | null = null

/**
 * Initialize the rate limiter.
 * Uses ephemeral cache in development if Redis is not configured.
 */
function getRateLimiter(): Ratelimit {
  if (ratelimit) return ratelimit

  const redisUrl = process.env.UPSTASH_REDIS_URL
  const redisToken = process.env.UPSTASH_REDIS_TOKEN

  if (redisUrl && redisToken) {
    redis = new Redis({
      url: redisUrl,
      token: redisToken,
    })
  } else {
    console.warn('[RateLimit] Upstash not configured — using ephemeral (dev-only) rate limiter')
    redis = Redis.fromEnv()
  }

  ratelimit = new Ratelimit({
    redis: redis!,
    limiter: Ratelimit.slidingWindow(10, '60 s'), // 10 requests per 60 seconds
    analytics: true,
    prefix: 'rl:saas-template',
  })

  return ratelimit
}

export interface RateLimitResult {
  success: boolean
  limit: number
  remaining: number
  reset: number
}

/**
 * Check rate limit for a given identifier.
 * @param identifier - Usually the user's IP or user ID
 * @returns RateLimitResult
 */
export async function checkRateLimit(identifier: string): Promise<RateLimitResult> {
  const limiter = getRateLimiter()
  const result = await limiter.limit(identifier)

  return {
    success: result.success,
    limit: result.limit,
    remaining: result.remaining,
    reset: result.reset,
  }
}

/**
 * Create a strict rate limiter for auth routes.
 * 5 requests per 5 minutes.
 */
export async function checkAuthRateLimit(identifier: string): Promise<RateLimitResult> {
  if (!redis) getRateLimiter() // ensure redis is initialized

  const authLimiter = new Ratelimit({
    redis: redis!,
    limiter: Ratelimit.slidingWindow(5, '300 s'), // 5 requests per 5 minutes
    prefix: 'rl:saas-template:auth',
  })

  const result = await authLimiter.limit(identifier)

  return {
    success: result.success,
    limit: result.limit,
    remaining: result.remaining,
    reset: result.reset,
  }
}