import { useState } from 'react'
import { CheckCircle, PaperPlaneTilt } from '@phosphor-icons/react'
import type { Lang } from '../i18n'
import { avatarColor, initials, SOURCE_LABELS, type Review } from '../data/reviews'
import { Stars } from './Stars'

const SOURCE_BADGE: Record<Review['source'], string> = {
  google: 'bg-sky-500/15 text-sky-300 ring-sky-500/30',
  tripadvisor: 'bg-emerald-500/15 text-emerald-300 ring-emerald-500/30',
  yelp: 'bg-rose-500/15 text-rose-300 ring-rose-500/30',
  facebook: 'bg-indigo-500/15 text-indigo-300 ring-indigo-500/30',
}

export function formatMinutes(minutes: number, t: (path: string) => string): string {
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  if (h === 0) return `${m}${t('review.minutesShort')}`
  if (m === 0) return `${h}${t('review.hoursShort')}`
  return `${h}${t('review.hoursShort')} ${m}${t('review.minutesShort')}`
}

export function formatDate(iso: string, lang: Lang): string {
  return new Intl.DateTimeFormat(lang === 'ar' ? 'ar-EG' : 'en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(`${iso}T12:00:00`))
}

export function ReviewCard({
  review,
  lang,
  t,
  onSendReply,
}: {
  review: Review
  lang: Lang
  t: (path: string) => string
  onSendReply: (id: string, text: string) => void
}) {
  const [draft, setDraft] = useState('')
  const [justSent, setJustSent] = useState(false)
  const answered = Boolean(review.reply)

  const send = () => {
    const text = draft.trim()
    if (!text) return
    onSendReply(review.id, text)
    setDraft('')
    setJustSent(true)
    window.setTimeout(() => setJustSent(false), 4000)
  }

  return (
    <article className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-5">
      <div className="flex items-start gap-3">
        <span
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-sm font-bold ${avatarColor(review.name)}`}
          aria-hidden="true"
        >
          {initials(review.name)}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <h3 className="font-semibold text-zinc-50">{review.name}</h3>
            <span
              className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${SOURCE_BADGE[review.source]}`}
            >
              {SOURCE_LABELS[review.source]}
            </span>
            {answered ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-teal-500/15 px-2 py-0.5 text-[11px] font-semibold text-teal-300 ring-1 ring-inset ring-teal-500/30">
                <CheckCircle size={12} weight="fill" />
                {t('review.answered')}
              </span>
            ) : (
              <span className="inline-flex items-center rounded-full bg-amber-500/15 px-2 py-0.5 text-[11px] font-semibold text-amber-300 ring-1 ring-inset ring-amber-500/30">
                {t('review.needsReply')}
              </span>
            )}
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-zinc-400">
            <Stars rating={review.rating} size={13} />
            <span className="font-semibold text-zinc-200">{review.rating}.0</span>
            <span aria-hidden="true">·</span>
            <time dateTime={review.date}>{formatDate(review.date, lang)}</time>
          </div>
        </div>
      </div>

      <p className="mt-3 text-sm leading-relaxed text-zinc-300">{review.text}</p>

      {answered && review.reply ? (
        <div className="mt-4 rounded-xl border border-teal-500/20 bg-teal-500/5 p-3.5">
          <p className="flex flex-wrap items-center gap-x-2 text-xs font-semibold text-teal-300">
            <span>{t('review.yourReply')}</span>
            {typeof review.replyMinutes === 'number' && (
              <span className="font-normal text-teal-400/80">
                · {t('review.repliedIn')} {formatMinutes(review.replyMinutes, t)}
              </span>
            )}
            {justSent && (
              <span className="inline-flex items-center gap-1 rounded-full bg-teal-500/20 px-2 py-0.5 text-[11px] text-teal-200">
                <CheckCircle size={12} weight="fill" />
                {t('review.replySent')}
              </span>
            )}
          </p>
          <p className="mt-1.5 text-sm leading-relaxed text-zinc-300">{review.reply}</p>
        </div>
      ) : (
        <div className="mt-4">
          <label htmlFor={`reply-${review.id}`} className="sr-only">
            {t('review.replyPlaceholder')}
          </label>
          <textarea
            id={`reply-${review.id}`}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            rows={3}
            placeholder={t('review.replyPlaceholder')}
            className="w-full resize-none rounded-xl border border-zinc-700 bg-zinc-950/70 px-3.5 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-500 outline-none focus:border-teal-400/60 focus:ring-2 focus:ring-teal-400/20"
          />
          <div className="mt-2 flex justify-end">
            <button
              type="button"
              onClick={send}
              disabled={!draft.trim()}
              className="inline-flex items-center gap-2 rounded-full bg-teal-500 px-4 py-2 text-sm font-semibold text-zinc-950 transition hover:bg-teal-400 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <PaperPlaneTilt size={16} weight="fill" />
              {t('review.sendReply')}
            </button>
          </div>
        </div>
      )}

    </article>
  )
}
