export default function HomePage() {
  return (
    <main className="min-h-screen bg-zinc-950">
      {/* Nav */}
      <nav className="border-b border-zinc-800">
        <div className="mx-auto max-w-6xl px-6 h-16 flex items-center justify-between">
          <span className="text-lg font-bold text-white">FeedbackFlow</span>
          <div className="flex items-center gap-4">
            <a href="/login" className="text-sm text-zinc-400 hover:text-white transition-colors">Sign In</a>
            <a href="/login" className="rounded-lg bg-indigo-500 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-600 transition-colors">Get Started</a>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="mx-auto max-w-4xl px-6 pt-28 pb-20 text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-zinc-700 bg-zinc-900 px-4 py-1.5 text-xs text-zinc-400 mb-8">
          <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
          Now in Public Beta — Free during launch
        </div>
        <h1 className="text-5xl sm:text-6xl font-bold tracking-tight text-white leading-tight">
          Turn User Feedback Into Your{' '}
          <span className="bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">Roadmap</span>
        </h1>
        <p className="mx-auto mt-6 max-w-xl text-lg text-zinc-400">
          Embed a beautiful feedback widget in 5 minutes. Let users vote on features. Build what actually matters.
        </p>
        <div className="mt-10 flex items-center justify-center gap-4">
          <a href="/login" className="rounded-lg bg-indigo-500 px-6 py-3 text-sm font-medium text-white hover:bg-indigo-600 transition-colors shadow-lg shadow-indigo-500/25">
            Get Started Free →
          </a>
          <a href="/user-c70fc14bd1214fbab1522da466011329" className="rounded-lg border border-zinc-700 px-6 py-3 text-sm font-medium text-zinc-300 hover:bg-zinc-800 transition-colors">
            See Demo
          </a>
        </div>
        <div className="mt-8">
          <code className="inline-block rounded-lg bg-zinc-900 border border-zinc-700 px-5 py-3 text-xs text-zinc-400 font-mono">
            {'<script src="https://feedbackflow.io/widget.js" data-project="my-app"></script>'}
          </code>
        </div>
        <p className="mt-3 text-xs text-zinc-600">One line of code. No dependencies. Works everywhere.</p>
      </section>

      {/* Features */}
      <section className="border-t border-zinc-800 py-24">
        <div className="mx-auto max-w-5xl px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-white">Everything you need</h2>
            <p className="mt-3 text-zinc-400">Collect, prioritize, and ship — all in one place.</p>
          </div>
          <div className="grid gap-8 sm:grid-cols-3">
            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-8 hover:border-zinc-700 transition-colors">
              <div className="w-10 h-10 rounded-xl bg-indigo-500/10 flex items-center justify-center text-xl mb-4">💬</div>
              <h3 className="font-semibold text-white mb-2">Embedded Widget</h3>
              <p className="text-sm text-zinc-400">One script tag. Custom colors. Custom categories. Works on any website.</p>
            </div>
            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-8 hover:border-zinc-700 transition-colors">
              <div className="w-10 h-10 rounded-xl bg-purple-500/10 flex items-center justify-center text-xl mb-4">🗳️</div>
              <h3 className="font-semibold text-white mb-2">User Voting</h3>
              <p className="text-sm text-zinc-400">Users upvote features they want. Build what your customers actually need.</p>
            </div>
            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-8 hover:border-zinc-700 transition-colors">
              <div className="w-10 h-10 rounded-xl bg-green-500/10 flex items-center justify-center text-xl mb-4">📊</div>
              <h3 className="font-semibold text-white mb-2">Public Roadmap</h3>
              <p className="text-sm text-zinc-400">Share a beautiful roadmap page. Show your users what&apos;s coming next.</p>
            </div>
            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-8 hover:border-zinc-700 transition-colors">
              <div className="w-10 h-10 rounded-xl bg-orange-500/10 flex items-center justify-center text-xl mb-4">✉️</div>
              <h3 className="font-semibold text-white mb-2">Email Notifications</h3>
              <p className="text-sm text-zinc-400">Auto-notify users when their requested feature ships. Build trust.</p>
            </div>
            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-8 hover:border-zinc-700 transition-colors">
              <div className="w-10 h-10 rounded-xl bg-pink-500/10 flex items-center justify-center text-xl mb-4">🎨</div>
              <h3 className="font-semibold text-white mb-2">Fully Customizable</h3>
              <p className="text-sm text-zinc-400">Custom colors, categories, positions, languages. Match your brand perfectly.</p>
            </div>
            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-8 hover:border-zinc-700 transition-colors">
              <div className="w-10 h-10 rounded-xl bg-cyan-500/10 flex items-center justify-center text-xl mb-4">🔌</div>
              <h3 className="font-semibold text-white mb-2">API Access</h3>
              <p className="text-sm text-zinc-400">REST API for custom integrations. Webhooks coming soon.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="border-t border-zinc-800 py-24">
        <div className="mx-auto max-w-5xl px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-white">Simple, transparent pricing</h2>
            <p className="mt-3 text-zinc-400">Start free. Upgrade when you grow.</p>
          </div>
          <div className="grid gap-8 sm:grid-cols-3">
            {[
              { name: 'Free', price: '$0', desc: 'For individuals', features: ['100 feedback/month', '1 project', 'Basic widget', 'Public roadmap'] },
              { name: 'Pro', price: '$29', desc: 'For growing teams', features: ['1,000 feedback/month', '5 projects', 'Custom branding', 'Email notifications', 'Roadmap + Changelog', 'CSV Export'], highlight: true },
              { name: 'Team', price: '$79', desc: 'For businesses', features: ['5,000 feedback/month', '20 projects', 'Custom domain', 'Team members', 'Slack integration', 'Priority support'] },
            ].map((plan) => (
              <div key={plan.name} className={`rounded-2xl border p-8 flex flex-col ${plan.highlight ? 'border-indigo-500 bg-indigo-500/5 ring-1 ring-indigo-500' : 'border-zinc-800 bg-zinc-900/50'}`}>
                {plan.highlight && <p className="text-xs font-medium text-indigo-400 mb-3">MOST POPULAR</p>}
                <h3 className="text-xl font-bold text-white">{plan.name}</h3>
                <div className="mt-3 mb-1">
                  <span className="text-4xl font-bold text-white">{plan.price}</span>
                  <span className="text-zinc-400">/month</span>
                </div>
                <p className="text-sm text-zinc-500 mb-6">{plan.desc}</p>
                <ul className="space-y-3 mb-8 flex-1">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-center gap-2 text-sm text-zinc-300">
                      <span className="text-green-400">✓</span> {f}
                    </li>
                  ))}
                </ul>
                <a href="/login" className={`block text-center rounded-lg px-4 py-2.5 text-sm font-medium transition-colors ${plan.highlight ? 'bg-indigo-500 text-white hover:bg-indigo-600' : 'border border-zinc-700 text-zinc-300 hover:bg-zinc-800'}`}>
                  Get Started
                </a>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="border-t border-zinc-800 py-24">
        <div className="mx-auto max-w-3xl px-6 text-center">
          <h2 className="text-3xl font-bold text-white">Ready to build what your users want?</h2>
          <p className="mt-4 text-zinc-400">Join hundreds of product teams using FeedbackFlow to ship what matters.</p>
          <div className="mt-8">
            <a href="/login" className="inline-flex rounded-lg bg-indigo-500 px-8 py-3.5 text-sm font-medium text-white hover:bg-indigo-600 transition-colors shadow-lg shadow-indigo-500/25">
              Start Free — No Credit Card
            </a>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-zinc-800 py-8">
        <div className="mx-auto max-w-6xl px-6 flex items-center justify-between text-sm text-zinc-600">
          <p>© {new Date().getFullYear()} FeedbackFlow. All rights reserved.</p>
          <div className="flex gap-6">
            <a href="/login" className="hover:text-zinc-400 transition-colors">Login</a>
            <a href="/user-c70fc14bd1214fbab1522da466011329" className="hover:text-zinc-400 transition-colors">Demo</a>
          </div>
        </div>
      </footer>
    </main>
  )
}
