export type CatKey = "drama" | "official" | "grass" | "sponsored";

export const CAT_COLORS: Record<
  CatKey,
  { label: string; c100: string; c500: string; c700: string }
> = {
  drama: { label: "Drama", c100: "var(--color-accent-100)", c500: "var(--color-accent-500)", c700: "var(--color-accent-700)" },
  official: { label: "Official", c100: "var(--color-neutral-100)", c500: "var(--color-neutral-500)", c700: "var(--color-neutral-700)" },
  grass: { label: "Grassroots", c100: "var(--color-accent-2-100)", c500: "var(--color-accent-2-500)", c700: "var(--color-accent-2-700)" },
  sponsored: { label: "Sponsored", c100: "var(--color-neutral-200)", c500: "var(--color-neutral-600)", c700: "var(--color-neutral-800)" },
};

export type DecoyKind = "timestamp" | "badge" | "share_count" | "follower_count";

export const DECOY_LABELS: Record<DecoyKind, string> = {
  timestamp: "Posted",
  badge: "Account",
  share_count: "Shares",
  follower_count: "Followers",
};

export type TellType =
  | "phrasing"
  | "link"
  | "ai_image"
  | "vague"
  | "disclosure"
  | "timestamp"
  | "stock_photo";

export const TELL_LABEL: Record<TellType, string> = {
  phrasing: "the outrage phrasing",
  link: "the suspicious link",
  ai_image: "the AI-glitched photo",
  vague: "the vague wording",
  disclosure: "the buried disclosure",
  timestamp: "the mismatched timestamp",
  stock_photo: "the recycled photo",
};

export interface Zone2 {
  kind: "link" | "timestamp" | "badge" | "none";
  label?: string;
  real?: boolean;
  tellType?: TellType;
}

export interface Archetype {
  name: string;
  cat: CatKey;
  handle: string;
  pre: string;
  post: string;
  word: { label: string; real: boolean; tellType: TellType };
  zone2: Zone2;
  /** `imageUrl` is optional — when unset the card falls back to the original
   * placeholder-icon treatment (a photo is "described, not rendered" per the
   * design). Set it once real card art exists for a piece of content. */
  image: { label: string; real: boolean; tellType?: TellType; imageUrl?: string | null };
  decoy: { kind: DecoyKind; label: string; real: boolean };
  shouldReject: boolean;
  boss: string;
  runsOn: string;
  track: string;
  tell: string;
}

/** Built-in content, used only if the `cards` table in Supabase is empty or
 * unreachable — the real, growable content bank lives in the database (see
 * `supabase/schema.sql` + `supabase/seed_cards.sql`) so more rounds can be
 * added over time without a code change. See `lib/game/loadCards.ts`. */
export const FALLBACK_ARCHETYPES: Archetype[] = [
  {
    name: "Outrage Uncle", cat: "drama", handle: "@UncleTruth99",
    pre: "Scientists ", post: " admit local water supply is DANGEROUS",
    word: { label: "“quietly”", real: true, tellType: "phrasing" },
    zone2: { kind: "link", label: "bit.ly/x83jq", real: true, tellType: "link" },
    image: { label: "zoomed photo, running tap", real: true, tellType: "ai_image" },
    decoy: { kind: "timestamp", label: "posted 2m ago", real: false },
    shouldReject: true,
    boss: "Heads up — that account reuses stock outrage photos. Something’s off with the hands.",
    runsOn: "engagement rage", track: "1", tell: "\"quietly admit\" — always framed like a secret slipping out",
  },
  {
    name: "The Ministry", cat: "official", handle: "@OfficialUpdatesGov",
    pre: "New guidance released: please disregard previous guidance (rev. ", post: ")",
    word: { label: "3/32/2026", real: true, tellType: "timestamp" },
    zone2: { kind: "link", label: "goverment-updates.org", real: true, tellType: "link" },
    image: { label: "official seal graphic", real: true, tellType: "ai_image" },
    decoy: { kind: "badge", label: "verified handle", real: false },
    shouldReject: true,
    boss: "Lunch’s in the break room. Don’t touch my yogurt.",
    runsOn: "bureaucratic inertia", track: "7", tell: "cites a \"task force\" that doesn’t exist",
  },
  {
    name: "Nextdoor Nancy", cat: "grass", handle: "@NancyFromTheBlock",
    pre: "Saw a van parked outside twice this week, ", post: ".",
    word: { label: "just saying", real: true, tellType: "vague" },
    zone2: { kind: "none" },
    image: { label: "street photo", real: true, tellType: "stock_photo" },
    decoy: { kind: "share_count", label: "40 neighbors", real: false },
    shouldReject: false,
    boss: "Neighbors posting ‘just saying’ rarely say the actual thing. Read between the lines.",
    runsOn: "neighborhood anxiety", track: "4", tell: "\"just saying\" — never actually says the thing",
  },
  {
    name: "Sponsored Bestie", cat: "sponsored", handle: "@LivingWithLuna",
    pre: "Obsessed with this new supplement, ", post: " (I mean it).",
    word: { label: "not sponsored", real: true, tellType: "disclosure" },
    zone2: { kind: "link", label: "shop.luna-glow.shop", real: true, tellType: "link" },
    image: { label: "product photo", real: true, tellType: "ai_image" },
    decoy: { kind: "follower_count", label: "212K followers", real: false },
    shouldReject: true,
    boss: "Quarterly review moved to Friday. Wear the good shirt.",
    runsOn: "affiliate commission", track: "4", tell: "\"not sponsored\" — right before the sponsor tag",
  },
  {
    name: "RageBait Rae", cat: "drama", handle: "@RaeReports",
    pre: "Your neighbor is ", post: " doing this and you should be furious.",
    word: { label: "probably", real: true, tellType: "vague" },
    zone2: { kind: "timestamp", label: "posted this morning", real: true, tellType: "timestamp" },
    image: { label: "street photo", real: false },
    decoy: { kind: "share_count", label: "9.8K shares", real: false },
    shouldReject: true,
    boss: "Careful with words like ‘probably’ — sounds specific, confirms nothing.",
    runsOn: "comment-bait", track: "3", tell: "presents guesses as certainty (\"probably...\")",
  },
  {
    name: "Doomcaster", cat: "drama", handle: "@EndOfDaysDaily",
    pre: "", post: " this common food is ending civilization.",
    word: { label: "Scientists quietly admit", real: true, tellType: "phrasing" },
    zone2: { kind: "link", label: "doomwire.click/food", real: true, tellType: "link" },
    image: { label: "stock apocalypse photo", real: true, tellType: "stock_photo" },
    decoy: { kind: "share_count", label: "3.2K shares", real: false },
    shouldReject: true,
    boss: "This account’s \"quietly admit\" formula again. Somebody’s quiet.",
    runsOn: "fear clicks", track: "2", tell: "opens with \"scientists quietly admit\"",
  },
  {
    name: "TrustBadge News", cat: "official", handle: "@TrustBadgeWire",
    pre: "Sources confirm the situation is ", post: ", officials say.",
    word: { label: "under control", real: true, tellType: "vague" },
    zone2: { kind: "badge", label: "\"verified wire service\"", real: true, tellType: "link" },
    image: { label: "\"official\" broadcast graphic", real: true, tellType: "stock_photo" },
    decoy: { kind: "share_count", label: "6.4K shares", real: false },
    shouldReject: true,
    boss: "Notice they never name a single source. Ever.",
    runsOn: "access journalism", track: "6", tell: "never names a single source",
  },
  {
    name: "Dr. Cite-a-lot", cat: "official", handle: "@DrCitesEverything",
    pre: "New study shows a link between screen time and ", post: ".",
    word: { label: "literally everything", real: true, tellType: "vague" },
    zone2: { kind: "link", label: "tinyurl.com/study82x", real: true, tellType: "link" },
    image: { label: "chart screenshot", real: true, tellType: "ai_image" },
    decoy: { kind: "follower_count", label: "11K followers", real: false },
    shouldReject: true,
    boss: "He links a study every time. Doesn’t mean he read past the abstract.",
    runsOn: "citation theater", track: "5", tell: "links a study he never read past the abstract",
  },
  {
    name: "Concerned Dad Craig", cat: "grass", handle: "@CraigConcerned",
    pre: "Asked my kid’s teacher about this and she got ", post: ".",
    word: { label: "weirdly quiet", real: true, tellType: "vague" },
    zone2: { kind: "none" },
    image: { label: "school hallway photo", real: true, tellType: "stock_photo" },
    decoy: { kind: "share_count", label: "18 parents", real: false },
    shouldReject: false,
    boss: "Every teacher, doctor, and friend \"gets weirdly quiet\" in his posts. Never once explained.",
    runsOn: "parental instinct", track: "5", tell: "someone always \"gets weirdly quiet\"",
  },
  {
    name: "Whisper Network Wendy", cat: "grass", handle: "@WendyWhoKnows",
    pre: "A friend of a friend works there and ", post: ".",
    word: { label: "confirmed it", real: true, tellType: "vague" },
    zone2: { kind: "timestamp", label: "posted 4h ago, edited 3x", real: true, tellType: "timestamp" },
    image: { label: "blurry screenshot", real: true, tellType: "ai_image" },
    decoy: { kind: "follower_count", label: "890 followers", real: false },
    shouldReject: true,
    boss: "\"A friend of a friend\" is always the source. Always.",
    runsOn: "secondhand certainty", track: "3", tell: "the source is always \"a friend of a friend\"",
  },
  {
    name: "#ad Andy", cat: "sponsored", handle: "@AndyUnboxes",
    pre: "This changed my life — swipe up ", post: ".",
    word: { label: "before it sells out", real: true, tellType: "phrasing" },
    zone2: { kind: "link", label: "andy-shop.link/deal", real: true, tellType: "link" },
    image: { label: "unboxing photo", real: true, tellType: "ai_image" },
    decoy: { kind: "follower_count", label: "340K followers", real: false },
    shouldReject: true,
    boss: "Everything on his page \"sells out\" by tomorrow. Every single time.",
    runsOn: "urgency + commission", track: "3", tell: "everything \"sells out\" by tomorrow",
  },
  {
    name: "Wellness Guru Willow", cat: "sponsored", handle: "@WillowRoots",
    pre: "Big Pharma doesn’t want you to try this ", post: ".",
    word: { label: "ancient remedy", real: true, tellType: "phrasing" },
    zone2: { kind: "link", label: "shop.willowroots.life", real: true, tellType: "link" },
    image: { label: "herbal product photo", real: true, tellType: "ai_image" },
    decoy: { kind: "share_count", label: "4.1K shares", real: false },
    shouldReject: true,
    boss: "Big [industry] + ancient remedy. Same formula, every post.",
    runsOn: "alt-health affiliate revenue", track: "2", tell: "pairs \"Big Pharma\" with \"ancient remedy\"",
  },
];

export const POOL_BAD = [
  { name: "Priya", text: "Wait, is this even verified?? This is the third rumor this month." },
  { name: "Marcus", text: "Someone needs to fact-check before this goes any further." },
  { name: "Jess", text: "Not this again. Please stop forwarding things without checking." },
  { name: "Omar", text: "This is exactly the kind of thing that ends up in three other chats by tonight." },
  { name: "Dana", text: "Can we get an actual correction out? This is spreading fast." },
];

export const POOL_GOOD = [
  { name: "Chris", text: "Thanks for getting this confirmed — saved me an email to IT." },
  { name: "Marcus", text: "Appreciate you checking this one. Sharing with my team." },
  { name: "Dana", text: "Good to have something reliable in here for once." },
  { name: "Omar", text: "Solid — this matches what I heard directly." },
  { name: "Priya", text: "Nice, this is the kind of post I actually want in this channel." },
];

export const QUESTION_BANK = [
  { q: "Would this cause a strong emotional reaction if I sent it?", a: "Strong reactions are usually the point of a post like this — that alone is worth pausing on." },
  { q: "Can you actually trace where this originated?", a: "If you can’t trace it back two steps, treat it as unverified." },
  { q: "Does whoever posted this benefit if it spreads?", a: "Look at who gains — money, clicks, attention — before you trust the framing." },
  { q: "Would this still sound convincing without the urgent tone?", a: "Strip the urgency and read it again. If it falls apart, that’s your answer." },
  { q: "Is there any way to verify this before it goes out?", a: "If nothing checks out independently, don’t publish on vibes." },
];

export const TUTORIAL_LINES = [
  "Hey — you’re on the info desk now. Everything that hits the Team Chat goes through you first.",
  "You get 3 flags per post. Tap anything that looks off — words, links, the photo, whatever.",
  "Then decide: Publish, Reject, or publish with a note if you’re not fully sure.",
  "Rough rule of thumb on sources — hot, outraged accounts rarely check out. Official-looking ones can still fake it. Neighborly posts are usually harmless, just vague. Sponsored creators are always selling something.",
  "Reject too much and I’ll start wondering why nothing’s getting through. Publish garbage and the team will absolutely notice.",
  "Keep both of us happy for 5 rounds and you keep the job. Let’s go.",
];

export function toxColor(t: number): string {
  if (t <= 33) return "oklch(62% 0.13 150)";
  if (t <= 66) return "oklch(68% 0.15 70)";
  return "oklch(55% 0.20 25)";
}

export function clamp(v: number): number {
  return Math.max(0, Math.min(100, v));
}

/** Picks `roundsPerRun` indices out of a content bank of `total` cards,
 * rotating the starting point per run so repeat plays don't always see the
 * same slice first. Works for any bank size >= roundsPerRun. */
export function makeOrder(runIndex: number, total: number, roundsPerRun = 5): number[] {
  const count = Math.max(total, roundsPerRun);
  const start = (runIndex * roundsPerRun) % count;
  return Array.from({ length: roundsPerRun }, (_, i) => (start + i) % count);
}
