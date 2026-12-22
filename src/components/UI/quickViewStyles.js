/* The readable pages: white paper, black type, one accent.

   Motion, and what each piece is for:
     name + photo    one entrance: the name rises, the photo opens
     project images  open as they are scrolled to, so the eye lands on the work
     section rules   draw across as a section begins
     nav underline   slides to the section being read
   Scroll effects use CSS view timelines. Where those are missing, or motion is
   reduced, everything is simply there: nothing is ever hidden waiting for a
   script. */
export const INK = '#111113'
export const ACCENT = '#cf3a0c'

export const QV_CSS = `
.qv { --ink: ${INK}; --accent: ${ACCENT}; --out: cubic-bezier(0.16,1,0.3,1); font-family: 'Schibsted Grotesk', 'Helvetica Neue', Arial, sans-serif; color: var(--ink); background: #fff; color-scheme: light; caret-color: var(--accent); }
.qv ::selection { background: var(--accent); color: #fff; }
.qv a:focus-visible, .qv button:focus-visible, .qv summary:focus-visible { outline: 2px solid var(--accent); outline-offset: 4px; border-radius: 2px; }
.qv { scrollbar-width: thin; scrollbar-color: #b9b9be transparent; }
.qv h1, .qv h2, .qv h3 { font-weight: 800; letter-spacing: -0.035em; text-wrap: balance; }
.qv p { text-wrap: pretty; }

.qv-btn { display: inline-flex; align-items: center; gap: 8px; border-radius: 6px; background: var(--accent); color: #fff; font-weight: 700; transition: background-color 0.2s; }
.qv-btn:hover { background: var(--ink); }
.qv-btn svg { transition: transform 0.35s var(--out); }
.qv-btn:hover svg { transform: translateY(2px); }
.qv-btn.is-plain { background: transparent; color: var(--ink); box-shadow: inset 0 0 0 1.5px var(--ink); }
.qv-btn.is-plain:hover { background: var(--ink); color: #fff; }
.qv-btn.is-plain:hover svg { transform: none; }

/* A link's underline wipes out to the right and back in from the left. */
.qv-link { display: inline-flex; align-items: center; gap: 4px; padding: 4px 0; font-weight: 700; background: linear-gradient(currentColor, currentColor) 0 calc(100% - 2px) / 100% 1.5px no-repeat; transition: background-size 0.35s var(--out), color 0.2s; }
.qv-link:hover { color: var(--accent); background-size: 0 1.5px; background-position: 100% calc(100% - 2px); }
.qv-link svg { transition: transform 0.35s var(--out); }
.qv-link:hover svg { transform: translate(2px, -2px); }

.qv-nav a { position: relative; padding: 6px 0; }
.qv-nav-line { position: absolute; left: 0; bottom: 0; height: 2px; width: 1px; transform-origin: 0 50%; background: var(--accent); transition: transform 0.45s var(--out), opacity 0.2s; }

.qv-rule { height: 2px; background: var(--ink); transform-origin: 0 50%; }
.qv-shot { overflow: hidden; border-radius: 6px; background: #f4f4f3; }
.qv-shot > * { display: block; width: 100%; height: 100%; object-fit: cover; object-position: top; }
.qv-shot.is-chart > * { object-fit: contain; }
.qv-more summary { list-style: none; cursor: pointer; }
.qv-more summary::-webkit-details-marker { display: none; }
.qv-more summary svg { transition: transform 0.3s var(--out); }
.qv-more[open] summary svg { transform: rotate(45deg); }

@media (prefers-reduced-motion: no-preference) {
  .qv-name { display: inline-block; overflow: hidden; vertical-align: bottom; padding: 0.06em 0.06em 0.14em 0; margin: -0.06em -0.06em -0.14em 0; }
  .qv-name > span { display: inline-block; animation: qv-up 0.9s var(--out) both; animation-delay: var(--d, 0ms); }
  .qv-in { animation: qv-in 0.8s var(--out) both; animation-delay: var(--d, 0ms); }
  .qv-photo { animation: qv-open 1.2s var(--out) 0.25s both; }
  .qv-more[open] p { animation: qv-in 0.4s var(--out) both; }
  .qv-fresh { animation: qv-in 0.6s var(--out) both; animation-delay: var(--d, 0ms); }

  @supports (animation-timeline: view()) {
    .qv-photo img { animation: qv-drift linear both; animation-timeline: view(); }
    .qv-rule { animation: qv-draw linear both; animation-timeline: view(); animation-range: entry 0% cover 30%; }
    .qv-shot { animation: qv-reveal linear both; animation-timeline: view(); animation-range: entry 5% cover 32%; }
    .qv-shot > * { animation: qv-settle linear both; animation-timeline: view(); animation-range: entry 5% cover 45%; }
  }
}
@keyframes qv-up { from { transform: translateY(105%); } }
@keyframes qv-in { from { opacity: 0; transform: translateY(14px); } }
@keyframes qv-open { from { clip-path: inset(0 50% 0 0 round 6px); } to { clip-path: inset(0 0 0 0 round 6px); } }
@keyframes qv-drift { from { transform: scale(1.12) translateY(-3%); } to { transform: scale(1.12) translateY(3%); } }
@keyframes qv-draw { from { transform: scaleX(0.06); } to { transform: none; } }
@keyframes qv-reveal { from { clip-path: inset(14% 9% 14% 9% round 6px); } to { clip-path: inset(0 0 0 0 round 6px); } }
@keyframes qv-settle { from { transform: scale(1.14); } to { transform: none; } }
`
