import { useState } from 'react'
import { Download, ExternalLink, FileText, CheckCircle2, Eye, FileCode2, ZoomIn, ZoomOut } from 'lucide-react'
import { profile, resumes as RESUMES, experience, projects, education, competitionsAndLeadership } from '../../../data/portfolio'

export default function ResumeApp() {
  const [activeResume, setActiveResume] = useState(RESUMES[0])
  const [viewMode, setViewMode] = useState('reader') // 'reader' | 'pdf'
  const [textSize, setTextSize] = useState('normal') // 'normal' | 'large'

  return (
    <div className="h-full w-full bg-zinc-950 text-zinc-100 flex flex-col overflow-hidden select-text relative">
      {/* Top Action Header */}
      <div className="bg-zinc-900 border-b border-zinc-800 px-4 py-2.5 flex flex-col gap-2 z-10 shrink-0 shadow-md">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 rounded-lg bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
              <FileText size={18} />
            </div>
            <div>
              <div className="text-xs font-bold text-white flex items-center gap-2">
                <span>{activeResume.filename}</span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-500/30 font-semibold">
                  {activeResume.badge}
                </span>
              </div>
              <div className="text-[10px] font-mono text-zinc-400">
                {profile.name} • {activeResume.description}
              </div>
            </div>
          </div>

          {/* Mode Switcher & Download Buttons */}
          <div className="flex items-center gap-2">
            {/* View Mode Toggle: Reader vs Raw PDF */}
            <div className="flex items-center bg-zinc-950 p-0.5 rounded-lg border border-zinc-800">
              <button
                type="button"
                onClick={() => setViewMode('reader')}
                className={`flex items-center gap-1 px-2.5 py-1 rounded text-xs font-medium transition cursor-pointer ${
                  viewMode === 'reader'
                    ? 'bg-emerald-600 text-white font-semibold shadow-sm'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
                title="Crystal-Clear Native Reader View (Optimized for Screen Reading)"
              >
                <Eye size={13} />
                <span>Clear Reader</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('pdf')}
                className={`flex items-center gap-1 px-2.5 py-1 rounded text-xs font-medium transition cursor-pointer ${
                  viewMode === 'pdf'
                    ? 'bg-emerald-600 text-white font-semibold shadow-sm'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
                title="Embedded PDF Document"
              >
                <FileCode2 size={13} />
                <span>PDF View</span>
              </button>
            </div>

            {/* Text Zoom for Reader View */}
            {viewMode === 'reader' && (
              <button
                type="button"
                onClick={() => setTextSize((s) => (s === 'normal' ? 'large' : 'normal'))}
                className="px-2 py-1 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 border border-zinc-700 text-xs font-mono rounded-lg transition cursor-pointer"
                title="Toggle Text Size"
              >
                {textSize === 'normal' ? 'Text A+' : 'Text A-'}
              </button>
            )}

            {/* Download & Open Buttons */}
            <a
              href={activeResume.url}
              download={activeResume.filename}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-lg transition shadow-md shadow-emerald-600/30 cursor-pointer active:scale-95"
            >
              <Download size={13} />
              <span>Download PDF</span>
            </a>
            <a
              href={activeResume.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-zinc-700 text-xs font-medium rounded-lg transition cursor-pointer"
            >
              <ExternalLink size={13} />
              <span>New Tab</span>
            </a>
          </div>
        </div>

        {/* Resume Category Selector Tabs */}
        <div className="flex items-center gap-1.5 pt-1 border-t border-zinc-800/80 overflow-x-auto pb-0.5">
          <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-wider mr-1">Version:</span>
          {RESUMES.map((res) => {
            const isActive = activeResume.id === res.id
            return (
              <button
                key={res.id}
                onClick={() => setActiveResume(res)}
                className={`px-2.5 py-1 text-xs font-mono rounded transition flex items-center gap-1.5 shrink-0 cursor-pointer ${
                  isActive
                    ? 'bg-zinc-800 text-emerald-300 border border-emerald-500/40 font-semibold shadow-sm'
                    : 'bg-zinc-950/60 text-zinc-400 border border-zinc-800 hover:text-zinc-200 hover:bg-zinc-800/50'
                }`}
              >
                <span>{res.label}</span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 w-full bg-zinc-900 overflow-hidden relative flex flex-col">
        {viewMode === 'reader' ? (
          /* CRYSTAL-CLEAR NATIVE READER VIEW: 100% Sharp & Effortless to Read */
          <div className="flex-1 w-full overflow-y-auto px-3 sm:px-6 py-6 bg-zinc-950/90 flex justify-center">
            <div
              className={`w-full max-w-3xl bg-white text-zinc-900 shadow-2xl rounded-sm p-6 sm:p-10 border border-zinc-300 my-auto ${
                textSize === 'large' ? 'text-[15px] leading-relaxed' : 'text-[13.5px] leading-normal'
              }`}
            >
              {/* Header — built from data/portfolio.js so it always matches the PDF */}
              <div className="text-center border-b border-zinc-300 pb-4 mb-5">
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-950 font-serif">{profile.name}</h1>
                <div className="text-xs sm:text-sm font-semibold text-emerald-800 mt-1">{activeResume.headline}</div>
                <div className="text-[11.5px] text-zinc-600 mt-1.5 flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5">
                  <span>Jamshedpur, India</span>
                  <span>•</span>
                  <a href={`mailto:${profile.email}`} className="text-blue-700 hover:underline">{profile.email}</a>
                  <span>•</span>
                  <a href={profile.linkedin} target="_blank" rel="noreferrer" className="text-blue-700 hover:underline">LinkedIn</a>
                  <span>•</span>
                  <a href={profile.github} target="_blank" rel="noreferrer" className="text-blue-700 hover:underline">GitHub</a>
                </div>
              </div>

              <ReaderSection title="Summary">
                <p className="text-zinc-800">{activeResume.summary}</p>
              </ReaderSection>

              <ReaderSection title="Education">
                <div className="flex justify-between items-baseline font-bold text-zinc-950">
                  <span>{education.institution}</span>
                  <span className="text-xs font-semibold text-zinc-600">{education.startYear} – {education.endYear}</span>
                </div>
                <div className="text-xs text-zinc-700 italic mb-1">{education.degree} • CGPA: {education.cgpa}</div>
                <ul className="list-disc list-outside ml-4 text-zinc-800 space-y-0.5">
                  <li>{education.school}</li>
                </ul>
              </ReaderSection>

              <ReaderSection title="Experience">
                <div className="flex justify-between items-baseline font-bold text-zinc-950">
                  <span>{experience.title}</span>
                  <span className="text-xs font-semibold text-zinc-600">{experience.period}</span>
                </div>
                <div className="flex justify-between items-baseline text-xs text-zinc-700 italic mb-1">
                  <span><span className="font-semibold text-zinc-800">{experience.org}</span> · {experience.context}</span>
                  <span>{experience.location}</span>
                </div>
                <ul className="list-disc list-outside ml-4 text-zinc-800 space-y-0.5">
                  {activeResume.experience.map((k) => <li key={k}>{experience.bullets[k]}</li>)}
                </ul>
              </ReaderSection>

              <ReaderSection title="Projects">
                {activeResume.projectIds.map((id) => {
                  const p = projects.find((x) => x.id === id)
                  if (!p) return null
                  const link = p.repo || p.demo
                  return (
                    <div key={id} className="mb-3 last:mb-0">
                      <div className="font-bold text-zinc-950">
                        {link ? (
                          <a href={link} target="_blank" rel="noreferrer" className="text-blue-800 hover:underline">{p.title}: {p.subtitle}</a>
                        ) : (
                          <span>{p.title}: {p.subtitle}</span>
                        )}
                      </div>
                      <div className="text-xs text-zinc-600 italic mb-1">{p.tech.join(', ')}</div>
                      <ul className="list-disc list-outside ml-4 text-zinc-800 space-y-0.5">
                        {(p.resumeBullets || [p.summary]).map((b, i) => <li key={i}>{b}</li>)}
                      </ul>
                    </div>
                  )
                })}
              </ReaderSection>

              <ReaderSection title="Achievements & Leadership" last>
                <ul className="list-disc list-outside ml-4 text-zinc-800 space-y-1">
                  {competitionsAndLeadership.competitions.map((c) => (
                    <li key={c.title}><strong>{c.title}:</strong> {c.detail}</li>
                  ))}
                  {competitionsAndLeadership.leadership.map((l) => (
                    <li key={l.role}><strong>{l.role}, {l.org}:</strong> {l.detail}</li>
                  ))}
                </ul>
              </ReaderSection>
            </div>
          </div>
        ) : (
          /* EMBEDDED PDF DOCUMENT VIEW */
          <div className="flex-1 w-full bg-zinc-900 overflow-hidden relative flex flex-col">
            <iframe
              key={activeResume.url}
              src={`${activeResume.url}#view=FitH&toolbar=0`}
              title={`Adarsh Sahu - ${activeResume.label}`}
              className="w-full h-full border-0 bg-white"
            />
          </div>
        )}

        {/* Fallback & Quick Download Banner at bottom */}
        <div className="bg-zinc-950 border-t border-zinc-800 py-2 px-4 flex flex-wrap items-center justify-between text-xs text-zinc-400 shrink-0 gap-2">
          <div className="flex items-center gap-2">
            <CheckCircle2 size={14} className="text-emerald-400" />
            <span className="text-[11px]">Official Resume • NIT Jamshedpur • {activeResume.label}</span>
          </div>
          <div className="flex items-center gap-3">
            <a
              href={activeResume.url}
              download={activeResume.filename}
              className="font-mono text-xs text-emerald-400 hover:text-emerald-300 font-semibold underline"
            >
              Direct download ({activeResume.filename})
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}

function ReaderSection({ title, last, children }) {
  return (
    <section className={last ? '' : 'mb-4'}>
      <h2 className="text-xs font-bold text-zinc-950 uppercase tracking-wider border-b border-zinc-400 pb-0.5 mb-1.5">{title}</h2>
      {children}
    </section>
  )
}
