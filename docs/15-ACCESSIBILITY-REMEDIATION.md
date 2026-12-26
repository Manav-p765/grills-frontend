# 15 — Accessibility Remediation

Status: **Living**
Source: Grill on the Green Accessibility Report, 2026-12-23 (WCAG 2.1 Level AA)

This is the list of problems the accessibility report found, what was changed
for each one, and how the change was checked. Update a row when its status
changes. Rules that apply to all future work live in
`08-PERFORMANCE-SEO-A11Y.md` §5, not here.

## 1. Findings

| # | Priority | Pages | WCAG | Problem | Status |
|---|---|---|---|---|---|
| 1 | High | All | — | Footer links to Privacy Policy and Accessibility lead to a "not found" page | Fixed |
| 2 | High | Home, Menu | 1.1.1, 1.4.5 | The PDF menu is a photo with no readable text | Fixed |
| 3 | High | Menu | 1.1.1 | The raw or undercooked markers on the printed menu are missing online | Fixed |
| 4 | High | Catering | 2.2.2 | The background video cannot be paused | Fixed |
| 5 | High | Events | 1.4.3 | Orange and blue calendar text is too faint and too small | Fixed |
| 6 | Medium | Catering, Contact | 1.4.11 | Form field outlines are too faint | Fixed |
| 7 | Medium | Events | 4.1.2 | Month and band filters do not announce which one is selected | Fixed |
| 8 | Medium | Events | 2.4.3 | Event pop-ups do not take or return keyboard focus | Fixed |
| 9 | Medium | Catering | 1.3.5 | Name, phone and email fields do not support autofill | Fixed |
| 10 | Low | Home, Events | 2.5.3 | Hidden button labels do not include the visible text | Fixed |
| 11 | Low | Contact | 1.4.10 | The page scrolls sideways at 320px wide | Fixed |
| 12 | Low | Catering | 1.3.1 | Headings jump from level 2 to level 4 | Fixed |
| 13 | Extra | Sitemap | — | The sitemap lists `example.com` instead of the real domain | Fixed |

All 13 are fixed in this repository and checked on localhost. **They reach the
live site only when this code is deployed.**

## 2. Fixes and checks

Checked on 2026-12-26 on localhost, using the live WordPress content.

| # | What changed | How it was checked | Commit |
|---|---|---|---|
| 1 | Added `/privacy-policy` and `/accessibility`. The accessibility page says what we are working towards and does not claim conformance | Both pages load; the footer links lead to them; both are in the sitemap | `96715f6` |
| 2 | Replaced the photo with a one-page PDF built from the live menu | The PDF has selectable text, headings, lists, a title, a language, and a described logo; all 37 dishes are present | `57eb5a9`, `64e8778` |
| 3 | Added an asterisk and "May be served raw or undercooked" to nine dishes | The nine match the asterisks on the printed menu, read from an enlarged photo | `6fecef6`, `b20e2bb` |
| 4 | Added a pause button to the catering video. With reduced motion on, the video does not start | Pause and play work by mouse and keyboard; the button label follows the video | `f1d1583` |
| 5 | Darker calendar colours; all calendar text is at least 12px. Events hidden by a filter are no longer faded | Text on plain backgrounds measured at 4.5:1 or more, with and without a filter; text on the dark event buttons calculated from their colours, also above 4.5:1 | `4023c1f` |
| 6 | Darker outlines on every form field | Measured 4.51:1 or more on Catering and Contact (3:1 needed) | `9b33874` |
| 7 | Month and band buttons report the selected state (`aria-pressed`) | State follows each click | `aee521d` |
| 8 | Opening an event moves focus to the pop-up's close button. Closing returns focus to the event | Tested Enter, Space, Tab, Escape, the close button, mouse hover, and clicking outside | `4a4914d` |
| 9 | Added autofill to name, phone and email | Values are `name`, `tel` and `email` | `e836e7e` |
| 10 | Button names now include their visible text | Compared visible and hidden text on all pages | `2f8a361`, `c02c198` |
| 11 | Contact page columns can shrink and one row wraps | No sideways page scroll at 320px on any page | `f532c51` |
| 12 | Catering contact card headings are level 3 | No skipped heading levels on any page | `ecb60e9` |
| 13 | The real domain is now the built-in default | Code reviewed. If the hosting settings hold a different `NEXT_PUBLIC_SITE_URL`, that value wins: check `/sitemap.xml` after deploying | `850ad72` |

Also run on all eight pages at 1280px and 375px: the axe scanner (WCAG 2.1 A and
AA rules) found no violations. Automated scanners find only some problems, so
section 4 still matters.

Problems found while checking, not in the report, also fixed:

- Homepage mini calendar: day numbers were too faint (2.63:1). `d2dabf7`
- Homepage Instagram links: hidden labels left out the visible text. `c02c198`
- Catering form: errors were not announced, and one mistake cleared the whole
  form. `e836e7e`, `2da5463`

## 3. Keeping it fixed

### When the menu changes

1. Update the dish in WordPress.
2. If the dish may be served raw or undercooked, add its slug to
   `frontend/src/data/raw-or-undercooked.json`. If a marked dish is renamed and
   its slug changes, update the slug there too. **A dish missing from this file
   shows no warning on the website or the PDF.**
3. Rebuild the PDF from `frontend/` and deploy:

   ```bash
   node --env-file=.env.local scripts/build-menu-pdf.mjs
   ```

   The script stops with an error if a marked dish is no longer on the menu.

A checkbox on the dish in WordPress would remove step 2. It needs a change to the
content model and the API (`03-CONTENT-MODEL.md`, `04-API-CONTRACT.md`).

### When a form field, tracker, or outside service is added

Update `frontend/src/app/privacy-policy/page.tsx` in the same change.

## 4. Still to be confirmed by a person

| Check | Why it is open | Result |
|---|---|---|
| Screen-reader test with VoiceOver (iPhone) and NVDA (Windows) | Cannot be automated. Needed before any statement of conformance | Open |
| Does the homepage video contain speech? | If it does, it needs captions (WCAG 1.2.2) | Open |
| Text over photos and video | The background changes, so contrast needs checking by eye across the video | Open |
| Privacy policy wording | Drafted from what the code does. The owner, or their lawyer, should approve it | Open |
| Raw or undercooked list | The kitchen should confirm the nine dishes are still correct | Open |
| Form error messages | Tested: each names the field and says what is wrong, on both forms | Done |

When these are finished, update the accessibility page with the confirmed
results and the date.
