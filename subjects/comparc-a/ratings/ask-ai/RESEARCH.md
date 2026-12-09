# Ask AI about a selection: research notes

Gathered 2026-12-09 by web search and by reading the pages listed. Nothing here was tested in a browser (browser work is a separate, later step: see SPEC.md section 10). Each finding says how sure it is. "Official" means the vendor's own documentation.

## 1. Links that open a new chat with text already typed

### 1.1 Claude

| Fact | Source | Confidence |
|---|---|---|
| `https://claude.ai/new?q=<url encoded text>` opens a new chat with the text in the prompt field | Stack Overflow answer of 31 Dec 2024, confirmed again in a comment of Oct 2025: https://stackoverflow.com/questions/79319474/ | high (two independent reports, matches the official desktop scheme below) |
| It only prefills. The official text for the same route in the desktop app: "If you include `q`, the prompt field is prefilled with that text so you can review and send it." | Official: https://support.claude.com/en/articles/14729294-open-claude-desktop-with-a-link | high |
| Claude has no auto send by URL. A Reddit thread asks for one because ChatGPT has it and Claude does not | https://www.reddit.com/r/ClaudeAI/comments/1kvuz7u/ (title and search excerpt only; the page could not be fetched) | medium |
| Length: "Prompt text passed in `q` is truncated to roughly 14,000 characters" | Official, same help article (written for the `claude://claude.ai/new?q=` desktop link) | high for the desktop link, assumed for the web link |
| Logged out: the visitor goes through sign in and the prompt is kept | README of the open source `ask-ai-widget` (services table): https://github.com/agilek/ask-ai-widget | medium (third party, dated 2026) |
| An optional `incognito` parameter exists for an incognito chat | https://folge.me/tools/prompt-to-url | low (third party; not used by this design) |
| Mobile: the documented `https://claude.ai/...` universal links are for Claude Code routes; a chat link opens in the browser, or the system may hand it to the app | Official: https://support.claude.com/en/articles/14898120-open-the-claude-mobile-app-with-a-link ; general remark in the folge.me FAQ | medium. Whether the phone app keeps `q` for a chat is not documented |

### 1.2 ChatGPT

| Fact | Source | Confidence |
|---|---|---|
| `https://chatgpt.com/?q=<url encoded text>` puts the text in a new chat. It is unofficial but widely used (browser search engine entries, "ask about this" bookmarklets) | https://www.s-anand.net/blog/tag/llms/ ("?q=... prefills in a new chat and often auto-submits, especially small text"); OpenAI community thread https://community.openai.com/t/query-parameters-in-chatgpt/1027747 | high |
| Other parameters people use: `model=<id>`, `hints=search` (also image, think, research, shopping, study, canvas), `temporary-chat=true` | same two sources; https://folge.me/tools/prompt-to-url ; https://trevorfox.com/2025/11/chatgpt-hints-and-modes-exploring-the-growth-opportunities-behind-them/ | medium (unofficial, values change with the product). Not used by this design: the reader's own default model and mode apply |
| Auto send: originally the text was "automatically inserted into the chat input and submitted, without requiring user confirmation" | Tenable advisory TRA-2025-22: https://www.tenable.com/security/research/tra-2025-22 | high |
| Auto send was then restricted. Tenable reported it as a prompt injection route in April 2025; on 11 Jul 2025 OpenAI replied that they "implemented auto-submit protections based on the sec-fetch-site header" | same advisory | high |
| What this means for a link clicked on another site: the browser sends `Sec-Fetch-Site: cross-site`, so ChatGPT may only prefill and wait for Enter. A URL typed in the address bar sends `none` and may still send by itself | inference from the advisory | medium |
| A 2026 report still says a click from another site sends by itself: the `ask-ai-widget` services table lists ChatGPT as "yes, auto-submits (verified Oct 2026)" | https://github.com/agilek/ask-ai-widget | medium. It conflicts with the row above, so the design must work either way |
| Logged out: chatgpt.com works without an account, and one write up says the link "auto-sends when logged out, not always when logged in" | search excerpt of https://www.calameo.com/books/0083253619cdabe2d0f30 | low |
| Length: "ChatGPT supports up to 6,000 characters" in the link | FAQ of https://folge.me/tools/prompt-to-url (their own tool stops at 4,000 characters) | low (one third party claim) |

Conclusion for the design: for ChatGPT the page cannot promise either behaviour. The user already accepted both ("if the link sends the question by itself, that is acceptable"). Claude prefills only, which is what the user asked for.

### 1.3 How long a link may be

| Layer | Limit | Source |
|---|---|---|
| Cloudflare edge (both sites are served through a CDN of this kind) | 16 KB URL in the connection limits page; the 414 page says 32 KB | https://developers.cloudflare.com/support/troubleshooting/http-status-codes/4xx-client-error/error-414/ ; summary table at https://pulsetic.com/errors/414-request-uri-too-large/ |
| Common origin servers | nginx 8 KB request line, Apache 8,190 bytes, IIS 4,096 bytes of URL | same summary table |
| Claude's own cut | about 14,000 characters of `q` | official help article above |
| Rule of thumb in tools that build such links | "commonly around 2,000 to 8,000 characters"; default cap 4,000 characters of prompt; another generator recommends 2,000 | https://github.com/agilek/ask-ai-widget (FAQ) ; https://u2l.ai/tools/claude-prompt-link-generator |
| Encoding growth | `encodeURIComponent` turns a space, a newline, a backslash and each brace into three characters. English prose grows by about 1.25, text full of TeX by about 1.6, non ASCII text by up to 3 per byte | arithmetic; the widget's FAQ says "up to about 3x for non-ASCII" |

Decision taken from this (SPEC.md 5.2): the whole link is at most 6,000 characters after encoding. That is under every server limit above with room to spare, under Claude's cut, and it holds about 700 words of prose with the prompt and the context. Over that, the prompt goes to the clipboard and the plain new chat page opens.

Why not cut the selection to fit instead: with ChatGPT a cut prompt may be sent by itself before the reader can replace it, which wastes a message and answers the wrong question. The clipboard route is what the `ask-ai-widget` does for the two services that ignore `q` (it copies the prompt, says so in a polite live region, and opens the site).

### 1.4 Opening the tab

- `window.open(url, '_blank', 'noopener')` returns `null` even when the tab opens: "If this feature is set, the new window will not have access to the originating window via `Window.opener` and returns `null`." So the return value cannot tell a blocked pop-up from an opened one. MDN: https://developer.mozilla.org/en-US/docs/Web/API/Window/open . A Stack Overflow question exists about exactly this: https://stackoverflow.com/questions/79776082/
- A real link (`<a href target="_blank" rel="noopener noreferrer">`) that the reader clicks is not a pop-up, keeps middle click and "copy link address", and needs no detection. The `ask-ai-widget` uses real links for this reason and warns that the address must be computed synchronously, never after an `await`, "or browsers block the new tab".
- A key press counts as a user gesture for `window.open`, except Escape (general browser behaviour, not checked against a source here).

Decision (SPEC.md 5.1): the button is a real link. The keyboard shortcut uses `window.open` with `noopener,noreferrer` and decides whether it worked from whether this page lost focus.

### 1.5 Privacy wording used by a similar tool

The `ask-ai-widget` README: the widget makes no network requests and has no storage; "Clicking a button opens the AI service you chose, and the text is sent to that service by the browser, exactly as if the visitor had pasted it." It also warns that the selection placeholder "includes text the visitor highlighted". The Help note in SPEC.md 8 says the same thing in the app's own voice.

## 2. How other reading tools offer an action on selected text

| Tool | What appears | Where | Source | Lesson |
|---|---|---|---|---|
| Medium (reading) | a small dark toolbar with highlight, respond and share | above the selection, centred, when the mouse is released; gone when the selection goes | https://help.medium.com/hc/en-us/articles/214406358-About-highlights ; a rebuild of it: https://www.bennadel.com/blog/3439-creating-a-medium-inspired-text-selection-directive-in-angular-5-2-10.htm | Show only after the pointer is released, never while dragging. It covers the line above |
| Notion | the formatting toolbar, with Ask AI as an entry; also Ask AI in the block menu in the left margin | above the selection; block menu beside the block | https://www.notion.com/help/guides/5-ways-to-get-more-value-out-of-your-reading-list-with-notion-ai ("highlight the text ..., open the `Ask AI` menu"); https://www.notion.com/help/writing-and-editing-basics | A plain text label ("Ask AI") is enough. A margin entry beside the block works for block level actions |
| Kindle | after press, hold and drag: a menu with Highlight, Note, Share, Search; a dictionary card for one word | beside the selection, placed where there is room on the page | https://goodereader.com/blog/kindle/kindle-changes-how-highlighting-notes-and-definitions-work ("adaptive to the page"); https://www.clippings.io/how-to-highlight-on-kindle/ | On touch the action comes after the selection settles, and its place adapts |
| Google Docs | three small buttons: Add comment, Suggest edits, Add emoji reaction | on the right margin of the page, level with the selection | Official: https://support.google.com/docs/answer/65129 ("On the right margin, click Add emoji reaction") | A side button never covers text. |
| Google Docs, the complaint | readers ask how to turn that margin button off because it "gets in my way when I do anything at the right margin" | | https://support.google.com/docs/thread/240742925/ ; https://www.reddit.com/r/googledocs/comments/12mky66/ | A margin button must exist only while something is selected, be small, and never sit where the reader works. In this app nothing else lives in the notes margin |
| Arc | "Ask on Page" was a mode of Cmd F, not a selection button; it was later removed | the find bar | https://news.ycombinator.com/item?id=37753840 ; https://www.reddit.com/r/ArcBrowser/comments/1mt8qur/ | A keyboard route matters as much as the pointer one |
| iOS and Android browsers | the system's own callout (Copy, Look Up, Share) | above the selection, with drag handles below its ends | general platform behaviour, not looked up | On touch, a page's own button must stay clear of both: below the selection, past the handles |

What the design takes from this (SPEC.md 3):

1. The button appears when the selection is finished (pointer released, or the keys have rested), not while it is being made.
2. One action, one plain text label naming the service, no icon row.
3. It sits beside the selected line in the right margin when the margin has room (the Google Docs place, which matches the user's words "the side button" and this app's rule that nothing floats over the reading column), and directly under the selection when there is no margin (phones, narrow windows, wide cards).
4. It goes when the selection goes. No timer, no hover delay.
5. A shortcut (Option A, or `a`) does the same thing without the button.

## 3. Facts about this code base that the design leans on

Read in `subjects/comparc-a/web-app` (comparc-b has the same `src`, checked with `diff -rq`) and in `skill/`.

- KaTeX 0.19.1, rendered with `katex.renderToString(tex, { displayMode, throwOnError: false, strict: false })` (`components/Render.tsx`). No `output` option, so each formula carries MathML with `<annotation encoding="application/x-tex">` holding the TeX source. A display block also has `aria-label` equal to the TeX.
- Every top level block of the notes is a child of an element with class `flow` and has its DOM id (`bid`) when the parser gave it one; `RUN_OF_BLOCK[domId]` and `SLIDE_RUNS` (`lib/content.ts`, public face `lib/slides.ts`: `runOfBlock`) give the slides mapped to a block; `SLIDES[key]` has `n`, `title`, `lec`; `DECK[lec]` is the deck.
- `section.sec` and `section.chapter` carry `aria-labelledby` with the section and chapter ids; `CHAPTER_BY_ID`, `TITLE_BY_ID`, `LECTURES` (`label`, `title`) resolve them. Practice questions have the DOM id `practice-<key>` and `DOC.questions` has `key`, `n`, `secId` and the block's `bid`; Revise items hold a "Show in notes" link (`a.rv-context`) whose `href` is the block's id.
- Free keys: `lib/shortcuts.ts` uses j k s p r f t b l o d g and the template adds h. Option Shift A belongs to the pin board. Plain `a` and Option A are free in both.
- Storage: `site.ts` and `publish.ts` read a storage prefix as a quoted word followed by one of `:v1 :scroll :sol :pins :panel :figdark :study :slidelink :scroll-lec -slides`. A key ending in `:site-prefs` is not read as a prefix (the course key `comparc:course-prefs` already relies on this).
- `site.check.ts` (working copy of 2026-12-09, which has uncommitted changes from other work: a zip download script, icons, `writeHome`) takes the first inline `<script>` of the home page and requires it to hold no `http` and no `//` outside comment lines; the rest of the page may hold no `src=` or `href=` followed by a quote and `http`, no `@import` and no `url(` in any letter case; the page may hold no em or en dash; `checkSite` compares `docs/index.html` byte for byte with `renderIndex(manifest)`. The home page is 13,519 bytes there.
- Sizes: `docs/comparc-b/index.html` is 17,424,895 bytes (16.62 MB); `maxHtmlMB` is 17 (17,825,792 bytes); 400,897 bytes are free.
- `subjects/` holds comparc-a, comparc-b and comparc-plan. The Operating Systems page in `docs/os/` has no project in this repo, so it gets no Ask button until it is published again from its own project.
