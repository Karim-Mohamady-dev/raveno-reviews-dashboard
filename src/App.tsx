import { useEffect, useMemo, useState } from 'react'
import {
  Bell,
  ChartBar,
  Clock,
  GearSix,
  GlobeHemisphereWest,
  MagnifyingGlass,
  Sparkle,
  SquaresFour,
  Star,
  Tray,
  XCircle,
} from '@phosphor-icons/react'
import { detectLang, useDict, type Lang } from './i18n'
import {
  ANSWERED_BASE,
  DISTRIBUTION,
  NEW_REPLY_MINUTES,
  REPLY_TIME_BASE_MINUTES,
  REVIEWS,
  SOURCES,
  TOTAL_REVIEWS,
  type SourceId,
} from './data/reviews'
import { Stars } from './components/Stars'
import { formatMinutes, ReviewCard } from './components/ReviewCard'

const REPLIES_KEY = 'raveno-replies'
const LANG_KEY = 'raveno-lang'

function loadReplies(): Record<string, string> {
  try {
    const raw = localStorage.getItem(REPLIES_KEY)
    if (!raw) return {}
    const parsed: unknown = JSON.parse(raw)
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, string>) : {}
  } catch {
    return {}
  }
}

type StatusFilter = 'all' | 'needs' | 'answered'

export default function App() {
  const [lang, setLang] = useState<Lang>(() => detectLang())
  const { t } = useDict(lang)

  const [replies, setReplies] = useState<Record<string, string>>(loadReplies)
  const [starFilter, setStarFilter] = useState(0)
  const [sourceFilter, setSourceFilter] = useState<'all' | SourceId>('all')
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all')
  const [query, setQuery] = useState('')
  const [activeNav, setActiveNav] = useState('dashboard')

  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
    try {
      localStorage.setItem(LANG_KEY, lang)
    } catch {
      // storage unavailable
    }
  }, [lang])

  // Resolve stored replies onto the demo reviews (replies persist in localStorage)
  const resolved = useMemo(
    () =>
      REVIEWS.map((r) => {
        const stored = replies[r.id]
        if (r.reply || !stored) return r
        return { ...r, reply: stored, replyMinutes: NEW_REPLY_MINUTES }
      }),
    [replies],
  )

  // Live stats — every number below is computed from data, not hard-coded
  const newRepliesCount = useMemo(
    () =>
      Object.keys(replies).filter((id) => {
        const original = REVIEWS.find((r) => r.id === id)
        return original && !original.reply
      }).length,
    [replies],
  )
  const answeredCount = ANSWERED_BASE + newRepliesCount
  const answeredPct = Math.round((answeredCount / TOTAL_REVIEWS) * 100)
  const needsReplyCount = TOTAL_REVIEWS - answeredCount
  const avgRating =
    DISTRIBUTION.reduce((sum, d) => sum + d.stars * d.count, 0) / TOTAL_REVIEWS
  const avgReplyMinutes = Math.round(
    (REPLY_TIME_BASE_MINUTES + newRepliesCount * NEW_REPLY_MINUTES) /
      (ANSWERED_BASE + newRepliesCount),
  )

  const sendReply = (id: string, text: string) => {
    setReplies((prev) => {
      const next = { ...prev, [id]: text }
      try {
        localStorage.setItem(REPLIES_KEY, JSON.stringify(next))
      } catch {
        // storage unavailable — reply still shows for this session
      }
      return next
    })
  }

  // Filters combine: star + source + status + search, unanswered first
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return resolved
      .filter((r) => (starFilter === 0 ? true : r.rating === starFilter))
      .filter((r) => (sourceFilter === 'all' ? true : r.source === sourceFilter))
      .filter((r) =>
        statusFilter === 'all'
          ? true
          : statusFilter === 'needs'
            ? !r.reply
            : Boolean(r.reply),
      )
      .filter((r) =>
        q === '' ? true : `${r.name} ${r.text}`.toLowerCase().includes(q),
      )
      .sort(
        (a, b) =>
          Number(Boolean(a.reply)) - Number(Boolean(b.reply)) ||
          b.date.localeCompare(a.date),
      )
  }, [resolved, starFilter, sourceFilter, statusFilter, query])

  const filtersActive =
    starFilter !== 0 || sourceFilter !== 'all' || statusFilter !== 'all' || query.trim() !== ''

  const clearFilters = () => {
    setStarFilter(0)
    setSourceFilter('all')
    setStatusFilter('all')
    setQuery('')
  }

  const today = new Intl.DateTimeFormat(lang === 'ar' ? 'ar-EG' : 'en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date())

  const navItems = [
    { id: 'dashboard', label: t('nav.dashboard'), icon: SquaresFour },
    { id: 'reviews', label: t('nav.reviews'), icon: Star },
    { id: 'inbox', label: t('nav.inbox'), icon: Tray },
    { id: 'sources', label: t('nav.sources'), icon: GlobeHemisphereWest },
    { id: 'settings', label: t('nav.settings'), icon: GearSix },
  ]

  const chip = (active: boolean) =>
    `rounded-full px-3 py-1.5 text-xs font-semibold transition ${
      active
        ? 'bg-amber-400 text-zinc-950'
        : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'
    }`

  return (
    <div className="min-h-screen bg-zinc-950 font-sans text-zinc-100">
      <div className="mx-auto flex max-w-7xl">
        {/* Sidebar */}
        <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-e border-zinc-800/80 px-4 py-6 md:flex">
          <div className="flex items-center gap-2.5 px-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-400 text-zinc-950">
              <Star size={20} weight="fill" />
            </span>
            <div>
              <p className="text-lg font-extrabold leading-none tracking-tight">{t('app.name')}</p>
              <p className="mt-1 text-[11px] text-zinc-500">{t('app.tagline')}</p>
            </div>
          </div>

          <nav className="mt-8 space-y-1" aria-label="Main navigation">
            {navItems.map((item) => {
              const Icon = item.icon
              const active = activeNav === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveNav(item.id)}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                    active
                      ? 'bg-zinc-800 text-zinc-50'
                      : 'text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200'
                  }`}
                >
                  <Icon size={19} weight={active ? 'fill' : 'regular'} />
                  {item.label}
                  {active && <span className="ms-auto h-2 w-2 rounded-full bg-amber-400" />}
                </button>
              )
            })}
          </nav>

          <div className="mt-auto space-y-3">
            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                {t('nav.workspace')}
              </p>
              <p className="mt-1.5 text-sm font-semibold text-zinc-100">
                {t('nav.workspaceName')}
              </p>
              <span className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-teal-500/15 px-2.5 py-1 text-[11px] font-semibold text-teal-300 ring-1 ring-inset ring-teal-500/30">
                <Sparkle size={12} weight="fill" />
                {t('nav.pro')}
              </span>
            </div>
            <div className="flex items-center gap-3 px-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-amber-500/20 text-sm font-bold text-amber-300">
                O
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">Odile</p>
                <p className="truncate text-xs text-zinc-500">odile@cafe.example</p>
              </div>
            </div>
          </div>
        </aside>

        {/* Main */}
        <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {/* Header */}
          <header className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight text-zinc-50 sm:text-3xl">
                {t('header.greeting')}
              </h1>
              <p className="mt-1 text-sm text-zinc-400">
                {today} · {t('header.subtitle')}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                className="relative flex h-10 w-10 items-center justify-center rounded-full border border-zinc-800 bg-zinc-900 text-zinc-300 transition hover:text-zinc-100"
                aria-label="Notifications"
              >
                <Bell size={19} />
                <span className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-amber-400" />
              </button>
              <button
                type="button"
                onClick={() => setLang(lang === 'en' ? 'ar' : 'en')}
                className="flex h-10 items-center gap-1.5 rounded-full border border-zinc-800 bg-zinc-900 px-3.5 text-sm font-semibold text-zinc-200 transition hover:border-zinc-600"
              >
                <GlobeHemisphereWest size={17} />
                {lang === 'en' ? 'عربي' : 'English'}
              </button>
            </div>
          </header>

          {/* Stats row — all values computed live from the reviews data */}
          <section className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4" aria-label="Review statistics">
            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-5">
              <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-500">
                <Star size={14} weight="fill" className="text-amber-400" />
                {t('stats.avgRating')}
              </p>
              <p className="mt-3 flex items-end gap-2">
                <span className="text-3xl font-extrabold leading-none text-zinc-50">
                  {avgRating.toFixed(2)}
                </span>
                <span className="pb-0.5 text-sm text-zinc-500">/ 5</span>
              </p>
              <div className="mt-2.5">
                <Stars rating={Math.round(avgRating)} size={15} />
              </div>
              <p className="mt-2 text-xs text-zinc-500">{t('stats.avgRatingSub')}</p>
            </div>

            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-5">
              <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-500">
                <ChartBar size={14} className="text-teal-400" />
                {t('stats.totalReviews')}
              </p>
              <p className="mt-3 text-3xl font-extrabold leading-none text-zinc-50">
                {TOTAL_REVIEWS}
              </p>
              <p className="mt-2.5 text-xs text-zinc-500">{t('stats.totalReviewsSub')}</p>
              <p className="mt-1 text-xs font-semibold text-teal-300">
                {needsReplyCount} {t('stats.needsReply')}
              </p>
            </div>

            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-5">
              <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-500">
                <Tray size={14} className="text-teal-400" />
                {t('stats.answered')}
              </p>
              <p className="mt-3 text-3xl font-extrabold leading-none text-zinc-50">
                {answeredPct}%
              </p>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-zinc-800">
                <div
                  className="h-full rounded-full bg-teal-400 transition-all duration-500"
                  style={{ width: `${answeredPct}%` }}
                />
              </div>
              <p className="mt-2 text-xs text-zinc-500">
                {answeredCount} {t('filters.of')} {TOTAL_REVIEWS} · {t('stats.answeredSub')}
              </p>
            </div>

            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-5">
              <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-500">
                <Clock size={14} className="text-amber-400" />
                {t('stats.replyTime')}
              </p>
              <p className="mt-3 text-3xl font-extrabold leading-none text-zinc-50">
                {formatMinutes(avgReplyMinutes, t)}
              </p>
              <p className="mt-2.5 text-xs text-zinc-500">{t('stats.replyTimeSub')}</p>
              <p className="mt-1 text-xs font-semibold text-amber-300">
                {t('stats.needsReplySub')}
              </p>
            </div>
          </section>

          <div className="mt-6 grid gap-6 lg:grid-cols-3">
            {/* Left column: distribution + sources */}
            <div className="space-y-6 lg:col-span-1">
              <section className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-5">
                <h2 className="text-base font-bold text-zinc-50">{t('distribution.title')}</h2>
                <p className="mt-0.5 text-xs text-zinc-500">{t('distribution.subtitle')}</p>
                <div className="mt-4 space-y-2.5">
                  {DISTRIBUTION.map((d) => {
                    const pct = Math.round((d.count / TOTAL_REVIEWS) * 100)
                    const active = starFilter === d.stars
                    return (
                      <button
                        key={d.stars}
                        type="button"
                        onClick={() => setStarFilter(active ? 0 : d.stars)}
                        aria-pressed={active}
                        className={`flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-start transition ${
                          active ? 'bg-amber-400/10 ring-1 ring-amber-400/50' : 'hover:bg-zinc-800/70'
                        }`}
                      >
                        <span className="flex w-10 shrink-0 items-center gap-1 text-sm font-semibold text-zinc-100">
                          {d.stars}
                          <Star size={13} weight="fill" className="text-amber-400" />
                        </span>
                        <span className="h-2.5 flex-1 overflow-hidden rounded-full bg-zinc-800">
                          <span
                            className={`block h-full rounded-full ${active ? 'bg-amber-400' : 'bg-amber-400/70'}`}
                            style={{ width: `${pct}%` }}
                          />
                        </span>
                        <span className="w-16 shrink-0 text-end text-xs text-zinc-400">
                          <span className="font-semibold text-zinc-200">{d.count}</span> · {pct}%
                        </span>
                      </button>
                    )
                  })}
                </div>
                <p className="mt-3 text-xs text-zinc-500">
                  {TOTAL_REVIEWS} {t('distribution.reviews')}
                </p>
              </section>

              <section className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-5">
                <h2 className="text-base font-bold text-zinc-50">{t('sources.title')}</h2>
                <p className="mt-0.5 text-xs text-zinc-500">{t('sources.subtitle')}</p>
                <div className="mt-4 space-y-2.5">
                  {SOURCES.map((s) => {
                    const active = sourceFilter === s.id
                    return (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => setSourceFilter(active ? 'all' : s.id)}
                        aria-pressed={active}
                        className={`flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-start transition ${
                          active ? 'bg-teal-400/10 ring-1 ring-teal-400/50' : 'hover:bg-zinc-800/70'
                        }`}
                      >
                        <span className="w-24 shrink-0 text-sm font-semibold text-zinc-100">
                          {s.label}
                        </span>
                        <span className="h-2.5 flex-1 overflow-hidden rounded-full bg-zinc-800">
                          <span
                            className="block h-full rounded-full bg-teal-400/80"
                            style={{ width: `${s.share}%` }}
                          />
                        </span>
                        <span className="w-16 shrink-0 text-end text-xs text-zinc-400">
                          <span className="font-semibold text-zinc-200">{s.count}</span> · {s.share}%
                        </span>
                      </button>
                    )
                  })}
                </div>
                <p className="mt-3 text-xs text-zinc-500">
                  {TOTAL_REVIEWS} {t('sources.share')}
                </p>
              </section>
            </div>

            {/* Right column: filters + review list */}
            <div className="lg:col-span-2">
              <section className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-base font-bold text-zinc-50">{t('filters.title')}</h2>
                  <p className="text-xs text-zinc-400">
                    {t('filters.showing')} {filtered.length} {t('filters.of')} {resolved.length}{' '}
                    {t('filters.reviewsCount')}
                  </p>
                </div>

                <div className="relative mt-4">
                  <MagnifyingGlass
                    size={17}
                    className="pointer-events-none absolute start-3.5 top-1/2 -translate-y-1/2 text-zinc-500"
                  />
                  <label htmlFor="review-search" className="sr-only">
                    {t('filters.searchPlaceholder')}
                  </label>
                  <input
                    id="review-search"
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={t('filters.searchPlaceholder')}
                    className="w-full rounded-xl border border-zinc-700 bg-zinc-950/70 py-2.5 pe-4 ps-10 text-sm text-zinc-100 placeholder:text-zinc-500 outline-none focus:border-teal-400/60 focus:ring-2 focus:ring-teal-400/20"
                  />
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-2" role="group" aria-label={t('filters.rating')}>
                  <span className="me-1 text-xs font-semibold uppercase tracking-wider text-zinc-500">
                    {t('filters.rating')}
                  </span>
                  <button type="button" onClick={() => setStarFilter(0)} className={chip(starFilter === 0)}>
                    {t('filters.all')}
                  </button>
                  {[5, 4, 3, 2, 1].map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setStarFilter(starFilter === s ? 0 : s)}
                      className={chip(starFilter === s)}
                    >
                      {s} ★
                    </button>
                  ))}
                </div>

                <div className="mt-2.5 flex flex-wrap items-center gap-2" role="group" aria-label={t('filters.source')}>
                  <span className="me-1 text-xs font-semibold uppercase tracking-wider text-zinc-500">
                    {t('filters.source')}
                  </span>
                  <button
                    type="button"
                    onClick={() => setSourceFilter('all')}
                    className={chip(sourceFilter === 'all')}
                  >
                    {t('filters.all')}
                  </button>
                  {SOURCES.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setSourceFilter(sourceFilter === s.id ? 'all' : s.id)}
                      className={chip(sourceFilter === s.id)}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>

                <div className="mt-2.5 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setStatusFilter('all')}
                    className={chip(statusFilter === 'all')}
                  >
                    {t('filters.all')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setStatusFilter('needs')}
                    className={chip(statusFilter === 'needs')}
                  >
                    {t('filters.needsReply')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setStatusFilter('answered')}
                    className={chip(statusFilter === 'answered')}
                  >
                    {t('filters.answered')}
                  </button>
                  {filtersActive && (
                    <button
                      type="button"
                      onClick={clearFilters}
                      className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold text-rose-300 transition hover:bg-rose-500/10"
                    >
                      <XCircle size={15} />
                      {t('filters.clear')}
                    </button>
                  )}
                </div>
              </section>

              <div className="mt-4 space-y-4">
                {filtered.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-zinc-700 bg-zinc-900/40 p-10 text-center">
                    <p className="text-base font-semibold text-zinc-100">{t('empty.title')}</p>
                    <p className="mt-1 text-sm text-zinc-400">{t('empty.body')}</p>
                    <button
                      type="button"
                      onClick={clearFilters}
                      className="mt-4 rounded-full bg-amber-400 px-4 py-2 text-sm font-semibold text-zinc-950 transition hover:bg-amber-300"
                    >
                      {t('empty.clear')}
                    </button>
                  </div>
                ) : (
                  filtered.map((review) => (
                    <ReviewCard
                      key={review.id}
                      review={review}
                      lang={lang}
                      t={t}
                      onSendReply={sendReply}
                    />
                  ))
                )}
              </div>
            </div>
          </div>

          <footer className="mt-10 border-t border-zinc-800/80 pt-5 pb-2 text-center">
            <p className="text-xs text-zinc-500">{t('footer.demo')}</p>
            <p className="mt-1 text-xs text-zinc-600">{t('footer.madeWith')}</p>
          </footer>
        </main>
      </div>
    </div>
  )
}
