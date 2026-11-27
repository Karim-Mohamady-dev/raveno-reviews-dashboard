export type SourceId = 'google' | 'tripadvisor' | 'yelp' | 'facebook'

export interface Review {
  id: string
  name: string
  source: SourceId
  rating: 1 | 2 | 3 | 4 | 5
  date: string // ISO date
  text: string
  /** minutes until the team replied; undefined when still unanswered */
  replyMinutes?: number
  /** the team's canned reply, for already-answered reviews */
  reply?: string
}

/**
 * Full-dataset aggregates. The list below shows the 12 most recent reviews;
 * the headline stats are computed live from these aggregates so the dashboard
 * matches a real account with 161 reviews. Sending a reply increments the
 * answered count and folds the new reply time into the average.
 */
export const TOTAL_REVIEWS = 161

/** star -> count across all 161 reviews: weighted avg = 683 / 161 = 4.24 */
export const DISTRIBUTION: { stars: 1 | 2 | 3 | 4 | 5; count: number }[] = [
  { stars: 5, count: 89 },
  { stars: 4, count: 42 },
  { stars: 3, count: 16 },
  { stars: 2, count: 8 },
  { stars: 1, count: 6 },
]

/** share of all 161 reviews per source (counts sum to 161) */
export const SOURCES: { id: SourceId; label: string; share: number; count: number }[] = [
  { id: 'google', label: 'Google', share: 44, count: 71 },
  { id: 'tripadvisor', label: 'TripAdvisor', share: 22, count: 35 },
  { id: 'yelp', label: 'Yelp', share: 18, count: 29 },
  { id: 'facebook', label: 'Facebook', share: 16, count: 26 },
]

/** 122 of 161 answered = 75.8% -> 76%. Avg first reply 174 min = 2h 54m. */
export const ANSWERED_BASE = 122
export const REPLY_TIME_BASE_MINUTES = 122 * 174
/** a reply sent from this dashboard counts as a quick 15-minute response */
export const NEW_REPLY_MINUTES = 15

export const REVIEWS: Review[] = [
  {
    id: 'r01',
    name: 'Sofia Marchetti',
    source: 'google',
    rating: 5,
    date: '2026-11-26',
    text: 'The flat white here is genuinely the best in the neighbourhood. The staff remembered my order on my second visit and the almond croissant was still warm. I have already told half my office about this place.',
    replyMinutes: 80,
    reply:
      'Thank you so much, Sofia! We are delighted the flat white hit the spot — and we will keep a warm almond croissant ready for your next visit.',
  },
  {
    id: 'r02',
    name: 'James Whitfield',
    source: 'tripadvisor',
    rating: 5,
    date: '2026-11-25',
    text: 'Stumbled in on a rainy Tuesday and stayed for three hours. Fast wifi, plenty of plugs, and nobody rushed us out. The shakshuka is excellent and the playlist was perfect for working.',
  },
  {
    id: 'r03',
    name: 'Amélie Laurent',
    source: 'google',
    rating: 4,
    date: '2026-11-25',
    text: 'Lovely bright space and very friendly team. The matcha latte was a little sweet for my taste, but the pistachio cake more than made up for it. Will be back with friends this weekend.',
    replyMinutes: 185,
    reply:
      'Thank you, Amélie! We have noted the matcha sweetness — ask for it half-sweet next time and we will make it exactly how you like it.',
  },
  {
    id: 'r04',
    name: 'Daniel Okafor',
    source: 'yelp',
    rating: 5,
    date: '2026-11-24',
    text: 'Best avocado toast I have had in years, and the sourdough is baked in-house. Service was quick even at the Saturday brunch rush. This is now my weekend ritual.',
  },
  {
    id: 'r05',
    name: 'Hannah Kim',
    source: 'google',
    rating: 3,
    date: '2026-11-24',
    text: 'Coffee is solid and the interior is beautiful, but the queue at the till moved slowly on Sunday morning and my table was not cleared for a while. Worth a visit, just come early.',
    replyMinutes: 160,
    reply:
      'Thank you for the honest feedback, Hannah. Sunday mornings have been busier than usual — we have added a second till on weekends and will keep the tables clearer.',
  },
  {
    id: 'r06',
    name: 'Lucas Meyer',
    source: 'facebook',
    rating: 5,
    date: '2026-11-23',
    text: 'Brought my parents here for breakfast and they are still talking about it. The garden terrace in the morning sun is something special, and the staff treated my dad like an old friend.',
  },
  {
    id: 'r07',
    name: 'Priya Nair',
    source: 'tripadvisor',
    rating: 4,
    date: '2026-11-23',
    text: 'A calm, beautiful café with real attention to detail — the ceramics, the flowers, the music. Only note: the menu changes often, so the dish I loved last month was gone. Still a favourite.',
    replyMinutes: 250,
    reply:
      'Thank you, Priya! Our seasonal menu does rotate, but if you tell us the dish you miss, the kitchen will happily make it for you on your next visit.',
  },
  {
    id: 'r08',
    name: 'Tom Becker',
    source: 'google',
    rating: 2,
    date: '2026-11-22',
    text: 'Waited 25 minutes for a coffee and a sandwich on a weekday morning. The food was good when it arrived, but the wait was not acceptable for a takeaway order.',
  },
  {
    id: 'r09',
    name: 'Elena Rossi',
    source: 'yelp',
    rating: 5,
    date: '2026-11-22',
    text: 'The cinnamon rolls are dangerous — I came for one coffee and left with a box of four. The barista drew a little heart in my latte. Small touches, big difference.',
    replyMinutes: 65,
    reply:
      'Elena, you made our day! The cinnamon rolls are baked fresh every morning — we will save you a box next time, heart in the latte included.',
  },
  {
    id: 'r10',
    name: 'Marcus Chen',
    source: 'facebook',
    rating: 4,
    date: '2026-11-21',
    text: 'Reliable spot for client meetings — quiet corners, good coffee, and the team never hovers. The new winter menu is strong, especially the spiced hot chocolate.',
    replyMinutes: 135,
    reply:
      'Thank you, Marcus! We are glad the café works well for your meetings — the quiet corner by the window is always yours.',
  },
  {
    id: 'r11',
    name: 'Clara Dubois',
    source: 'google',
    rating: 3,
    date: '2026-11-20',
    text: 'Beautiful place and kind staff, but the music was quite loud for a weekday afternoon and I struggled to hear my friend across the table. Lovely cakes, though.',
    replyMinutes: 330,
    reply:
      'Thank you, Clara — you are right, the afternoon playlist was louder than it should have been. We have turned it down and added a quiet zone at the back.',
  },
  {
    id: 'r12',
    name: 'Omar Haddad',
    source: 'tripadvisor',
    rating: 1,
    date: '2026-11-19',
    text: 'Arrived at 9am to find the café closed despite the sign saying it opens at 8. No note on the door, no update online. I had planned a breakfast meeting here and had to rush elsewhere.',
  },
]

export const SOURCE_LABELS: Record<SourceId, string> = {
  google: 'Google',
  tripadvisor: 'TripAdvisor',
  yelp: 'Yelp',
  facebook: 'Facebook',
}

export function initials(name: string): string {
  return name
    .split(' ')
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()
}

const AVATAR_COLORS = [
  'bg-amber-500/20 text-amber-300',
  'bg-teal-500/20 text-teal-300',
  'bg-rose-500/20 text-rose-300',
  'bg-sky-500/20 text-sky-300',
  'bg-violet-500/20 text-violet-300',
  'bg-emerald-500/20 text-emerald-300',
]

export function avatarColor(name: string): string {
  let hash = 0
  for (let i = 0; i < name.length; i++) hash = (hash * 31 + name.charCodeAt(i)) >>> 0
  return AVATAR_COLORS[hash % AVATAR_COLORS.length]
}
