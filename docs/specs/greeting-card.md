# Spec: Holiday card (`/greetings/`)

Status: **live** · Owner: Tom Bohn · Words: `data/greetings.json` · Model: `lib/greetingModel.ts` · UI: `components/greetings/`

## 1. The idea

A digital holiday card on the site, sent as a link. It opens with the Winter
Disco party ([disco-seasons.md](./disco-seasons.md)), wishes the visitor
season's greetings, then points them at the rest of the site.

- **Link-only.** Not in the header. The footer lists it while
  `FEATURES.greetingsCard` is on, and `robots: noindex` keeps it out of search.
  With the flag off, the footer link goes but the page stays up, so links
  already sent keep working.
- **Personal.** `/greetings/?to=Sarah` says "A card for Sarah" and "Happy
  holidays, Sarah!". The name is shown as plain text. It's never in the page
  title or link preview, which a static export can't personalize anyway.
  Anything that doesn't read like a name gets the generic wording instead.
  `readRecipient` (`lib/greetingName.ts`, kept apart so the list loads only on the card) checks for:
  - at most `maxLength` characters (32) and `maxWords` words (4);
  - each word starting with a letter, with `’ ' - .` allowed inside a word;
  - `&` only on its own, between two words ("Sam & Alex");
  - nothing from the [obscenity](https://github.com/jo3-l/obscenity) library's
    English profanity and slur list, including disguised spellings (`f*ck`,
    `sh1t`, spaced-out letters);
  - nothing from the card's own `blockedWords` in `data/greetings.json`:
    words that turn a name into a message, such as "fired", "verify",
    "bitcoin" and "idiot".

  `allowedNames` lists real names the library flags by mistake (Analise).
  Both lists are data, so they're edited without touching code.

## 2. What a visitor sees

1. **Envelope.** A dark starry sky and a sealed ink envelope (`EnvelopeArt`,
   `components/illustration/Envelope.tsx`). "Open the card" is the user gesture
   that lets the DJ stand start the holiday playlist.
2. **Card.** Opening it sets the stars to max (Disco) and turns on the lights
   in `openLights`. The photo wears the scene's quick outfit (`PAGE_SCENES`: Santa, so its tile shows picked). Beside
   it come the greeting, the message and the sign-off; a pick never moves them.
   Under both, after a rule, every dress-up picker spans the card
   (`ProfilePhotoBeside` lays the photo and `PhotoDressPickers` out for the card;
   Home and About place `ProfilePhoto` and `ProfilePhotoPickers`, the same panel,
   docs/specs/disco-seasons.md): every tile shows on desktop, centred
   at the width of the longest row; a row wraps if the card is too narrow, and
   phones swipe each row. The dress-up hint leads the rows on desktop and
   follows them on smaller screens; on phones each caption sits beside its
   row (tiles fade out at both ends of a strip as they scroll, the left fade
   in the gap before the caption's words) and the tiles are 48px, and on
   short phones the photo (with its hats and the room above for them)
   shrinks to fit, down to 160px tall, so the photo and all five rows fit
   between the header and the folded DJ stand's snowy edge from a 375 × 667
   screen up. The floating Back to top button steps aside wherever it would
   cover the dress-up tile strips, at any width (`data-keep-clear`, checked in
   `BackToTop.tsx`). Focus moves to the heading. A reload in the same tab skips the envelope (`greeting-opened` in
   `sessionStorage`).
3. **While you're here.** Tiles for the pages in `explore` (blurbs from
   `lib/nav.ts`), **Explore the site**, and **Bring the party with you**.
4. **Send this card.** An optional name field and **Copy link**. The link
   carries the outfit the sender put the photo in (`h` and `a`, as in Share
   links, from `lookParams`), so the card opens with Tom dressed that way. In
   the card's own Santa outfit the link stays plain (`?to=` at most).
5. **Take the sky to your next call.** The winter sky as a video-call
   background (`CallBackgrounds`, files in `backgrounds` in
   `data/greetings.json`): a 1920 × 1080 picture and a seamless 20-second MP4
   loop of Santa's pass, with the string lights, snow, trees and parachuting
   elves and the middle left clear for the caller. One glass card holds it
   all: a small preview (the loop, with the picture as its poster and
   `preload="none"`, so nothing large loads until play) beside the intro, the
   two download buttons and the app tip; it stacks on narrow screens.
   `npm run greetings:backgrounds` makes both from the built site, at the
   hrefs in the data and with the card's `openLights` plus the aurora: it
   steps the scene frame by frame (Playwright's fake clock runs the timers,
   and every CSS animation is held and set to the same clock), so the loop
   is smooth and the same each run, then fades its last 1.5s into its first
   with ffmpeg. The file sizes in each button's `detail` are typed by hand:
   update them when the files are made again.

Unlike other pages, the card has no `PageHeader`: its h1 (the envelope's
"A card for …", then the greeting) is set in plain bold, like a card's own
words. The static HTML holds the card's space empty until hydration
(`useHydrated`), because only the browser knows the `?to=` name and whether
the card was already opened. That way neither the generic envelope nor a
resealed card flashes first.

## 3. Page scenes: show it, don't save it

The card's look must not overwrite a visitor's own theme or Disco settings. A
**page scene** (`PAGE_SCENES`, `lib/sceneModel.ts`) gives a path a theme,
season, hat and accessories:

- `SceneHost` (in `app/layout.tsx`, outside the Xanga layout wrapper so a
  theme swap can't remount it) calls `enterScene` on that path and
  `leaveScene` when the visitor moves on.
- While a scene is on, `lib/localStore.ts` reads and writes its keys (theme,
  season, hat, stars, party lights, track) in memory. Every hook works
  unchanged, and the visitor can still play with the lights, hat and music.
- `THEME_INIT_SCRIPT` (`themeInitScript(PAGE_THEMES)`) paints the scene's theme before hydration.
- A Share link's look (`?t=light` and the other Share-only keys) is ignored on a
  scene page: `UrlStateHost` drops those keys without applying them, so a
  card link always opens dark. `?to=` is a page key and stays.
- **The photo's look is the exception** on a scene whose `linkKeys` carry it
  (`LOOK_KEYS`, the card): `SceneHost` dresses the photo from the link's `h` and `a`
  (`linkLook`; unknown ids are dropped, and a link with none falls back to the
  scene's outfit), and `UrlStateHost` keeps those two keys in the address
  bar (`linkKeys`), so a reload keeps the sender's outfit. It lives in
  the scene's memory like the rest, so the recipient's own saved look is
  untouched.
- **Bring the party with you** calls `keepScene()`, which saves what the scene
  shows now, the visitor's changes included.

A new scene page is a row in `PAGE_SCENES`. No component checks the path.

**Other themes.** A visitor can still switch to Light or Xanga on the card
(in memory, like the rest of the scene). The party needs the dark theme's
stars, so then the envelope drops its sound line, the stand and lights are
gone, and the "Like the party?" card says the party plays in the dark theme
instead of offering to keep it. The card sizes itself by its own width
(container queries), because Xanga puts the page in a narrow column.

## 4. Each year

1. Edit `data/greetings.json`: `year`, `message`, and maybe `openLights`,
   `explore` and `copy` (every other word on the card: buttons, headings,
   hints; `{name}` and `{maxWords}` are filled in). The photo's outfit is the
   scene's, in `lib/sceneModel.ts`.
2. `npm run build`, then `npm run greetings:og` to redo the link preview
   (`public/images/greetings/og.png`) and, if the winter sky changed,
   `npm run greetings:backgrounds` for the call backgrounds
   (`public/backgrounds/`).
3. Turn `FEATURES.greetingsCard` on for the season, and off after.
