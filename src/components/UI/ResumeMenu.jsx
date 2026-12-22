import { useEffect, useRef, useState } from 'react'
import { ChevronDown, Download } from 'lucide-react'
import { resumes } from '../../data/portfolio'

/* The résumé button. On a role page it downloads that role's PDF; elsewhere
   it opens a short list so the right one is two clicks away. */
export default function ResumeMenu({ resumeId, small }) {
  const [open, setOpen] = useState(false)
  const box = useRef(null)
  const size = small ? 'px-3.5 py-1.5 text-[12.5px]' : 'px-6 py-3 text-[15px]'
  const button = `inline-flex items-center gap-1.5 rounded-full bg-[#0066cc] font-medium text-white transition-opacity hover:opacity-90 ${size}`

  useEffect(() => {
    if (!open) return undefined
    const away = (e) => !box.current?.contains(e.target) && setOpen(false)
    const esc = (e) => {
      if (e.key !== 'Escape') return
      setOpen(false)
      box.current?.querySelector('button')?.focus()
    }
    document.addEventListener('pointerdown', away)
    document.addEventListener('keydown', esc)
    return () => {
      document.removeEventListener('pointerdown', away)
      document.removeEventListener('keydown', esc)
    }
  }, [open])

  const own = resumes.find((r) => r.id === resumeId)
  if (own) {
    return (
      <a href={own.url} download className={button}>
        {small ? 'Résumé' : 'Download résumé'} <Download size={small ? 13 : 16} />
      </a>
    )
  }

  return (
    <div ref={box} className="relative">
      <button type="button" aria-expanded={open} onClick={() => setOpen((o) => !o)} className={button}>
        {small ? 'Résumé' : 'Download résumé'} <ChevronDown size={small ? 13 : 16} />
      </button>
      {open && (
        <ul
          className={`absolute top-full z-40 mt-2 w-60 rounded-2xl bg-white p-1.5 text-left text-[#1d1d1f] shadow-[0_12px_40px_-8px_rgba(0,0,0,0.3),0_0_0_1px_rgba(0,0,0,0.06)] ${
            small ? 'right-0' : 'left-1/2 -translate-x-1/2'
          }`}
        >
          {resumes.map((r) => (
            <li key={r.id}>
              <a
                href={r.url}
                download
                onClick={() => setOpen(false)}
                className="qv-item flex items-center justify-between rounded-xl px-4 py-3 text-[15px] font-medium hover:bg-black/5"
              >
                {r.label} <Download size={15} className="text-black/50" />
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
