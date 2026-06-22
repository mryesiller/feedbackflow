# 🗳️ FeedbackFlow — Planlama Dokümanı

> Kullanıcı geri bildirim widget'ı + roadmap oylama platformu

---

## 📋 İçindekiler
1. [Ürün Vizyonu](#ürün-vizyonu)
2. [Hedef Kitle & Rekabet](#hedef-kitle--rekabet)
3. [Özellikler (MVP → Scale)](#özellikler-mvp--scale)
4. [Veritabanı Tasarımı](#veritabanı-tasarımı)
5. [Mimari](#mimari)
6. [Widget Tasarımı](#widget-tasarımı)
7. [Admin Dashboard](#admin-dashboard)
8. [Public Roadmap](#public-roadmap)
9. [Fiyatlandırma](#fiyatlandırma)
10. [MVP Geliştirme Planı](#mvp-geliştirme-planı)
11. [Launch Stratejisi](#launch-stratejisi)

---

## 🎯 Ürün Vizyonu

**"Her SaaS ürününe 5 dakikada geri bildirim ve roadmap ekle."**

FeedbackFlow, ürün ekiplerinin kullanıcılarından yapılandırılmış geri bildirim toplamasını, bu geri bildirimleri roadmap öğelerine dönüştürmesini ve kullanıcıların oylamasıyla önceliklendirme yapmasını sağlar.

**Temel değer önerisi:**
- 📥 **Tek satır kodla widget** — `<script src="feedbackflow.js"></script>`
- 🗳️ **Kullanıcılar oylar** — Ne istediklerini söylerler
- 📊 **Veriye dayalı roadmap** — Varsayım değil, gerçek talep
- 📧 **Otomatik bildirim** — "Talep ettiğin özellik yayında!"

---

## 🎯 Hedef Kitle & Rekabet

### Hedef Kitle
| Segment | İhtiyaç | Yaklaşım |
|---------|---------|----------|
| **Indie Hacker'lar** | Basit, ücretsiz başlangıç | Free tier → Pro upgrade |
| **Startup'lar (5-50 kişi)** | Kullanıcı odaklı geliştirme | Team planı |
| **KOBİ SaaS'lar** | Yapılandırılmış feedback | Enterprise |

### Rekabet Analizi
| Rakip | Güçlü Yönü | Zayıf Yönü | Fırsatımız |
|-------|-----------|-----------|-----------|
| **Canny.io** | Kurumsal özellikler | Pahalı ($400+/ay), karmaşık | Basit & ucuz |
| **Featurebase** | Güzel UI | Kapalı kaynak, lock-in | Açık API |
| **Nolt.io** | Basit | Geliştirme durdu | Modern stack |
| **Productboard** | Derin analiz | Çok pahalı ($20/seat) | Self-serve |

**Bizim farkımız:** 5 dakikada kurulum, Türkçe/İngilizce, açık API, modern Next.js stack.

---

## 📦 Özellikler (MVP → Scale)

### 🔴 MVP (4 hafta)
```
□ Embeddable widget (tek <script> tag)
□ Feedback gönderme (text + kategori + isteğe bağlı email)
□ Admin dashboard (feedback listesi, durum güncelleme)
□ Basit roadmap board (3 sütun: planned / in progress / done)
□ Email bildirimleri (welcome, status change)
□ Supabase Auth (Google + Email)
□ Temel RLS güvenliği
□ Landing page
```

### 🟡 V2 (2 hafta)
```
□ Oylama sistemi (upvote/downvote)
□ Ekran görüntüsü yükleme (feedback ile)
□ Widget özelleştirme (renk, pozisyon, dil)
□ Çoklu proje desteği
□ CSV export
□ Slack entegrasyonu
```

### 🟢 V3 (2 hafta)
```
□ Public roadmap sayfası (custom domain ile)
□ Yorum sistemi (admin → kullanıcı)
□ Özel domain (CNAME)
□ Webhook'lar
□ Analitik dashboard (en çok oy, trend)
□ Changelog sayfası
```

---

## 🗄️ Veritabanı Tasarımı

```sql
-- Organizasyon (SaaS şirketi)
organizations
  id: uuid PK
  name: text
  slug: text UNIQUE          -- feedbackflow.io/my-saas
  logo_url: text?
  created_at: timestamptz
  updated_at: timestamptz

-- Proje (ürün)
projects
  id: uuid PK
  organization_id: uuid FK
  name: text
  slug: text UNIQUE
  description: text?
  created_at: timestamptz

-- Widget ayarları
widget_settings
  id: uuid PK
  project_id: uuid FK UNIQUE
  primary_color: text DEFAULT '#6366f1'
  position: text DEFAULT 'bottom-right' -- bottom-right, bottom-left
  language: text DEFAULT 'en'
  title: text DEFAULT 'Feedback'
  show_email_field: boolean DEFAULT true
  created_at: timestamptz

-- Geri bildirim
feedback_posts
  id: uuid PK
  project_id: uuid FK
  user_email: text?           -- optional, for notifications
  title: text
  description: text
  category: text              -- bug, feature, improvement, other
  status: text DEFAULT 'open' -- open, under_review, planned, in_progress, completed, closed
  screenshot_url: text?
  votes_count: int DEFAULT 0
  created_at: timestamptz
  updated_at: timestamptz

-- Oylar
votes
  id: uuid PK
  feedback_id: uuid FK
  user_identifier: text       -- fingerprint/anonymous ID
  created_at: timestamptz
  UNIQUE(feedback_id, user_identifier)

-- Yorumlar (admin cevapları)
comments
  id: uuid PK
  feedback_id: uuid FK
  author_id: uuid FK (org member)
  content: text
  is_internal: boolean DEFAULT false
  created_at: timestamptz

-- Organizasyon üyeleri
org_members
  id: uuid PK
  organization_id: uuid FK
  user_id: uuid FK (auth.users)
  role: text DEFAULT 'admin'  -- admin, member
  created_at: timestamptz
```

### RLS Politikaları

```
feedback_posts:
  - SELECT: Anyone can view (public roadmap)
  - INSERT: Anonymous users can create
  - UPDATE: Org members only
  - DELETE: Org admins only

votes:
  - SELECT: Anyone
  - INSERT: Rate limited (1 per feedback per user)
  - DELETE: User's own vote only

widget_settings:
  - SELECT: Public (needed for widget config)
  - UPDATE: Org members only
```

---

## 🏗️ Mimari

```
┌─────────────────────────────────────────────────┐
│              feedbackflow.io                     │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐      │
│  │ Landing  │  │  Admin   │  │  Public  │      │
│  │   Page   │  │Dashboard │  │ Roadmap  │      │
│  └──────────┘  └──────────┘  └──────────┘      │
│        │            │             │              │
│  ┌─────┴────────────┴─────────────┴─────┐       │
│  │          API Layer                    │       │
│  │  (Server Actions + REST)             │       │
│  └─────────────────┬───────────────────┘       │
│                    │                            │
│  ┌─────────────────┴───────────────────┐       │
│  │         Supabase Backend            │       │
│  │  Auth │ DB │ RLS │ Realtime         │       │
│  └─────────────────────────────────────┘       │
└─────────────────────────────────────────────────┘

┌──────────────────────┐
│   Müşterinin SaaS'ı   │
│                       │
│  <script src="https://feedbackflow.io/widget.js"
│          data-project="my-saas"></script>
│                       │
│  ┌─────────────────┐  │
│  │  💬 Feedback    │  │   ← Widget button
│  └─────────────────┘  │
└──────────────────────┘
```

### Widget Mimarisi

```
widget.js (IIFE, ~15KB gzipped)
├── Button render (absolute positioned, sağ alt)
├── Modal açma/kapama (shadow DOM ile izolasyon)
├── Form (title, description, category, email, screenshot)
├── POST → feedbackflow.io/api/feedback
└── Toast bildirimi
```

**Widget özellikleri:**
- Shadow DOM ile CSS izolasyonu (müşteri sitesini bozmaz)
- Lazy loading (sayfa yükleme süresini etkilemez)
- Otomatik proje tanıma (`data-project` attribute)
- Dark/light mode desteği
- Mobile responsive
- 15KB'den küçük

---

## 🎨 Widget Tasarımı

### Görünüm
```
┌─────────────────────────────────────┐
│  💬 Feedback                    ✕   │
├─────────────────────────────────────┤
│                                     │
│  Ne düşünüyorsun?                   │
│  ┌─────────────────────────────┐    │
│  │ Yeni bir özellik...         │    │
│  └─────────────────────────────┘    │
│                                     │
│  Detay (opsiyonel)                  │
│  ┌─────────────────────────────┐    │
│  │ Daha detaylı açıkla...      │    │
│  └─────────────────────────────┘    │
│                                     │
│  Kategori                           │
│  ┌─────────────────────────────┐    │
│  │ 🐛 Bug  │ ✨ Feature  │ 📝 │    │
│  └─────────────────────────────┘    │
│                                     │
│  Email (opsiyonel)                  │
│  ┌─────────────────────────────┐    │
│  │ bildirim almak için         │    │
│  └─────────────────────────────┘    │
│                                     │
│  ┌─────────────────────────────┐    │
│  │     📤 Gönder               │    │
│  └─────────────────────────────┘    │
│                                     │
│  ─────────────────────────────      │
│  🔥 234 oy · Yeni özellik: API      │
│  🔥 189 oy · Karanlık mod           │
│  📊 Roadmap'i Gör →                 │
└─────────────────────────────────────┘
```

---

## 📊 Admin Dashboard

### Sayfalar
```
/admin
├── /overview        — Özet (feedback sayısı, trend, yeni)
├── /feedback        — Tüm feedback'ler (tablo, filtre, arama)
├── /roadmap         — Drag-drop board (Kanban)
├── /settings        — Widget ayarları, proje ayarları
├── /team            — Ekip üyeleri yönetimi
└── /billing         — Plan, fatura (Stripe)
```

### Feedback Tablosu
```
┌──────────────────────────────────────────────────────────┐
│  🔍 Ara...  │ Kategori ▼ │ Durum ▼ │ Tarih ▼ │ Export │
├──────────┬─────────┬────────┬───────┬──────┬────────────┤
│ Başlık   │ Kat.    │ Durum  │ Oy    │ Tar. │ İşlem      │
├──────────┼─────────┼────────┼───────┼──────┼────────────┤
│ Dark mod │ Feature │ Planned│ 🔥234 │ 2sa  │ Gör →      │
│ Bug fix  │ Bug     │ Review │  +45  │ 5sa  │ Gör →      │
└──────────┴─────────┴────────┴───────┴──────┴────────────┘
```

### Roadmap Board (Kanban)
```
┌──────────────┐  ┌──────────────┐  ┌──────────────┐
│ 📋 Planned   │  │ 🚧 In Prog.  │  │ ✅ Done      │
├──────────────┤  ├──────────────┤  ├──────────────┤
│ Dark mode    │  │ API V2       │  │ Login fix    │
│ 🔥234 oy     │  │ 🔥189 oy     │  │ 🔥121 oy     │
│ → Detay      │  │ → Detay      │  │ → Detay      │
│──────────────│  │──────────────│  │──────────────│
│ Export CSV   │  │              │  │              │
│  +67 oy      │  │              │  │              │
│ → Detay      │  │              │  │              │
└──────────────┘  └──────────────┘  └──────────────┘
```

---

## 🌐 Public Roadmap

```
feedbackflow.io/my-saas
┌────────────────────────────────────────────┐
│  My SaaS — Roadmap                         │
│  Ne inşa ediyoruz, sırada ne var?          │
├────────────────────────────────────────────┤
│  ┌──────────────────────────────────────┐  │
│  │ 🚧 In Progress                       │  │
│  │ ┌──────────────────────────────────┐ │  │
│  │ │ API V2 — 🔥189 oy              │ │  │
│  │ │ Yeni REST endpoint'ler...       │ │  │
│  │ └──────────────────────────────────┘ │  │
│  └──────────────────────────────────────┘  │
│  ┌──────────────────────────────────────┐  │
│  │ 📋 Planned                           │  │
│  │ ┌──────────────────────────────────┐ │  │
│  │ │ Dark Mode — 🔥234 oy  [Oy Ver]  │ │  │
│  │ └──────────────────────────────────┘ │  │
│  │ ┌──────────────────────────────────┐ │  │
│  │ │ CSV Export — +67 oy   [Oy Ver]  │ │  │
│  │ └──────────────────────────────────┘ │  │
│  └──────────────────────────────────────┘  │
│  ┌──────────────────────────────────────┐  │
│  │ ✅ Completed                         │  │
│  │ ┌──────────────────────────────────┐ │  │
│  │ │ Login Fix — Tamamlandı ✓        │ │  │
│  │ └──────────────────────────────────┘ │  │
│  └──────────────────────────────────────┘  │
│                                            │
│  ┌──────────────────────────────────────┐  │
│  │ 💬 Geri bildirim ver                 │  │
│  └──────────────────────────────────────┘  │
│         Powered by FeedbackFlow            │
└────────────────────────────────────────────┘
```

---

## 💰 Fiyatlandırma

| | Free | Pro | Team | Enterprise |
|---|------|-----|------|------------|
| **Fiyat** | $0 | **$29/ay** | **$79/ay** | $199/ay |
| Feedback/ay | 100 | 1,000 | 5,000 | Sınırsız |
| Proje | 1 | 5 | 20 | Sınırsız |
| Ekip üyesi | 1 | 3 | 10 | Sınırsız |
| Widget özelleştirme | ❌ | ✅ | ✅ | ✅ |
| Public roadmap | ❌ | ✅ | ✅ | ✅ |
| Email bildirimi | ❌ | ✅ | ✅ | ✅ |
| Custom domain | ❌ | ❌ | ✅ | ✅ |
| CSV Export | ❌ | ✅ | ✅ | ✅ |
| API erişimi | ❌ | ❌ | ❌ | ✅ |
| SSO | ❌ | ❌ | ❌ | ✅ |
| Slack entegrasyonu | ❌ | ❌ | ✅ | ✅ |

---

## 📅 MVP Geliştirme Planı (4 Hafta)

### Hafta 1 — Temel Altyapı
```
□ Proje scaffolding (feedbackflow workspace)
□ Supabase projesi + DB şeması
  □ organizations, projects, widget_settings tabloları
  □ feedback_posts, votes, comments tabloları
  □ RLS politikaları
□ Auth sistemi (Supabase Auth)
  □ Email + Google OAuth
  □ Auth callback + proxy
□ Layout + navigation (shadcn/ui)
□ Landing page (hero, features, pricing, CTA)
```

### Hafta 2 — Widget + Feedback Toplama
```
□ Widget.js geliştirme
  □ Shadow DOM ile izole render
  □ Feedback form (title, description, category, email)
  □ Toast notification
  □ Dark/light mode
  □ Mobile responsive
□ Feedback API endpoint
  □ POST /api/feedback (rate limited)
  □ GET /api/feedback/:project_id
□ Admin dashboard
  □ Feedback listesi (tablo, filtre)
  □ Durum güncelleme (dropdown)
  □ Basit istatistikler
```

### Hafta 3 — Roadmap + Oylama
```
□ Oylama sistemi
  □ Upvote/downvote (anonim, fingerprint based)
  □ Rate limiting (1 oy/feedback/kullanıcı)
□ Roadmap board (Kanban)
  □ Sürükle-bırak (drag & drop)
  □ Sütunlar arası taşıma
  □ Status badge'ler
□ Public roadmap sayfası
  □ projects/:slug roadmap görüntüleme
  □ Oylama (public)
  □ Geri bildirim gönderme (public)
```

### Hafta 4 — Email + Polish
```
□ Email entegrasyonu (Resend)
  □ Welcome email (yeni organizasyon)
  □ Status change notification
  □ Weekly digest (opsiyonel)
□ Widget özelleştirme ayarları
  □ Renk, pozisyon, dil, başlık
□ Settings sayfası
□ Error tracking (Sentry) doğrulama
□ Analytics (PostHog) event tracking
□ SEO meta tags
□ Vercel production deploy
□ Product Hunt hazırlığı
```

---

## 🚀 Launch Stratejisi

### Launch Öncesi (Hafta 4)
```
□ Demo videosu (2 dk, Loom)
□ Landing page A/B test
□ 3 beta kullanıcısı bul
□ Product Hunt sayfası hazırla
□ Twitter/X thread hazırla
□ Indie Hackers post hazırla
```

### Launch Günü
```
□ Product Hunt launch
□ Twitter/X duyurusu
□ Indie Hackers post
□ Reddit r/SaaS, r/indiehackers, r/webdev
□ LinkedIn post
□ Email listesine duyuru
```

### Launch Sonrası (İlk 30 gün)
```
□ Kullanıcı feedback'lerine göre hızlı iterasyon
□ İlk 100 kullanıcıya özel fiyat
□ SEO içerik üretimi (blog)
□ Affiliate programı başlat
□ Integration marketplace duyurusu
```

---

## 🎯 Başarı Metrikleri

| Metrik | 30 Gün | 90 Gün | 180 Gün |
|--------|--------|--------|---------|
| Kayıtlı organizasyon | 50 | 200 | 500 |
| Widget yükleme | 30 | 150 | 400 |
| Feedback gönderimi | 500 | 3,000 | 10,000 |
| MRR | $100 | $1,000 | $5,000 |
| Churn | <5% | <5% | <5% |

---

## 📁 Önerilen Proje Yapısı

```
projects/feedbackflow/
├── src/
│   ├── app/
│   │   ├── (marketing)/          ← Landing page
│   │   │   ├── page.tsx
│   │   │   ├── pricing/
│   │   │   └── layout.tsx
│   │   ├── (auth)/               ← Login/Signup
│   │   │   ├── login/
│   │   │   └── callback/
│   │   ├── (dashboard)/          ← Admin panel
│   │   │   ├── overview/
│   │   │   ├── feedback/
│   │   │   ├── roadmap/
│   │   │   ├── settings/
│   │   │   └── team/
│   │   ├── (public)/             ← Public roadmap
│   │   │   └── [slug]/
│   │   │       └── page.tsx
│   │   ├── api/
│   │   │   ├── feedback/
│   │   │   │   └── route.ts
│   │   │   ├── votes/
│   │   │   │   └── route.ts
│   │   │   └── widget/
│   │   │       └── route.ts
│   │   └── widget/
│   │       └── route.ts          ← Widget.js serve
│   ├── components/
│   │   ├── landing/              ← Hero, Features, Pricing
│   │   ├── dashboard/            ← FeedbackTable, RoadmapBoard
│   │   ├── widget/               ← FeedbackButton, FeedbackModal
│   │   └── ui/                   ← shadcn/ui
│   ├── services/                 ← (saas-template'ten)
│   ├── lib/
│   │   ├── supabase/
│   │   ├── widget/               ← Widget builder
│   │   └── utils.ts
│   └── hooks/
│       ├── use-feedback.ts
│       ├── use-votes.ts
│       └── use-organization.ts
├── public/
│   └── widget.js                 ← Derlenmiş widget
├── supabase/
│   ├── migrations/
│   └── schemas/
└── .env.local
```

---

## ⚡ Sonraki Adım

Plan onaylandıktan sonra:
1. `projects/feedbackflow` workspace'i oluştur
2. Supabase projesi aç
3. DB şemasını migrate et
4. Hafta 1 geliştirmeye başla

Devam edelim mi? 🚀
