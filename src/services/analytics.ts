/**
 * Analytics service using PostHog.
 * Tracks page views, feature usage, and user behavior.
 *
 * Usage:
 *   analytics.track('feature_used', { feature: 'dashboard', plan: 'pro' })
 *   analytics.identify(userId, { email, name, plan })
 */

import { errorService } from './error'

type AnalyticsClient = {
  capture: (event: string, properties?: Record<string, unknown>) => void
  identify: (userId: string, traits?: Record<string, unknown>) => void
  reset: () => void
}

let client: AnalyticsClient | null = null

function getClient(): AnalyticsClient {
  if (client) return client

  const apiKey = process.env.NEXT_PUBLIC_POSTHOG_KEY
  const host = process.env.NEXT_PUBLIC_POSTHOG_HOST || 'https://us.i.posthog.com'

  if (!apiKey) {
    console.warn('[Analytics] PostHog key not configured — analytics disabled')
    // Return a no-op client
    client = {
      capture: () => {},
      identify: () => {},
      reset: () => {},
    }
    return client
  }

  // For real PostHog, import dynamically
  if (typeof window !== 'undefined') {
    import('posthog-js').then((posthog) => {
      posthog.default.init(apiKey, {
        api_host: host,
        capture_pageview: true,
        capture_pageleave: true,
        disable_session_recording: process.env.NODE_ENV === 'development',
      })
    })
  }

  client = {
    capture: (event, properties) => {
      try {
        if (typeof window !== 'undefined') {
          import('posthog-js').then((posthog) => {
            posthog.default.capture(event, properties)
          })
        }
      } catch (err) {
        errorService.captureMessage(`Analytics capture failed: ${event}`, 'warning')
      }
    },
    identify: (userId, traits) => {
      try {
        if (typeof window !== 'undefined') {
          import('posthog-js').then((posthog) => {
            posthog.default.identify(userId, traits)
          })
        }
      } catch (err) {
        errorService.captureMessage(`Analytics identify failed: ${userId}`, 'warning')
      }
    },
    reset: () => {
      try {
        if (typeof window !== 'undefined') {
          import('posthog-js').then((posthog) => {
            posthog.default.reset()
          })
        }
      } catch {
        // ignore
      }
    },
  }

  return client
}

export const analytics = {
  track(event: string, properties?: Record<string, unknown>) {
    getClient().capture(event, {
      ...properties,
      timestamp: new Date().toISOString(),
    })
  },

  identify(userId: string, traits?: Record<string, unknown>) {
    getClient().identify(userId, traits)
  },

  reset() {
    getClient().reset()
  },

  // Predefined events
  pageViewed(page: string) {
    this.track('$pageview', { page })
  },

  featureUsed(feature: string, metadata?: Record<string, unknown>) {
    this.track('feature_used', { feature, ...metadata })
  },

  signUp(userId: string, email: string) {
    this.track('user_signup', { email })
    this.identify(userId, { email })
  },

  signIn(userId: string, email: string, provider: string) {
    this.track('user_signin', { provider })
    this.identify(userId, { email, provider })
  },

  signOut() {
    this.track('user_signout')
    this.reset()
  },
}