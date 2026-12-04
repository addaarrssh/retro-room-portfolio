import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Check, ChevronRight, Download, Mail, MapPin, Monitor } from 'lucide-react'
import {
  aboutParagraphs,
  education,
  experience,
  resumes,
  competitionsAndLeadership,
  learningNow,
  principles,
  profile,
  projects,
  skillGroups,
  timeline,
  toolbelt,
} from '../../data/portfolio'

/* ==========================================================================
   FlatSite — the portfolio without the room.

   Served at /?view=quick, to phones, to anything without WebGL, and to anyone
   who has asked their OS for reduced motion. Same content as the room, from
   data/portfolio.js, laid out like a product page: large type, generous
   space, light and dark bands, one photograph doing the emotional work.

   It scrolls inside its own container (html/body are overflow:hidden for the
   3D build), so the sticky nav and anchor jumps are scoped to that element.
   ========================================================================== */

const INK = '#1d1d1f'
const BLUE = '#0066cc'

const GithubIcon = ({ size = 16 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
    <path d="M9 18c-4.51 2-5-2-7-2" />
  </svg>
)

const NAV = [
  { id: 'work', label: 'Work' },
  { id: 'experience', label: 'Experience' },
  { id: 'about', label: 'About' },
  { id: 'resumes', label: 'Résumés' },
]

const FEATURED = 4

export default function FlatSite({ reason }) {
  const scroller = useRef(null)
  const [copied, setCopied] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  // The page scrolls inside its own container, so the browser's own jump to
  // #resumes happens before React has rendered the target. Do it ourselves.
  useEffect(() => {
    const id = window.location.hash.slice(1)
    if (id) document.getElementById(id)?.scrollIntoView({ block: 'start' })
  }, [])

  useEffect(() => {
    const el = scroller.current
    if (!el) return undefined
    const onScroll = () => setScrolled(el.scrollTop > 8)
    el.addEventListener('scroll', onScroll, { passive: true })
    return () => el.removeEventListener('scroll', onScroll)
  }, [])

  const jump = (e, id) => {
    e.preventDefault()
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    history.replaceState(null, '', `#${id}`)
  }

  const copyEmail = () => {
    // Rejects when the permission is denied; nothing here depends on it.
    navigator.clipboard?.writeText(profile.email)?.catch(() => {})
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const featured = projects.slice(0, FEATURED)
  const more = projects.slice(FEATURED)

  return (
    <div
      ref={scroller}
      data-flat-site
      className="qv h-full w-full overflow-y-auto overflow-x-hidden bg-white antialiased"
      style={{ color: INK }}
    >
      <style>{QV_CSS}</style>

      {/* ------------------------------------------------------------ nav */}
      <nav
        className={`sticky top-0 z-30 transition-[background-color,box-shadow] duration-300 ${
          scrolled
            ? 'bg-white/72 shadow-[0_1px_0_rgba(0,0,0,0.08)] backdrop-blur-xl backdrop-saturate-150'
            : 'bg-white/0'
        }`}
      >
        <div className="mx-auto flex h-12 max-w-[1080px] items-center justify-between px-5 sm:px-8">
          <a
            href="#top"
            onClick={(e) => jump(e, 'top')}
            className="flex items-center gap-2.5 text-[15px] font-semibold tracking-[-0.01em]"
          >
            <img src={profile.avatar} alt="" className="h-6 w-6 rounded-full object-cover" />
            {profile.name}
          </a>
          <div className="flex items-center gap-7">
            <div className="hidden items-center gap-7 md:flex">
              {NAV.map((n) => (
                <a
                  key={n.id}
                  href={`#${n.id}`}
                  onClick={(e) => jump(e, n.id)}
                  className="text-[12.5px] text-black/70 transition-colors hover:text-black"
                >
                  {n.label}
                </a>
              ))}
            </div>
            <a
              href="#resumes"
              onClick={(e) => jump(e, 'resumes')}
              className="rounded-full px-3.5 py-1.5 text-[12.5px] font-medium text-white transition-opacity hover:opacity-85"
              style={{ background: BLUE }}
            >
              Get résumé
            </a>
          </div>
        </div>
      </nav>

      {/* ----------------------------------------------------------- hero */}
      <header id="top" className="scroll-mt-12">
        <div className="mx-auto max-w-[1080px] px-5 pb-10 pt-14 text-center sm:px-8 sm:pt-20">
          <p className="qv-rise text-[17px] font-semibold sm:text-[21px]" style={{ '--d': '0ms' }}>
            {experience.title} at {experience.org}
            <span className="block text-black/40 sm:inline">
              <span className="hidden sm:inline"> · </span>NIT Jamshedpur ’28
            </span>
          </p>
          <h1
            className="qv-rise mt-3 text-[clamp(3rem,11vw,6rem)] font-semibold leading-[0.98] tracking-[-0.035em]"
            style={{ '--d': '80ms' }}
          >
            {profile.name}.
          </h1>
          <p
            className="qv-rise mx-auto mt-6 max-w-[34ch] text-[clamp(1.2rem,2.6vw,1.65rem)] font-medium leading-[1.3] tracking-[-0.015em] text-black/55"
            style={{ '--d': '160ms' }}
          >
            I build things that get used: honest ML, supply-chain optimisation and live platforms
            that ran real competitions.
          </p>

          <div
            className="qv-rise mt-9 flex flex-wrap items-center justify-center gap-x-6 gap-y-4"
            style={{ '--d': '240ms' }}
          >
            <a
              href="#resumes"
              onClick={(e) => jump(e, 'resumes')}
              className="rounded-full px-6 py-3 text-[15px] font-medium text-white transition-opacity hover:opacity-90"
              style={{ background: BLUE }}
            >
              Download résumé
            </a>
            <button
              onClick={copyEmail}
              className="group flex items-center gap-1 text-[15px] font-medium"
              style={{ color: BLUE }}
            >
              {copied ? 'Email copied' : 'Copy email'}
              {copied ? <Check size={16} /> : <ChevronRight size={16} className="transition-transform group-hover:translate-x-0.5" />}
            </button>
          </div>
        </div>

        <div className="mx-auto max-w-[1240px] px-3 sm:px-6">
          <div className="qv-photo relative overflow-hidden rounded-[28px] sm:rounded-[36px]">
            <img
              src="/portrait.jpg"
              srcSet="/portrait-1000.jpg 1000w, /portrait.jpg 2000w"
              sizes="(max-width: 1240px) 100vw, 1240px"
              alt={`${profile.name} on a hilltop above a valley road near Jamshedpur`}
              className="aspect-[4/5] w-full object-cover object-[38%_50%] sm:aspect-[16/9] sm:object-[50%_55%]"
              fetchPriority="high"
            />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/45 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-3 p-5 text-white sm:p-8">
              <div className="flex items-center gap-1.5 text-[13px] font-medium text-white/90 sm:text-[14px]">
                <MapPin size={14} />
                {profile.location}
              </div>
              <div className="flex items-center gap-2">
                <IconLink href={profile.github} label="GitHub">
                  <GithubIcon size={15} />
                </IconLink>
                <IconLink href={profile.linkedin} label="LinkedIn">
                  <span className="text-[13px] font-semibold">in</span>
                </IconLink>
                <IconLink href={`mailto:${profile.email}`} label="Email">
                  <Mail size={15} />
                </IconLink>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* ------------------------------------------------- numbers band */}
      <section className="mx-auto max-w-[1080px] px-5 py-24 sm:px-8 sm:py-32">
        <p className="max-w-[22ch] text-[clamp(2rem,5vw,3.5rem)] font-semibold leading-[1.08] tracking-[-0.03em]">
          Part of the team that grew a platform{' '}
          <span style={{ color: BLUE }}>3.5×</span> in five months.
        </p>
        <dl className="mt-16 grid grid-cols-2 gap-x-8 gap-y-12 sm:grid-cols-4">
          {[
            ['27K+', 'students on the platform'],
            ['~10×', 'monthly revenue in 5 months'],
            ['18K+', 'AI helper runs in 4 months'],
            ['14K+', 'OA questions in the bank'],
          ].map(([v, l]) => (
            <div key={l} className="border-t border-black/10 pt-5">
              <dt className="sr-only">{l}</dt>
              <dd className="text-[clamp(2.25rem,4.5vw,3.25rem)] font-semibold leading-none tracking-[-0.03em] tabular-nums">
                {v}
              </dd>
              <dd className="mt-3 text-[15px] leading-snug text-black/55">{l}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* ------------------------------------------------------- work */}
      <section id="work" className="scroll-mt-12 bg-[#f5f5f7] py-24 sm:py-32">
        <div className="mx-auto max-w-[1080px] px-5 sm:px-8">
          <SectionHead title="Selected work." lede="Built end to end, evaluated honestly, and in two cases run live in front of real users." />

          <div className="mt-14 grid gap-5 lg:grid-cols-2">
            {featured.map((p, i) => (
              <ProjectPanel key={p.id} p={p} wide={i === 0} />
            ))}
          </div>

          <h3 className="mt-24 text-[clamp(1.5rem,3vw,2rem)] font-semibold tracking-[-0.02em]">
            More projects.
          </h3>
          <div className="mt-8 grid gap-x-10 sm:grid-cols-2">
            {more.map((p) => (
              <ProjectRow key={p.id} p={p} />
            ))}
          </div>
        </div>
      </section>

      {/* -------------------------------------------------- experience */}
      <section id="experience" className="scroll-mt-12 bg-black py-24 text-white sm:py-32">
        <div className="mx-auto max-w-[1080px] px-5 sm:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="text-[clamp(2.5rem,6vw,4rem)] font-semibold leading-[1.02] tracking-[-0.035em]">
              Experience.
            </h2>
            <span className="text-[15px] text-white/55">{experience.period}</span>
          </div>

          <div className="mt-14 grid gap-12 lg:grid-cols-[1fr_1.35fr]">
            <div>
              <p className="text-[clamp(1.6rem,3vw,2.2rem)] font-semibold leading-[1.15] tracking-[-0.02em]">
                {experience.title}
                <br />
                <span className="text-white/50">{experience.org}</span>
              </p>
              <p className="mt-5 text-[15px] leading-relaxed text-white/60">
                {experience.context} · {experience.location}
              </p>
            </div>
            <ul className="divide-y divide-white/12 border-y border-white/12">
              {['growth', 'pipeline', 'ai', 'mock', 'reports'].map((k) => (
                <li key={k} className="py-5 text-[16px] leading-[1.55] text-white/85">
                  {experience.bullets[k]}
                </li>
              ))}
            </ul>
          </div>

          <h3 className="mt-24 text-[clamp(1.5rem,3vw,2rem)] font-semibold tracking-[-0.02em]">
            Competitions and leadership.
          </h3>
          <div className="mt-8 grid gap-x-10 sm:grid-cols-2">
            {competitionsAndLeadership.competitions.map((c) => (
              <div key={c.title} className="border-t border-white/12 py-6">
                <div className="text-[17px] font-semibold">{c.title}</div>
                <p className="mt-1.5 text-[15px] leading-[1.55] text-white/60">{c.detail}</p>
              </div>
            ))}
            {competitionsAndLeadership.leadership.map((l) => (
              <div key={l.role + l.org} className="border-t border-white/12 py-6">
                <div className="text-[17px] font-semibold">
                  {l.role} <span className="font-normal text-white/50">· {l.org}</span>
                </div>
                <p className="mt-1.5 text-[15px] leading-[1.55] text-white/60">{l.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------- about */}
      <section id="about" className="scroll-mt-12 py-24 sm:py-32">
        <div className="mx-auto max-w-[1080px] px-5 sm:px-8">
          <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
            <div>
              <img
                src={profile.avatar}
                alt={profile.name}
                className="h-28 w-28 rounded-full object-cover shadow-[0_12px_30px_-10px_rgba(0,0,0,0.35)]"
              />
              <h2 className="mt-8 text-[clamp(2.5rem,6vw,4rem)] font-semibold leading-[1.02] tracking-[-0.035em]">
                About.
              </h2>
            </div>
            <div className="space-y-6">
              {aboutParagraphs.map((para, i) => (
                <p
                  key={i}
                  className={
                    i === 0
                      ? 'text-[clamp(1.35rem,2.4vw,1.75rem)] font-medium leading-[1.35] tracking-[-0.015em]'
                      : 'text-[17px] leading-[1.6] text-black/65'
                  }
                >
                  {para}
                </p>
              ))}
            </div>
          </div>

          <div className="mt-20 rounded-[28px] bg-[#f5f5f7] p-7 sm:p-10">
            <div className="flex flex-wrap items-start justify-between gap-6">
              <div>
                <div className="text-[clamp(1.35rem,2.6vw,1.85rem)] font-semibold tracking-[-0.02em]">
                  {education.institution}
                </div>
                <div className="mt-1 text-[17px] text-black/60">{education.degree}</div>
              </div>
              <div className="flex gap-10">
                <Figure value={education.cgpa} label="CGPA" />
                <Figure value={`’${String(education.endYear).slice(2)}`} label={`${education.startYear} – ${education.endYear}`} />
              </div>
            </div>
            <p className="mt-6 max-w-[70ch] text-[15px] leading-[1.6] text-black/60">{education.note}</p>
            {education.school && (
              <p className="mt-2 text-[15px] leading-[1.6] text-black/45">{education.school}</p>
            )}
          </div>

          {/* principles */}
          <h3 className="mt-24 text-[clamp(1.5rem,3vw,2rem)] font-semibold tracking-[-0.02em]">
            How I work.
          </h3>
          <div className="mt-8 grid gap-x-12 gap-y-10 sm:grid-cols-2">
            {principles.map((pr) => (
              <div key={pr.title}>
                <div className="text-[19px] font-semibold leading-snug tracking-[-0.01em]">{pr.title}</div>
                <p className="mt-2 text-[16px] leading-[1.6] text-black/60">{pr.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------ skills */}
      <section className="bg-[#f5f5f7] py-24 sm:py-32">
        <div className="mx-auto max-w-[1080px] px-5 sm:px-8">
          <SectionHead title="Skills." lede="Only what has been used in a real project." />
          <dl className="mt-14 divide-y divide-black/10 border-y border-black/10">
            {skillGroups.map((g) => (
              <SpecRow key={g.id} label={g.label} items={g.skills.map((s) => s.name)} />
            ))}
            <SpecRow label="Toolbelt" items={toolbelt} />
            <SpecRow label="Learning now" items={learningNow} muted />
          </dl>
        </div>
      </section>

      {/* ---------------------------------------------------- timeline */}
      <section className="py-24 sm:py-32">
        <div className="mx-auto max-w-[1080px] px-5 sm:px-8">
          <SectionHead title="Timeline." />
          <ol className="mt-14 divide-y divide-black/10 border-y border-black/10">
            {timeline.map((t) => (
              <li key={t.year + t.title} className="grid gap-2 py-8 sm:grid-cols-[220px_1fr] sm:gap-10">
                <div className="text-[15px] font-medium tabular-nums text-black/45">{t.year}</div>
                <div>
                  <div className="text-[19px] font-semibold tracking-[-0.01em]">{t.title}</div>
                  <div className="mt-0.5 text-[15px] text-black/50">{t.org}</div>
                  <p className="mt-3 max-w-[68ch] text-[16px] leading-[1.6] text-black/65">{t.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ----------------------------------------------------- résumés */}
      <section id="resumes" className="scroll-mt-12 bg-[#f5f5f7] py-24 sm:py-32">
        <div className="mx-auto max-w-[1080px] px-5 sm:px-8">
          <SectionHead
            title="Three résumés. One for each role."
            lede="One page each, PDF. Pick the one that matches the position."
            center
          />
          <div className="mt-14 grid gap-5 md:grid-cols-3">
            {resumes.map((r) => (
              <a
                key={r.id}
                href={r.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex flex-col rounded-[28px] bg-white p-8 shadow-[0_2px_4px_rgba(0,0,0,0.02),0_12px_40px_-12px_rgba(0,0,0,0.12)] transition-[transform,box-shadow] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1 hover:shadow-[0_4px_8px_rgba(0,0,0,0.03),0_28px_60px_-16px_rgba(0,0,0,0.22)]"
              >
                <div className="text-[clamp(1.6rem,2.6vw,2rem)] font-semibold leading-tight tracking-[-0.025em]">
                  {r.label}
                </div>
                <p className="mt-3 flex-1 text-[15px] leading-[1.55] text-black/55">{r.description}</p>
                <span
                  className="mt-8 inline-flex items-center gap-1.5 text-[15px] font-medium"
                  style={{ color: BLUE }}
                >
                  <Download size={16} />
                  Download PDF
                  <ChevronRight size={15} className="transition-transform group-hover:translate-x-0.5" />
                </span>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------ footer */}
      <footer className="bg-white">
        <div className="mx-auto max-w-[1080px] px-5 py-24 text-center sm:px-8 sm:py-32">
          <h2 className="text-[clamp(2.75rem,8vw,5rem)] font-semibold leading-[1] tracking-[-0.04em]">
            Let’s talk.
          </h2>
          <p className="mx-auto mt-5 max-w-[40ch] text-[clamp(1.1rem,2vw,1.35rem)] leading-[1.4] text-black/55">
            {profile.availability}.
          </p>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
            <button
              onClick={copyEmail}
              className="flex items-center gap-2 rounded-full px-6 py-3 text-[15px] font-medium text-white transition-opacity hover:opacity-90"
              style={{ background: BLUE }}
            >
              {copied ? <Check size={16} /> : <Mail size={16} />}
              {copied ? 'Copied' : profile.email}
            </button>
            <a
              href={profile.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full border border-black/15 px-6 py-3 text-[15px] font-medium transition-colors hover:border-black/40"
            >
              LinkedIn
            </a>
            <a
              href={profile.github}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 rounded-full border border-black/15 px-6 py-3 text-[15px] font-medium transition-colors hover:border-black/40"
            >
              <GithubIcon size={15} /> GitHub
            </a>
          </div>

          {reason === 'quick' && (
            <a
              href="/"
              className="mt-10 inline-flex items-center gap-1.5 text-[15px] font-medium"
              style={{ color: BLUE }}
            >
              <Monitor size={16} /> Enter the 3D room <ChevronRight size={15} />
            </a>
          )}

          {/* Honest about what they are not seeing, and why. */}
          {reason !== 'no-webgl' && reason !== 'quick' && (
            <p className="mx-auto mt-10 max-w-[52ch] text-[14px] leading-relaxed text-black/50">
              There is a 3D version of this portfolio: a workspace you can look around, with a
              desktop you can actually use. Open this page on a laptop to see it.
            </p>
          )}
        </div>
        <div className="border-t border-black/10">
          <div className="mx-auto flex max-w-[1080px] flex-wrap justify-between gap-2 px-5 py-6 text-[12px] text-black/45 sm:px-8">
            <span>© {new Date().getFullYear()} {profile.name}</span>
            <span>{profile.location}</span>
          </div>
        </div>
      </footer>
    </div>
  )
}

/* ------------------------------------------------------------ pieces */

function SectionHead({ title, lede, center }) {
  return (
    <div className={center ? 'mx-auto max-w-[760px] text-center' : 'max-w-[760px]'}>
      <h2 className="text-[clamp(2.5rem,6vw,4rem)] font-semibold leading-[1.02] tracking-[-0.035em]">
        {title}
      </h2>
      {lede && (
        <p className="mt-5 text-[clamp(1.1rem,2vw,1.35rem)] leading-[1.4] text-black/55">{lede}</p>
      )}
    </div>
  )
}

function IconLink({ href, label, children }) {
  return (
    <a
      href={href}
      target={href.startsWith('http') ? '_blank' : undefined}
      rel="noopener noreferrer"
      aria-label={label}
      className="grid h-9 w-9 place-items-center rounded-full bg-white/18 text-white backdrop-blur-md transition-colors hover:bg-white/30"
    >
      {children}
    </a>
  )
}

function Figure({ value, label }) {
  return (
    <div>
      <div className="text-[clamp(2rem,4vw,2.75rem)] font-semibold leading-none tracking-[-0.03em] tabular-nums">
        {value}
      </div>
      <div className="mt-2 text-[13px] text-black/50">{label}</div>
    </div>
  )
}

function ProjectPanel({ p, wide }) {
  const href = p.demo || p.repo
  return (
    <article
      className={`flex flex-col rounded-[28px] bg-white p-7 sm:p-10 ${wide ? 'lg:col-span-2' : ''}`}
    >
      <div className="flex items-center gap-2.5 text-[14px] font-medium text-black/50">
        <span className="h-2 w-2 rounded-full" style={{ background: p.accent }} />
        {p.subtitle}
        {p.year && <span className="text-black/35">· {p.year}</span>}
      </div>
      <h3
        className={`mt-3 font-semibold leading-[1.05] tracking-[-0.03em] ${
          wide ? 'text-[clamp(2rem,4.5vw,3.25rem)]' : 'text-[clamp(1.75rem,3vw,2.25rem)]'
        }`}
      >
        {p.title}
      </h3>

      {p.metrics?.length > 0 && (
        <dl className={`mt-8 grid grid-cols-2 gap-x-6 gap-y-6 ${wide ? 'sm:grid-cols-4' : ''}`}>
          {p.metrics.map((m, i) => (
            <div key={i}>
              <dt className="sr-only">{m.label}</dt>
              <dd className="text-[clamp(1.5rem,2.6vw,2rem)] font-semibold leading-none tracking-[-0.025em] tabular-nums">
                {m.value}
              </dd>
              <dd className="mt-2 text-[13px] leading-snug text-black/50">{m.label}</dd>
            </div>
          ))}
        </dl>
      )}

      <p className={`mt-8 flex-1 text-[16px] leading-[1.6] text-black/65 ${wide ? 'max-w-[75ch]' : ''}`}>
        {p.description}
      </p>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
        <p className="text-[13px] text-black/45">{p.tech.join(' · ')}</p>
        {href && (
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex items-center gap-1 text-[15px] font-medium"
            style={{ color: BLUE }}
          >
            {p.demo ? 'Live demo' : 'View code'}
            <ArrowUpRight size={16} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </a>
        )}
      </div>
    </article>
  )
}

function ProjectRow({ p }) {
  const href = p.demo || p.repo
  const Tag = href ? 'a' : 'div'
  return (
    <Tag
      {...(href ? { href, target: '_blank', rel: 'noopener noreferrer' } : {})}
      className="group block border-t border-black/10 py-7"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="text-[19px] font-semibold tracking-[-0.01em]">{p.title}</div>
          <div className="mt-0.5 text-[14px] text-black/50">{p.subtitle}</div>
        </div>
        {href && (
          <ArrowUpRight
            size={18}
            className="mt-1 shrink-0 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            style={{ color: BLUE }}
          />
        )}
      </div>
      <p className="mt-3 text-[15px] leading-[1.55] text-black/60">{p.summary || p.description}</p>
    </Tag>
  )
}

function SpecRow({ label, items, muted }) {
  return (
    <div className="grid gap-2 py-6 sm:grid-cols-[220px_1fr] sm:gap-10">
      <dt className="text-[15px] font-semibold">{label}</dt>
      <dd className={`text-[16px] leading-[1.7] ${muted ? 'text-black/45' : 'text-black/70'}`}>
        {items.join(', ')}
      </dd>
    </div>
  )
}

/* Browser surfaces and the one entrance moment. The hero rises in once, in
   sequence; nothing else animates on scroll. Under reduced motion it simply
   appears. */
const QV_CSS = `
.qv { font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Display', 'SF Pro Text', 'Helvetica Neue', 'Inter', system-ui, sans-serif; font-feature-settings: 'kern'; scroll-behavior: smooth; color-scheme: light; }
.qv ::selection { background: rgba(0,102,204,0.18); }
.qv a:focus-visible, .qv button:focus-visible { outline: 2px solid ${BLUE}; outline-offset: 3px; border-radius: 999px; }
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
