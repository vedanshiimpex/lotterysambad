-- Lottery Sambad — seed data
-- ============================================================
-- Run AFTER supabase/schema.sql (or migrations/0001_init.sql) in the
-- Supabase SQL Editor. Safe to re-run: every insert is idempotent
-- (ON CONFLICT ... DO NOTHING / DO UPDATE).
--
-- IMPORTANT: the `results` table is intentionally left EMPTY here.
-- Lottery numbers must only ever come from a verified official source
-- (the fetch-results Edge Function) or from an admin after manual
-- verification. Seeding example or placeholder numbers would publish
-- false results to real visitors, so no result rows are created.
-- Until the first verified fetch runs, the site honestly shows
-- "Result Awaited" for every draw.
--
-- This site is an independent information portal. It is NOT affiliated
-- with, endorsed by, or acting for any government lottery department.

-- ------------------------------------------------------------------
-- 1. Draws — the three daily draws
-- ------------------------------------------------------------------
insert into public.draws (id, slug, name, state, draw_time_ist, draw_time_label, first_prize_amount, active)
values
  ('dear-morning-1pm', '1pm', 'Dear Morning Lottery', 'Nagaland', '13:00', '1:00 PM', '₹1 Crore', true),
  ('dear-evening-6pm', '6pm', 'Dear Evening Lottery', 'Sikkim',   '18:00', '6:00 PM', '₹1 Crore', true),
  ('dear-night-8pm',   '8pm', 'Dear Night Lottery',   'Nagaland', '20:00', '8:00 PM', '₹1 Crore', true)
on conflict (id) do update set
  slug = excluded.slug,
  name = excluded.name,
  state = excluded.state,
  draw_time_ist = excluded.draw_time_ist,
  draw_time_label = excluded.draw_time_label,
  first_prize_amount = excluded.first_prize_amount,
  active = excluded.active;

-- Reference prize tiers (amounts only — never winning numbers).
insert into public.prize_tiers (draw_id, tier_label, amount, sort_order)
values
  ('dear-morning-1pm', '1st Prize', '₹1 Crore', 1),
  ('dear-morning-1pm', 'Consolation Prize', '₹1,000', 2),
  ('dear-evening-6pm', '1st Prize', '₹1 Crore', 1),
  ('dear-evening-6pm', 'Consolation Prize', '₹1,000', 2),
  ('dear-night-8pm',   '1st Prize', '₹1 Crore', 1),
  ('dear-night-8pm',   'Consolation Prize', '₹1,000', 2)
on conflict do nothing;

-- ------------------------------------------------------------------
-- 2. FAQs — original copy, no winning numbers anywhere
-- ------------------------------------------------------------------
insert into public.faqs (question, answer, category, sort_order, published)
values
  (
    'What time are the Lottery Sambad results published?',
    'There are three draws every day. The Dear Morning draw is held at 1:00 PM IST, the Dear Evening draw at 6:00 PM IST, and the Dear Night draw at 8:00 PM IST. Results are usually published shortly after each draw. If a result is not visible yet, the page will show "Result Awaited" until the verified result is available — we never display numbers before they are published by the official source.',
    'timings', 1, true
  ),
  (
    'How do I check my Lottery Sambad result?',
    'Open the result page for your draw — 1 PM, 6 PM, or 8 PM — and compare the ticket number printed on your physical ticket with the winning numbers shown for that date. Check the first prize first, then work through the remaining prize tiers. Always confirm the draw date matches the date on your ticket, and keep your ticket safe: a winning claim needs the original ticket.',
    'how-to-check', 2, true
  ),
  (
    'What is the first prize for the Dear Lottery draws?',
    'The first prize for each of the three daily Dear Lottery draws — Dear Morning (1 PM), Dear Evening (6 PM), and Dear Night (8 PM) — is ₹1 Crore. Lower prize tiers and consolation prizes are listed on each result page alongside the first prize. Prize amounts are set by the organising state lottery department and are printed on the ticket and in the official result sheet.',
    'prizes', 3, true
  ),
  (
    'How do I claim a Lottery Sambad prize?',
    'Keep the original winning ticket safe and do not sign, laminate, or damage it. Prize claims are made through the official process of the state lottery department that conducted the draw — the exact steps, claim form, and documents required are printed on the ticket and in the official result publication. Smaller prizes can usually be claimed from an authorised lottery retailer, while larger prizes are claimed from the lottery department office. Never pay anyone who promises to "release" a prize, and never share your ticket number or bank details with strangers claiming you have won.',
    'prize-claim', 4, true
  ),
  (
    'Where can I find old Lottery Sambad results?',
    'Use the Old Results archive on this site to browse results by date, or open the monthly chart to see first-prize numbers for a whole month at a glance. Only results that were verified against the official publication are kept in the archive; dates with no verified result are shown as unavailable rather than filled in with guesses.',
    'old-results', 5, true
  ),
  (
    'Can I download the result as a PDF?',
    'Yes. When a verified result is published, the result page links to the official result sheet PDF from the state lottery department, where available. Downloading the official PDF is the best way to double-check your ticket, because it is the same document the draw organisers published.',
    'pdf', 6, true
  ),
  (
    'How are results on this site verified?',
    'Every result is fetched from the official publication of the state lottery department that conducted the draw, and checked automatically before it is shown: the draw name and date must match the requested draw, and the first-prize number must match the standard ticket format of five digits followed by one series letter. Anything that fails a check is held for manual review and is never shown as a published result. Each published result links to its official source so you can verify it yourself.',
    'verification', 7, true
  ),
  (
    'Is Lottery Sambad a government website?',
    'No. Lottery Sambad is an independent information portal that republishes verified state lottery results with source attribution. It is not affiliated with, endorsed by, or acting for the Nagaland or Sikkim state lottery departments or any other government body. Always treat the official publication of the organising state as the final authority, especially before making a prize claim.',
    'about', 8, true
  )
on conflict do nothing;

-- ------------------------------------------------------------------
-- 3. Articles — substantial original guides (Markdown bodies)
-- ------------------------------------------------------------------
insert into public.articles (slug, title, content, excerpt, author, category, meta_title, meta_description, published, published_at)
values
  (
    'how-to-check-lottery-sambad-result',
    'How to Check Your Lottery Sambad Result',
    $article$# How to Check Your Lottery Sambad Result

Lottery Sambad publishes three results every day: the Dear Morning draw at 1:00 PM, the Dear Evening draw at 6:00 PM, and the Dear Night draw at 8:00 PM, all in Indian Standard Time. If you hold a ticket for one of these draws, checking it takes less than a minute — but doing it carefully matters, because a missed digit is the difference between a win and a near miss.

## Step 1: Confirm which draw your ticket belongs to

Every Dear Lottery ticket states the draw name and the draw date. The three daily draws are:

- **Dear Morning** — 1:00 PM, organised by Nagaland State Lotteries
- **Dear Evening** — 6:00 PM, organised by Sikkim State Lotteries
- **Dear Night** — 8:00 PM, organised by Nagaland State Lotteries

Match the draw name and date on your ticket to the result page before comparing any numbers. A ticket for the 1 PM draw cannot win in the 8 PM result, even if the numbers look similar.

## Step 2: Compare your number with the first prize

The first prize is ₹1 Crore. On the result page, the first-prize number is shown at the top. It follows the standard Dear Lottery format: five digits followed by one series letter (for example, a number shaped like 12345A). Your ticket wins the first prize only if every digit and the series letter match exactly.

## Step 3: Work through the remaining prize tiers

Below the first prize, the result sheet lists the other prize tiers — second, third, fourth and fifth prizes, plus consolation prizes. Check each tier in turn. Some tiers are won by matching the full number, while others are won by matching only part of it, so read the tier description on the result page rather than assuming.

## Step 4: Verify against the official result sheet

Every published result on this site links to the official result sheet PDF from the state lottery department. If you think you have won, download that PDF and check your number against it directly. The official sheet is the final authority — this site republishes it for convenience, but the PDF is what a prize claim will be checked against.

## Step 5: Keep your ticket safe

Do not fold, laminate, sign across, or otherwise damage a ticket you believe has won. A prize claim requires the original ticket in good condition. Store it somewhere safe until you have completed the claim process, and take a clear photograph of it for your own records.

## Common mistakes to avoid

- **Checking the wrong date.** Results are published daily and look alike. Always confirm the date first.
- **Mixing up the draws.** The 1 PM, 6 PM, and 8 PM draws are separate; a number can only win in its own draw.
- **Trusting a forwarded message.** Screenshots and forwarded messages can be edited or outdated. Check the result on this site or in the official PDF instead.
- **Paying anyone to "release" a prize.** A genuine win never requires an upfront fee. Anyone asking for payment to release winnings is running a scam.

## What "Result Awaited" means

If a result page shows "Result Awaited", the draw has not yet been published by the official source, or the fetched result is still being verified. We never show numbers before they are confirmed, so an "Awaited" status is a promise, not a delay: the numbers will appear only once they have been checked against the official publication.
$article$,
    'A step-by-step guide to checking your Dear Morning, Dear Evening, or Dear Night ticket against the published result — and the mistakes to avoid.',
    'Lottery Sambad Team',
    'guides',
    'How to Check Your Lottery Sambad Result (1 PM, 6 PM, 8 PM)',
    'Learn how to check your Lottery Sambad result step by step: match your draw and date, compare the first prize and lower tiers, and verify against the official result sheet.',
    true,
    now()
  ),
  (
    'how-to-claim-lottery-prize',
    'How Lottery Prize Claims Work',
    $article$# How Lottery Prize Claims Work

Winning a lottery prize is exciting, but the money only reaches you if the claim is made correctly. This guide explains how prize claims work for the Dear Lottery draws published as Lottery Sambad, what documents you will need, and how to protect yourself from fraud.

## First: confirm the win properly

Before doing anything else, confirm your win against the official result sheet, not a screenshot or a message from a friend. Download the official PDF linked from the result page for your draw and date, and check every digit and the series letter. If anything is unclear, ask an authorised lottery retailer to check the ticket for you.

## Keep the original ticket safe

The original ticket is the claim. Keep it flat, dry, and undamaged — do not laminate it, sign across the numbers, or staple anything to it. Take a clear photograph of both sides for your own records, then store the original somewhere secure. A damaged or altered ticket can be rejected, and a photocopy alone is not enough to claim a prize.

## Where to claim

The claim route depends on the size of the prize and the rules of the state lottery department that conducted the draw:

- **Smaller prizes** can usually be claimed from the authorised lottery retailer who sold the ticket, or from a nearby authorised agent.
- **Larger prizes** are claimed from the lottery department office of the organising state, following the claim process printed on the ticket and in the official result publication.

The exact steps, claim form, and list of required documents are printed on the ticket itself and in the official publication. Follow those instructions — they are the authoritative source, and they can change, so do not rely on what someone else did for an earlier draw.

## Documents you will usually need

Claim processes normally ask for the original winning ticket, a completed claim form, and proof of identity and address. For larger prizes, a photograph and bank account details for the prize transfer may also be required. Prize money is generally paid by bank transfer or cheque rather than in cash, and tax may be deducted at source as per the rules in force. Keep copies of everything you submit.

## How long do you have?

Every draw has a claim window set by the organising state lottery department. The window is printed on the ticket and in the official result publication. Do not leave a claim to the last day: if the window closes, the prize can no longer be claimed. Check the window as soon as you confirm a win and start the process immediately.

## Protect yourself from scams

Lottery scams are common, and they almost always follow the same pattern:

- **"Pay a fee to release your prize."** A genuine prize never requires an upfront payment. Any request for a fee, tax payment, or processing charge before you receive the money is a scam.
- **"You have won — send your bank details."** The lottery department does not contact winners by phone, message, or email asking for bank details. Never share account numbers, one-time passwords, or card details with anyone claiming you have won.
- **Fake winning messages.** If you receive a message saying you have won a draw you never entered, ignore it. You cannot win a lottery you did not buy a ticket for.

If someone pressures you to act quickly, pay money, or keep the "win" secret, stop and verify through the official channel printed on your ticket.

## If you lose your ticket

A lost ticket generally cannot be claimed, because the claim requires the original. This is why storing the ticket safely — and photographing it as soon as you buy it — matters so much. If a ticket is lost, report it to the nearest police station and to the lottery department promptly, but be aware that recovery is not guaranteed.

## The honest summary

Confirm the win in the official sheet, protect the original ticket, follow the claim instructions printed on it, claim well inside the window, and never pay anyone to release a prize. Do those five things and the process is straightforward.
$article$,
    'What to do after a win: confirming it, keeping the ticket safe, where to claim, and how to spot the scams that target winners.',
    'Lottery Sambad Team',
    'guides',
    'How Lottery Prize Claims Work — Dear Lottery Winners Guide',
    'How to claim a Dear Lottery prize: confirm the win in the official sheet, keep the original ticket safe, follow the claim process, and avoid common prize scams.',
    true,
    now()
  ),
  (
    'understanding-dear-lottery-draws',
    'Understanding the Dear Lottery Draws',
    $article$# Understanding the Dear Lottery Draws

"Lottery Sambad" is the name most people use for the daily results of the Dear Lottery draws run by the state lotteries of Nagaland and Sikkim. If you are new to it, the names, timings, and ticket formats can be confusing. This guide explains how the draws work, what the ticket numbers mean, and how to read a result sheet.

## Three draws, every day

There are three Dear Lottery draws each day, all in Indian Standard Time:

- **Dear Morning** at 1:00 PM — Nagaland State Lotteries
- **Dear Evening** at 6:00 PM — Sikkim State Lotteries
- **Dear Night** at 8:00 PM — Nagaland State Lotteries

Each draw is independent. It has its own ticket series, its own winning numbers, and its own result sheet. A ticket bought for the morning draw takes part only in the morning draw.

## What is on a ticket

A Dear Lottery ticket shows the draw name, the draw date, the ticket price, and the ticket number. The ticket number is the part that matters for the result: five digits followed by one series letter. The letter identifies the series the ticket belongs to; two tickets can share the same five digits but belong to different series, and only the exact combination of digits and letter wins the first prize.

Tickets are sold through authorised retailers in the states where the lottery is licensed. Prices and the number of series vary by draw and are printed on the ticket.

## How a result sheet is structured

After each draw, the organising state lottery department publishes a result sheet. The sheet is a simple document, but it is worth knowing how to read it:

1. **Header** — the draw name, the draw date, and the draw time. Always check these first.
2. **First prize** — a single winning number, worth ₹1 Crore.
3. **Consolation prize** — a prize for tickets that match the first-prize digits but carry a different series letter.
4. **Lower tiers** — second, third, fourth, and fifth prizes, each with its own set of winning numbers and prize amount.
5. **Footer** — the publication details of the organising department.

On this site, the first prize is shown prominently at the top of the result page, with the remaining tiers listed below and a link to the official PDF of the full sheet.

## Why results sometimes appear late

A result appears on this site only after it has been published by the official source and passed verification. Occasionally that takes longer than usual — the official publication can be delayed, or a fetched result can fail a validation check and need a human to review it. When that happens the page shows "Result Awaited" instead of numbers. That is deliberate: showing an unverified number would be worse than showing nothing, because a wrong number can cost someone a genuine win or create a false one.

## Morning, evening, night — why three draws?

Running three draws a day lets the state lotteries serve different buyers through the day, and it is why the results are known collectively as "Lottery Sambad" — sambad simply means news or bulletin, and the three daily result bulletins are what most people check. The structure has stayed stable for years: same three times, same ₹1 Crore first prize, same ticket format.

## A note on responsibility

Lotteries are a form of gambling. A ticket costs a small amount, the odds of winning the first prize are very long, and most tickets win nothing. Buy only what you can afford to lose, never borrow money to play, and treat it as entertainment rather than income. If playing stops being fun, stop playing — and seek help if you feel you cannot.

## Where to check results

The most reliable places to check are this site's result pages, which link to the official publication for every draw, and the official publications themselves. Avoid screenshots, forwarded messages, and unofficial apps: they can be edited, outdated, or simply wrong. The date, the draw name, and the official PDF are the three things that make a result trustworthy.
$article$,
    'The three daily Dear Lottery draws explained: timings, ticket format, how to read a result sheet, and why a result sometimes shows as awaited.',
    'Lottery Sambad Team',
    'guides',
    'Understanding the Dear Lottery Draws — Morning, Evening & Night',
    'What are the Dear Lottery draws? Timings, ticket format, prize structure, and how to read the Lottery Sambad result sheet for the 1 PM, 6 PM, and 8 PM draws.',
    true,
    now()
  )
on conflict (slug) do update set
  title = excluded.title,
  content = excluded.content,
  excerpt = excluded.excerpt,
  author = excluded.author,
  category = excluded.category,
  meta_title = excluded.meta_title,
  meta_description = excluded.meta_description,
  published = excluded.published,
  published_at = excluded.published_at;

-- ------------------------------------------------------------------
-- 4. SEO pages — metadata for the main routes
-- ------------------------------------------------------------------
insert into public.seo_pages (path, title, description, published)
values
  ('/', 'Lottery Sambad — Today''s 1 PM, 6 PM & 8 PM Results', 'Check today''s Lottery Sambad results for the Dear Morning 1 PM, Dear Evening 6 PM, and Dear Night 8 PM draws, verified against the official publications.', true),
  ('/lottery-sambad-1-pm-result', 'Lottery Sambad 1 PM Result Today — Dear Morning', 'Today''s Lottery Sambad 1 PM result for the Dear Morning draw (Nagaland). First prize ₹1 Crore, verified against the official result sheet.', true),
  ('/lottery-sambad-6-pm-result', 'Lottery Sambad 6 PM Result Today — Dear Evening', 'Today''s Lottery Sambad 6 PM result for the Dear Evening draw (Sikkim). First prize ₹1 Crore, verified against the official result sheet.', true),
  ('/lottery-sambad-8-pm-result', 'Lottery Sambad 8 PM Result Today — Dear Night', 'Today''s Lottery Sambad 8 PM result for the Dear Night draw (Nagaland). First prize ₹1 Crore, verified against the official result sheet.', true),
  ('/old-results', 'Lottery Sambad Old Results — Archive by Date', 'Browse past Lottery Sambad results by date for the 1 PM, 6 PM, and 8 PM Dear Lottery draws.', true),
  ('/monthly-chart', 'Lottery Sambad Monthly Chart — First Prize Numbers by Date', 'Monthly chart of Lottery Sambad first-prize numbers for the 1 PM, 6 PM, and 8 PM draws, by date.', true),
  ('/blog', 'Lottery Sambad Guides — How to Check Results & Claim Prizes', 'Guides to checking Lottery Sambad results, understanding the Dear Lottery draws, and claiming prizes safely.', true),
  ('/about', 'About Lottery Sambad — Independent Results Portal', 'Lottery Sambad is an independent information portal publishing verified Nagaland and Sikkim state lottery results. Not affiliated with any government lottery department.', true),
  ('/contact', 'Contact Lottery Sambad', 'Get in touch with the Lottery Sambad team about a result, a correction, or a general question.', true),
  ('/disclaimer', 'Disclaimer — Lottery Sambad', 'Disclaimer for the Lottery Sambad results portal, including its independent status and the official sources of results.', true),
  ('/privacy-policy', 'Privacy Policy — Lottery Sambad', 'How Lottery Sambad handles visitor data and cookies.', true)
on conflict (path) do update set
  title = excluded.title,
  description = excluded.description,
  published = excluded.published;

-- ------------------------------------------------------------------
-- 5. Ad slots — all disabled until AdSense approval
-- ------------------------------------------------------------------
insert into public.ad_slots (slot_key, placement, enabled, publisher_id)
values
  ('homepage-top', 'Top of the homepage, above the results', false, null),
  ('homepage-middle', 'Homepage, between draw cards', false, null),
  ('result-page-top', 'Top of each draw result page', false, null),
  ('article-inline', 'Inside article bodies', false, null)
on conflict (slot_key) do update set
  placement = excluded.placement,
  enabled = excluded.enabled,
  publisher_id = excluded.publisher_id;

-- ------------------------------------------------------------------
-- 6. Results — intentionally EMPTY (see header comment).
--    No result rows are seeded. Verified results arrive only through
--    the fetch-results Edge Function or manual admin verification.
-- ------------------------------------------------------------------
select 'seed complete: draws, prize_tiers, faqs, articles, seo_pages, ad_slots seeded; results left empty by design' as seed_status;
