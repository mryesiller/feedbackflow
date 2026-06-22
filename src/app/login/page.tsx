'use client'

import { useFormStatus } from 'react-dom'
import { signIn, signUp } from './actions'
import { useState } from 'react'

function SubmitButton({ label, variant = 'primary' }: { label: string; variant?: 'primary' | 'secondary' }) {
  const { pending } = useFormStatus()
  return (
    <button
      type="submit"
      disabled={pending}
      className={
        variant === 'primary'
          ? 'w-full rounded-xl bg-indigo-500 px-4 py-3 text-sm font-medium text-white hover:bg-indigo-600 disabled:opacity-50 transition-all shadow-lg shadow-indigo-500/25'
          : 'w-full rounded-xl border border-zinc-700 bg-transparent px-4 py-3 text-sm font-medium text-zinc-300 hover:bg-zinc-800 disabled:opacity-50 transition-all'
      }
    >
      {pending ? 'Loading...' : label}
    </button>
  )
}

export default function LoginPage() {
  const [message, setMessage] = useState('')
  const [isSuccess, setIsSuccess] = useState(false)
  const [isSignUp, setIsSignUp] = useState(false)

  async function handleSignIn(formData: FormData) {
    setMessage('')
    const result = await signIn(formData)
    if (result?.error) {
      setMessage(result.error)
    }
  }

  async function handleSignUp(formData: FormData) {
    setMessage('')
    const result = await signUp(formData)
    if (result?.error) {
      setMessage(result.error)
      setIsSuccess(false)
    } else if (result?.success) {
      setMessage(result.success)
      setIsSuccess(true)
    }
  }

  return (
    <div className="min-h-screen bg-zinc-950 flex">
      {/* Left — Brand */}
      <div className="hidden lg:flex w-1/2 relative overflow-hidden bg-zinc-900 items-center justify-center">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-indigo-500/20 via-transparent to-transparent" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,_var(--tw-gradient-stops))] from-purple-500/10 via-transparent to-transparent" />
        <div className="relative z-10 max-w-md px-12">
          <div className="mb-8">
            <span className="text-5xl">💬</span>
          </div>
          <h1 className="text-4xl font-bold text-white leading-tight mb-4">
            Turn feedback into your{' '}
            <span className="bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">roadmap</span>
          </h1>
          <p className="text-lg text-zinc-400 leading-relaxed">
            Collect user feedback, let them vote on features, and build what actually matters — all in 5 minutes.
          </p>
          <div className="mt-8 flex items-center gap-3 text-sm text-zinc-500">
            <div className="flex -space-x-2">
              {['✓', '✓', '✓'].map((_, i) => (
                <div key={i} className="w-7 h-7 rounded-full border-2 border-zinc-900 bg-zinc-700 flex items-center justify-center text-[10px] text-zinc-300">
                  {i + 1}
                </div>
              ))}
            </div>
            <span>Trusted by 100+ product teams</span>
          </div>
        </div>
      </div>

      {/* Right — Form */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md space-y-8">
          {/* Mobile logo */}
          <div className="lg:hidden text-center">
            <span className="text-4xl">💬</span>
            <h1 className="text-2xl font-bold text-white mt-3">FeedbackFlow</h1>
            <p className="text-sm text-zinc-400 mt-1">Collect feedback, build better products.</p>
          </div>

          {!isSignUp ? (
            <>
              {/* Sign In */}
              <div>
                <h2 className="text-2xl font-bold text-white">Welcome back</h2>
                <p className="mt-1 text-sm text-zinc-400">Sign in to your workspace to continue.</p>
              </div>

              <form action={handleSignIn} className="space-y-5">
                <div>
                  <label className="block text-sm font-medium text-zinc-300 mb-1.5">Email address</label>
                  <input
                    type="email" name="email" required
                    className="w-full rounded-xl border border-zinc-700 bg-zinc-900/50 px-4 py-3 text-sm text-white placeholder:text-zinc-500 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
                    placeholder="you@company.com"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-zinc-300 mb-1.5">Password</label>
                  <input
                    type="password" name="password" required minLength={6}
                    className="w-full rounded-xl border border-zinc-700 bg-zinc-900/50 px-4 py-3 text-sm text-white placeholder:text-zinc-500 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
                    placeholder="••••••••"
                  />
                </div>

                {message && (
                  <div className={`rounded-xl px-4 py-3 text-sm ${isSuccess ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'}`}>
                    {message}
                  </div>
                )}

                <SubmitButton label="Sign In" />
              </form>

              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-zinc-800" />
                </div>
                <div className="relative flex justify-center text-xs">
                  <span className="bg-zinc-950 px-3 text-zinc-500">or</span>
                </div>
              </div>

              <button
                onClick={() => { setIsSignUp(true); setMessage(''); setIsSuccess(false) }}
                className="w-full rounded-xl border border-zinc-700 bg-transparent px-4 py-3 text-sm font-medium text-zinc-300 hover:bg-zinc-800 transition-all"
              >
                Create new account
              </button>
            </>
          ) : (
            <>
              {/* Sign Up */}
              <div>
                <h2 className="text-2xl font-bold text-white">Create your account</h2>
                <p className="mt-1 text-sm text-zinc-400">Start collecting feedback in 5 minutes.</p>
              </div>

              <form action={handleSignUp} className="space-y-5">
                <div>
                  <label className="block text-sm font-medium text-zinc-300 mb-1.5">Email address</label>
                  <input
                    type="email" name="email" required
                    className="w-full rounded-xl border border-zinc-700 bg-zinc-900/50 px-4 py-3 text-sm text-white placeholder:text-zinc-500 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
                    placeholder="you@company.com"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-zinc-300 mb-1.5">Password</label>
                  <input
                    type="password" name="password" required minLength={6}
                    className="w-full rounded-xl border border-zinc-700 bg-zinc-900/50 px-4 py-3 text-sm text-white placeholder:text-zinc-500 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
                    placeholder="Min. 6 characters"
                  />
                </div>

                {message && (
                  <div className={`rounded-xl px-4 py-3 text-sm ${isSuccess ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'}`}>
                    {message}
                  </div>
                )}

                <SubmitButton label="Create Account" />
              </form>

              <p className="text-center text-sm text-zinc-500">
                Already have an account?{' '}
                <button
                  onClick={() => { setIsSignUp(false); setMessage(''); setIsSuccess(false) }}
                  className="font-medium text-indigo-400 hover:text-indigo-300 transition-colors"
                >
                  Sign in
                </button>
              </p>
            </>
          )}

          <p className="text-center text-xs text-zinc-600">
            By continuing, you agree to our Terms of Service and Privacy Policy.
          </p>
        </div>
      </div>
    </div>
  )
}
