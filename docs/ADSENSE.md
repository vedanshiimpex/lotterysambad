# AdSense — Lottery Sambad

> **Scope:** AdSense readiness, the site's five ad placements, Google
> Publisher Policies as they apply to this lottery-results information site,
> and what to do before applying and after approval.
>
> **Last updated:** 2026-12-04 IST
> **Status:** Not yet applied. No AdSense account is linked and no publisher
> ID is configured on the site.
>
> **Non-negotiable rules**
>
> 1. **No fake publisher IDs.** Ad slots render nothing until
>    `NEXT_PUBLIC_ADSENSE_CLIENT_ID` is set to a real publisher ID. Never
>    invent, guess, or copy a publisher ID to "test" the layout.
> 2. **No ticket sales, no betting links, no gambling promotion** — on the
>    site or in/near ads. This is a results-information site.
> 3. **No fake results, ever.** Ads must never sit next to invented numbers
>    or "Result Awaited" pages dressed up as published results.
> 4. **Approval is not guaranteed.** Meeting this checklist improves the
>    odds; it does not entitle the site to approval. See §4.

---

## 1. AdSense readiness checklist

Work through every item before applying. An item is done only when it is
live on the production site and verified by opening the page, not when it
is "planned".

### Required pages — all live, linked, and non-empty

- [ ] **About page** (`/about`) — who runs the site, what it does (publishes
      verified Lottery Sambad / Dear Lottery results for the 1 PM, 6 PM and
      8 PM draws), that it is an independent information portal, and that it
      is **not** affiliated with the Nagaland or Sikkim state lotteries or
      any government body. Includes the site's verification approach in
      plain language.
- [ ] **Contact page** (`/contact`) **with a working form** — name, email,
      subject/message fields, a submit action that actually delivers the
      message (Supabase table or a monitored email inbox), and a visible
      success/error state after submitting. A form that goes nowhere is
      worse than no form: test it end-to-end with a real submission before
      applying. Also list a contact email address on the page.
- [ ] **Privacy Policy** (`/privacy-policy`) — what data is collected
      (including any analytics and AdSense/cookies), how it is used, third
      parties involved, user rights, and how to contact the site about
      privacy. Must be accurate for what the site actually does — do not
      copy a generic policy that describes features the site does not have.
- [ ] **Terms of Use** (`/terms`) — acceptable use, accuracy disclaimer for
      results, no ticket sales, limitation of liability, and that the site
      may change or correct published information.
- [ ] **Disclaimer** (`/disclaimer`) — results are for information only;
      always verify against the official result; the site is not affiliated
      with any lottery authority; lottery participation is subject to local
      law and age restrictions; no winnings are guaranteed. The disclaimer
      is also summarised in the footer of every result page, linking to the
      full page.

### Ownership and identity

- [ ] **Clear ownership identity.** The About page (and footer) names the
      person or organisation operating the site and gives a real way to
      reach them. AdSense reviewers reject sites that look anonymous or
      mass-produced; a results site with no identifiable owner is a red flag.
- [ ] **Consistent identity everywhere.** The name in About, Contact,
      Privacy Policy, and the AdSense application must match. Do not use
      different names in different places.
- [ ] **Production domain.** The application is made for the production
      domain the site actually runs on — not a preview/pages.dev URL, not a
      subdomain that redirects elsewhere.

### Content

- [ ] **Original content.** All explanatory copy (homepage intro, draw-hub
      descriptions, state-hub descriptions, FAQ answers, articles) is
      written originally for this site. Result numbers come from official
      sources; the words around them are the site's own. No copied text
      from competing results sites.
- [ ] **Substantial content on every public page.** Every indexed page has
      real, useful content: result tables once published, or schedule +
      status + FAQ + links while a draw is awaited (see `SEO.md` §8,
      Pitfall 1). No page that is only a heading, only an ad, or only a
      link list.
- [ ] **No empty pages.** No placeholder pages, "coming soon" pages, or
      pages with placeholder text. If a page is not ready, it is not published
      and not in the sitemap — it does not sit live as an empty shell.
- [ ] **No fake results.** Every published number is verified against an
      official source. Unpublished draws show "Result Awaited" with the
      expected time. There is no page that presents guessed, predicted, or
      copied-from-another-day numbers as today's result.
- [ ] **No misleading downloads.** No "Download result" button that
      downloads something else, no fake download buttons, no files that
      claim to be a result sheet but are not. If a result sheet (PDF/image)
      is offered, it is the genuine official sheet or a faithful rendering
      of the verified result, labelled as such.
- [ ] **No popups.** No entry popups, no interstitials that block the
      result, no "you have won" style overlays, no popups asking the user
      to download an app or join a channel before seeing the result.
- [ ] **No deceptive navigation.** Menus and buttons do what they say.
      The result is visible without signing up, paying, or clicking through
      unrelated pages.

### Technical

- [ ] **No broken links.** Weekly link check on the top 20 pages (see
      `SEO.md` §9). No 404s in the main navigation, no dead internal links
      from the homepage, archive, or chart.
- [ ] **Responsive layout.** The site is fully usable on a phone: result
      tables readable, no horizontal overflow, no overlapping elements, no
      text cut off. Most Lottery Sambad search traffic is mobile — a broken
      mobile layout is a readiness failure, not a cosmetic issue.
- [ ] **Fast enough to use.** Pages render server-side (Next.js SSR);
      result tables are visible without waiting for client-side JavaScript
      to fetch them. See `GROWTH.md` §7 for Core Web Vitals.
- [ ] **HTTPS, production domain, working sitemap** (`/sitemap.xml`) and
      `robots.txt` that does not block the site's own pages or the AdSense
      crawler.
- [ ] **No ad code until approved.** Do not paste AdSense code from another
      site or account, and do not load the AdSense script before the site
      is approved for this domain and this account.

---

## 2. The five configured AdSlot placements

There are exactly five placements. Do not add more without updating this
document and re-checking §5 (placement hygiene). Each placement is an
`AdSlot` component instance with a fixed position; the ad unit (and its
size/format) is configured in the AdSense account once approved, not
hard-coded in a way that fakes inventory.

| # | Placement | Position | Format guidance | Notes |
|---|-----------|----------|-----------------|-------|
| 1 | **Header** | Below the site header, above the main content on every page | Responsive display, horizontal | One unit only. Must not push the result below the fold on mobile — if it does, reduce its size or move it below the hero/status block. |
| 2 | **Homepage in-content** | Inside the homepage content, between the today's-results summary and the draw cards / guides section | Responsive display or in-feed | Homepage only. Never inside a result table. |
| 3 | **Between result sections** | Between the 1 PM, 6 PM and 8 PM result sections on the homepage, Today hub, and dated pages | Responsive display | At most one unit between sections on a page. It must be clearly separated from the result tables with spacing and a label (e.g. "Advertisement") so a reader cannot mistake an ad for a result. |
| 4 | **Sidebar (desktop)** | Sidebar on desktop layouts (draw hubs, state hubs, articles) | Responsive display, vertical | Desktop only (`hidden` on mobile). Never a sticky sidebar that follows the reader down the whole page and covers content. |
| 5 | **Footer** | Above the footer, below the main content on every page | Responsive display, horizontal | One unit only. Must not sit directly against a download/share button. |

### The render rule

> **Ad slots render nothing until `NEXT_PUBLIC_ADSENSE_CLIENT_ID` is set.**
>
> - The `AdSlot` component checks for the environment variable. If it is
>   unset or empty, the component renders nothing — no empty box, no
>   placeholder, no "Advertisement" label with nothing in it, and no
>   third-party script load.
> - There is **no fake publisher ID** anywhere in the codebase, in
>   documentation, or in screenshots. The placeholder value in examples is
>   literally `ca-pub-XXXXXXXXXXXXXXXX` (the format, not a real ID) and must
>   never be used as a live value.
> - When the real ID is set (after approval), it is set as an environment
>   variable in Cloudflare Pages (production), never committed to the repository.
> - The AdSense script is loaded only when the client ID is present. Before
>   that, the site makes no request to any ad server.
>
> To enable ads after approval:
>
> 1. Set `NEXT_PUBLIC_ADSENSE_CLIENT_ID=ca-pub-<real ID>` in Cloudflare Pages →
>    Project → Settings → Environment Variables (Production).
> 2. Redeploy.
> 3. Open the homepage on desktop and mobile and confirm each placement
>    renders a real ad (or a clearly labelled empty-ad state from Google),
>    that no layout shift breaks the result tables, and that no ad sits on
>    top of a button.
> 4. Record the date ads were enabled in the repo / ops notes.

### What not to do with placements

- Do not place an ad **inside** a result table, between a prize label and
  its number, or anywhere a reader could read an ad as part of the result.
- Do not place ads on the Contact form page in a way that interferes with
  submitting the form.
- Do not use pop-ups, pop-unders, interstitials, or auto-refreshing ad
  units.
- Do not add "ad" units that are actually affiliate banners, betting
  banners, or links to ticket sellers — those are not AdSense and they are
  not allowed on this site at all (see §3).

---

## 3. Google Publisher Policies — as they apply to this site

This is a plain-language summary for this specific site, not legal advice
and not a substitute for reading the policies themselves. The full policies
live at Google's Publisher Policies pages; re-read them before applying and
again after any policy update notice.

### The site's position

This site is a **lottery-results information portal**. It publishes the
outcome of state-run draws after the fact. It does not run a lottery, sell
tickets, take bets, or accept money for gambling. That distinction is the
whole basis on which ads are permissible here — and it must stay true in
practice, not just in the About page.

### What is prohibited on this site

- **No ticket sales.** No "buy ticket", "book ticket", or payment flow for
  lottery entries, anywhere — including in articles, FAQs, sidebars, or
  footer links.
- **No betting links.** No links to betting sites, "prediction" or
  "guessing" services, or any site that takes wagers on lottery outcomes.
- **No gambling promotion.** No content that encourages gambling, promises
  winnings, presents lottery play as income, or targets people who cannot
  legally participate. No "lucky numbers", "sure-shot numbers", or
  "guaranteed win" content — these are misleading as well as a policy risk.
- **No misleading claims.** No claim that a result is "live" when it is not
  yet published, no fake winning announcements, no fabricated testimonials
  ("I won ₹1 Crore using this site").
- **No copyrighted material reproduced wholesale.** Official result sheets
  may be referenced and linked to; do not republish another publisher's
  article text, images, or branding as the site's own.
- **No deceptive layout.** Ads must be distinguishable from content
  (§2, §5). No ads that mimic result tables, buttons, or navigation.

### What the site must provide (responsible-play information)

- **Age-appropriate disclaimers.** Lottery participation is restricted by
  age and by state law in India. The Disclaimer and relevant articles state
  this plainly: lottery is legal only where the state permits it, only for
  adults, and only through authorised sellers.
- **Responsible-play information.** A short, honest section (on the
  Disclaimer page and linked from articles about prizes/claims) covering:
  lottery is a game of chance with no strategy that improves the odds;
  never spend money needed for essentials; and where to find help if
  gambling becomes a problem (link to a recognised support resource for
  India where one exists — verify the link is live before publishing it).
- **Claim verification.** Articles about claiming a prize tell readers to
  verify with the official lottery office and to keep the original ticket
  safe. The site never offers to "help claim" a prize for a fee.
- **No targeting of minors.** Content, design, and any promotion of the
  site must not be aimed at children. Result pages are factual and plain;
  they do not use cartoon/game styling to appeal to young readers.

### Policy areas to re-check before applying

- **Misleading / manipulated content:** every number verifiable (§1).
- **Dangerous or derogatory content:** not applicable to results content,
  but keep article comments (if ever enabled) moderated.
- **Sexually explicit / shocking content:** not applicable; keep it that way.
- **Copyright:** as above.
- **Invalid traffic:** never click the site's own ads, never ask friends or
  readers to click ads, never use traffic schemes. See §5.

If any page on the site would violate one of these points, fix or remove
that page **before** applying. An application with a violating page live
is likely to be rejected, and a rejection with violations on record makes
re-application harder.

---

## 4. Before applying

### Traffic and content thresholds — stated honestly

- Google does **not** publish a fixed traffic or content threshold for
  AdSense approval, and there is no number of visitors or articles that
  guarantees approval.
- **Approval is NOT guaranteed.** A site can meet every item in §1 and
  still be rejected (for example, for "low value content" if reviewers
  judge the pages too thin, or for policy reasons). Plan on that
  possibility: the site must be worth running with no ads at all, and ads
  are a bonus, not the business model.
- Practical guidance, not a guarantee: apply once the site has
  - all five required pages live (§1),
  - at least 30 days of daily verified results (so the archive demonstrates
    a real publishing history, not a site built yesterday),
  - the 12 weekly articles underway (at least 4–6 published, original, and
    indexed — see `SEO.md` §7),
  - real traffic arriving from search (check Search Console for genuine
    queries and clicks; do not apply on zero traffic and hope),
  - no policy issues under §3, and
  - no broken links or empty pages.
- If the application is rejected: read the rejection reason carefully, fix
  exactly what it names, wait until the fix has been live for at least
  2–4 weeks (with continued daily publishing), and only then re-apply.
  Do not re-apply the next day with nothing changed, and do not submit
  multiple applications for the same site.

### Pre-application run-through (do this the week you apply)

1. Open every page in the main navigation on desktop and on a phone.
2. Submit the contact form and confirm the message arrives.
3. Search the site for the words "buy", "bet", "prediction", "guaranteed
   win", "lucky number" — every hit must be either absent or a
   responsible-play disclaimer, never a promotion.
4. Confirm `NEXT_PUBLIC_ADSENSE_CLIENT_ID` is **not** set (no ad code live).
5. Confirm the sitemap lists the real pages and nothing else.
6. Confirm the About page names the owner and the Disclaimer is linked in
   the footer of every result page.

---

## 5. Post-approval placement hygiene

Getting approved is the start, not the end. An account can be limited or
disabled after approval if placement or traffic practices breach policy.

### Avoid accidental clicks

- Keep a clear gap between ads and anything clickable: result tables,
  date-navigation links, share buttons, and especially any download
  button. A reader tapping "Download result sheet" must never land on an
  ad instead.
- Never place an ad directly above a button with no spacing or label.
- Never use language that encourages clicking ads ("support us by clicking
  the ads", "click below to continue"). Never place an arrow, icon, or
  text that points at an ad.
- Never put ads on pages whose main purpose is a single button or link
  (e.g. a bare "download" page) — there is no such page on this site, and
  none should be created.
- Do not use sticky/floating ad units that follow the reader, cover
  content, or cannot be dismissed.

### Keep ads away from download buttons

- If a result sheet download is offered, the download button sits inside
  the result section with no ad between the button and the table it
  belongs to. The "Between result sections" placement (§2, #3) goes
  **between** sections, never between a table and its own download button.
- The download itself must be what it claims to be (see §1, "No misleading
  downloads"). A download that triggers an ad click is a policy violation
  and a trust violation.

### Ongoing hygiene

- **Never click your own ads**, and never ask anyone else to.
- **Do not buy traffic** or use click-exchange / paid-to-click schemes.
- **Monitor:** check the AdSense account weekly for policy warnings and
  for invalid-traffic notices; act on a warning the same week it appears.
- **Re-check placements after every redesign.** A layout change that moves
  an ad next to a button is a new violation even if the old layout was fine.
- **Keep the required pages live.** If the Privacy Policy, Disclaimer, or
  Contact page ever goes down or becomes a dead link, fix it before the
  next crawl — a site that loses its policy pages after approval can lose
  its account.
- **Review ad content:** if an ad appears that promotes gambling, ticket
  sales, or misleading claims, block that advertiser/category in the
  AdSense account and record it. The site is responsible for the ads it
  shows next to its results.
- **One account, one site identity.** Do not run the same AdSense account
  code on unrelated sites without following AdSense's site-management
  rules, and never share the publisher ID publicly (e.g. in screenshots or
  public repos).
