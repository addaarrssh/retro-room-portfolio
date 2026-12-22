import { useEffect, useRef, useState } from 'react'
import { ChevronDown, Download } from 'lucide-react'
import { resumes } from '../../data/portfolio'

/* The résumé button. On a role page it downloads that role's PDF; elsewhere
   it opens a short list so the right one is two clicks away. */
export default function ResumeMenu({ resumeId, small }) {
  const [open, setOpen] = useState(false)
  const box = useRef(null)
  const size = small ? 'px-3.5 py-2 text-[13.5px]' : 'px-5 py-3 text-[15px]'
  const button = `qv-btn ${size}`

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
          className={`absolute top-full z-40 mt-2 w-60 qv-fresh rounded-[8px] bg-white p-1.5 text-left text-[#111113] shadow-[0_16px_40px_-12px_rgba(0,0,0,0.35),0_0_0_1px_rgba(0,0,0,0.12)] ${
            small ? 'right-0' : 'left-0'
          }`}
        >
          {resumes.map((r) => (
            <li key={r.id}>
              <a
                href={r.url}
                download
                onClick={() => setOpen(false)}
                className="qv-item flex items-center justify-between px-4 py-3 text-[15px] font-medium rounded-[5px] hover:bg-[#111113] hover:text-white"
              >
                {r.label} <Download size={15} className="opacity-60" />
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
