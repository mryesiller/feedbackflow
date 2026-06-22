/**
 * Centralized error handling service.
 * Integrates with Sentry for production error tracking.
 */

import * as Sentry from '@sentry/nextjs'

export type ErrorSeverity = 'debug' | 'info' | 'warning' | 'error' | 'fatal'

export interface ErrorContext {
  userId?: string
  action?: string
  metadata?: Record<string, unknown>
}

class ErrorService {
  private isInitialized = false

  init() {
    if (this.isInitialized) return
    if (!process.env.NEXT_PUBLIC_SENTRY_DSN) {
      console.warn('[ErrorService] Sentry DSN not configured — errors will only log locally')
      return
    }

    Sentry.init({
      dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
      environment: process.env.NEXT_PUBLIC_APP_ENV || 'development',
      tracesSampleRate: process.env.NODE_ENV === 'production' ? 0.1 : 1.0,
      replaysSessionSampleRate: 0.1,
      replaysOnErrorSampleRate: 1.0,
    })

    this.isInitialized = true
  }

  captureException(error: Error, context?: ErrorContext) {
    if (process.env.NODE_ENV === 'development') {
      console.error('[ErrorService]', error.message, context)
    }

    Sentry.withScope((scope) => {
      if (context?.userId) {
        scope.setUser({ id: context.userId })
      }
      if (context?.action) {
        scope.setTag('action', context.action)
      }
      if (context?.metadata) {
        scope.setExtras(context.metadata)
      }
      Sentry.captureException(error)
    })
  }

  captureMessage(message: string, severity: ErrorSeverity = 'error', context?: ErrorContext) {
    if (process.env.NODE_ENV === 'development') {
      console[severity === 'error' || severity === 'fatal' ? 'error' : 'log'](
        `[ErrorService] ${message}`,
        context
      )
    }

    Sentry.withScope((scope) => {
      scope.setLevel(severity)
      if (context?.userId) {
        scope.setUser({ id: context.userId })
      }
      if (context?.action) {
        scope.setTag('action', context.action)
      }
      if (context?.metadata) {
        scope.setExtras(context.metadata)
      }
      Sentry.captureMessage(message, scope)
    })
  }

  /**
   * Wrap an async function with error tracking.
   * Usage: errorService.wrap('fetchUser', fetchUser)(userId)
   */
  wrap<T extends (...args: unknown[]) => Promise<unknown>>(
    action: string,
    fn: T
  ): (...args: Parameters<T>) => Promise<Awaited<ReturnType<T>>> {
    return async (...args: Parameters<T>): Promise<Awaited<ReturnType<T>>> => {
      try {
        return (await fn(...args)) as Awaited<ReturnType<T>>
      } catch (error) {
        this.captureException(error instanceof Error ? error : new Error(String(error)), {
          action,
          metadata: { args: JSON.stringify(args) },
        })
        throw error
      }
    }
  }
}

export const errorService = new ErrorService()