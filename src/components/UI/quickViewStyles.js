/* Browser surfaces and the one entrance moment. The hero rises in once, in
   sequence; nothing else animates on scroll. Under reduced motion it simply
   appears. */
export const QV_CSS = `
.qv { font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Display', 'SF Pro Text', 'Helvetica Neue', 'Inter', system-ui, sans-serif; font-feature-settings: 'kern'; scroll-behavior: smooth; color-scheme: light; }
.qv ::selection { background: rgba(0,102,204,0.18); }
.qv a:focus-visible, .qv button:focus-visible { outline: 2px solid #0066cc; outline-offset: 3px; border-radius: 999px; }
.qv a.qv-item:focus-visible { border-radius: 12px; }
.qv::-webkit-scrollbar { width: 10px; }
.qv::-webkit-scrollbar-thumb { background: rgba(0,0,0,0.18); border-radius: 10px; border: 3px solid transparent; background-clip: content-box; }
.qv h1, .qv h2, .qv h3 { text-wrap: balance; }
.qv p { text-wrap: pretty; }
@media (prefers-reduced-motion: no-preference) {
  .qv-rise { animation: qv-rise 1.1s cubic-bezier(0.16,1,0.3,1) both; animation-delay: var(--d, 0ms); }
  .qv-photo { animation: qv-photo 1.6s cubic-bezier(0.16,1,0.3,1) 260ms both; }
}
@keyframes qv-rise { from { opacity: 0; transform: translateY(18px); filter: blur(6px); } to { opacity: 1; transform: none; filter: none; } }
@keyframes qv-photo { from { opacity: 0; transform: scale(0.965); } to { opacity: 1; transform: none; } }
`
