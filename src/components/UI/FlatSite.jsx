import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Check, Download, Mail, Plus } from 'lucide-react'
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
  toolbelt,
} from '../../data/portfolio'
import { FEATURED, rolePages } from '../../data/pages'
import { ProjectLinks } from './CaseStudy'
import ResumeMenu from './ResumeMenu'
import { QV_CSS } from './quickViewStyles'

/* ==========================================================================
   FlatSite: the portfolio without the room.

   Served at /?view=quick, to anything without WebGL, and to anyone who has
   asked their OS for reduced motion. The role pages (/data-science,
   /supply-chain, /production) are this page with that role's projects and
   résumé first. Same content as the room, from data/portfolio.js.

   Built to be skimmed: who, proof, work, experience, résumé, contact. White,
   one accent, and every project laid out the same way so the eye learns the
   pattern once. The motion is described in quickViewStyles.js.

   It scrolls inside its own container (html/body are overflow:hidden for the
   3D build), so the sticky nav and anchor jumps are scoped to that element.
   ========================================================================== */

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
]

const STATS = [
  [27, 'K+', 'students on the platform'],
  [10, '×', 'monthly revenue in 5 months, approx.'],
  [18, 'K+', 'AI helper runs in 4 months'],
  [14, 'K+', 'OA questions in the bank'],
]

const WRAP = 'mx-auto max-w-[1160px] px-5 sm:px-8'
const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

export default function FlatSite({ reason, role }) {
  const scroller = useRef(null)
  const [copied, setCopied] = useState('') // '' | 'yes' | 'failed'
  const [showAll, setShowAll] = useState(false)
  const active = useActiveSection(scroller)

  // The page scrolls inside its own container, so the browser's own jump to
  // #resumes happens before React has rendered the target. Do it ourselves.
  useEffect(() => {
    const id = window.location.hash.slice(1)
    if (id) document.getElementById(id)?.scrollIntoView({ block: 'start' })
  }, [])

  const jump = (e, id) => {
    e.preventDefault()
    document.getElementById(id)?.scrollIntoView({ behavior: calm() ? 'auto' : 'smooth', block: 'start' })
    history.replaceState(null, '', `#${id}`)
  }

  const copyEmail = async () => {
    // Only claim a copy that happened. If it is refused, show the address.
    try {
      await navigator.clipboard.writeText(profile.email)
      setCopied('yes')
      setTimeout(() => setCopied(''), 2000)
    } catch {
      setCopied('failed')
    }
  }

  const ids = role?.featured ?? FEATURED
  const featured = ids.map((id) => projects.find((p) => p.id === id))
  const more = projects.filter((p) => !ids.includes(p.id))

  return (
    <div ref={scroller} data-flat-site className="qv h-full w-full overflow-y-auto overflow-x-hidden antialiased">
      <style>{QV_CSS}</style>

      <nav className="sticky top-0 z-30 border-b border-black/10 bg-white">
        <div className={`${WRAP} flex h-14 items-center justify-between`}>
          <a href="#top" onClick={(e) => jump(e, 'top')} className="text-[16px] font-bold tracking-[-0.01em]">
            {profile.name}
          </a>
          <div className="flex items-center gap-7">
            <NavLinks active={active} jump={jump} />
            {reason === 'quick' && (
              <a href="/" className="qv-link hidden text-[14px] sm:inline-flex">
                3D room
              </a>
            )}
            <ResumeMenu small resumeId={role?.resumeId} />
          </div>
        </div>
      </nav>

      {/* ----------------------------------------------------------- who */}
      <header id="top" className={`${WRAP} pt-10 sm:pt-16`}>
        <h1 className="text-[clamp(3.25rem,13vw,9rem)] leading-[0.92]">
          {profile.name.split(' ').map((w, i) => (
            <span key={w}>
              {i > 0 && ' '}
              <span className="qv-name" style={{ '--d': `${i * 90}ms` }}>
                <span>{w}</span>
              </span>
            </span>
          ))}
        </h1>
        <div className="qv-in relative z-20 mt-7 grid items-end gap-8 lg:grid-cols-[1fr_auto]" style={{ '--d': '220ms' }}>
          <div>
            <p className="max-w-[36ch] text-[clamp(1.25rem,2.3vw,1.65rem)] font-medium leading-[1.3] tracking-[-0.015em]">
              {role?.line ??
                'I build things that get used: honest ML, supply-chain optimisation and live platforms that ran real competitions.'}
            </p>
            <p className="mt-4 text-[16px] text-black/65">
              {experience.title} at {experience.org}. {education.degree}, NIT Jamshedpur ’28.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <ResumeMenu resumeId={role?.resumeId} />
            <button type="button" onClick={copyEmail} className="qv-btn is-plain px-5 py-3 text-[15px]">
              {copied === 'yes' ? <Check size={16} /> : <Mail size={16} />}
              <span aria-live="polite" className="select-text">
                {copied === 'yes' ? 'Email copied' : copied === 'failed' ? profile.email : 'Copy email'}
              </span>
            </button>
          </div>
        </div>

        <div className="qv-photo mt-10 overflow-hidden rounded-[6px]">
          <img
            src="/portrait.jpg"
            srcSet="/portrait-1000.jpg 1000w, /portrait.jpg 2000w"
            sizes="(max-width: 1160px) 100vw, 1160px"
            alt={`${profile.name} on a hilltop above a valley road near Jamshedpur`}
            className="aspect-[4/3] w-full object-cover object-[38%_45%] sm:aspect-[5/2] sm:object-[50%_50%]"
            fetchPriority="high"
          />
        </div>

        <p className="mt-5 flex flex-wrap items-center gap-x-6 text-[16px]">
          <span className="text-black/65">See my work for</span>
          {Object.entries(rolePages).map(([path, r]) =>
            r === role ? (
              <span key={path} aria-current="page" className="py-1 font-bold" style={{ color: 'var(--accent)' }}>
                {r.label}
              </span>
            ) : (
              <a key={path} href={path} className="qv-link">
                {r.label}
              </a>
            ),
          )}
        </p>
      </header>

      {/* --------------------------------------------------------- proof */}
      <section className={`${WRAP} pb-6 pt-16 sm:pt-24`}>
        <h2 className="max-w-[24ch] text-[clamp(1.6rem,3.4vw,2.5rem)] leading-[1.1]">
          At NxtWave, I’m part of the team that grew a platform 3.5× in five months.
        </h2>
        <dl className="mt-9 grid grid-cols-2 gap-x-8 gap-y-8 sm:grid-cols-4">
          {STATS.map(([n, unit, label]) => (
            <div key={label} className="flex flex-col-reverse justify-end">
              <dt className="mt-2 text-[15px] leading-snug text-black/65">{label}</dt>
              <dd className="text-[clamp(2.25rem,4.4vw,3.25rem)] font-extrabold leading-none tracking-[-0.035em]">
                <CountUp to={n} />
                {unit}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      {/* ---------------------------------------------------------- work */}
      <section id="work" className={`${WRAP} scroll-mt-14 pt-16 sm:pt-20`}>
        <h2 className="pb-8 text-[clamp(2.25rem,5vw,3.5rem)] leading-none">Selected work</h2>
        {featured.map((p) => (
          <Project key={p.id} p={p} />
        ))}
        <div className="qv-rule" />
        {showAll ? (
          <div className="grid gap-x-12 sm:grid-cols-2">
            {more.map((p, i) => (
              <ProjectRow key={p.id} p={p} i={i} />
            ))}
          </div>
        ) : (
          <button type="button" onClick={() => setShowAll(true)} className="qv-btn is-plain mt-8 px-5 py-3 text-[15px]">
            Show all {projects.length} projects
          </button>
        )}
      </section>

      {/* ---------------------------------------------------- experience */}
      <Section id="experience" title="Experience">
        <div className="grid gap-8 lg:grid-cols-[1fr_1.7fr] lg:gap-12">
          <div>
            <h3 className="text-[24px] leading-tight">{experience.title}</h3>
            <p className="mt-1 text-[17px] font-bold" style={{ color: 'var(--accent)' }}>
              {experience.org}
            </p>
            <p className="mt-3 text-[15px] leading-relaxed text-black/65">
              {experience.period}
              <br />
              {experience.context}
              <br />
              {experience.location}
            </p>
          </div>
          <ul className="space-y-4">
            {['growth', 'pipeline', 'ai', 'mock', 'reports'].map((k) => (
              <li key={k} className="text-[17px] leading-[1.55]">
                {experience.bullets[k]}
              </li>
            ))}
          </ul>
        </div>

        <h3 className="mt-16 text-[24px]">Competitions and leadership</h3>
        <div className="mt-6 grid gap-x-12 gap-y-7 sm:grid-cols-2">
          {competitionsAndLeadership.competitions.map((c) => (
            <Fact key={c.title} title={c.title}>
              {c.detail}
            </Fact>
          ))}
          {competitionsAndLeadership.leadership.map((l) => (
            <Fact key={l.role + l.org} title={`${l.role}, ${l.org}`}>
              {l.detail}
            </Fact>
          ))}
        </div>
      </Section>

      {/* --------------------------------------------------------- about */}
      <Section id="about" title="About">
        <div className="grid gap-8 lg:grid-cols-[1fr_1.7fr] lg:gap-12">
          <div>
            <h3 className="text-[24px] leading-tight">{education.institution}</h3>
            <p className="mt-2 text-[16px] leading-relaxed text-black/65">
              {education.degree}
              <br />
              {education.startYear} to {education.endYear}, CGPA {education.cgpa}
            </p>
            {education.school && <p className="mt-2 text-[15px] leading-relaxed text-black/65">{education.school}</p>}
          </div>
          <div className="space-y-5">
            {aboutParagraphs.map((para, i) => (
              <p
                key={i}
                className={
                  i === 0
                    ? 'text-[clamp(1.25rem,2.2vw,1.6rem)] font-medium leading-[1.35] tracking-[-0.015em]'
                    : 'max-w-[68ch] text-[17px] leading-[1.6]'
                }
              >
                {para}
              </p>
            ))}
          </div>
        </div>

        <h3 className="mt-16 text-[24px]">How I work</h3>
        <div className="mt-6 grid gap-x-12 gap-y-7 sm:grid-cols-2">
          {principles.map((pr) => (
            <Fact key={pr.title} title={pr.title}>
              {pr.body}
            </Fact>
          ))}
        </div>
      </Section>

      <Section title="Skills">
        <dl className="space-y-6">
          {skillGroups.map((g) => (
            <SpecRow key={g.id} label={g.label} items={g.skills.map((s) => s.name)} />
          ))}
          <SpecRow label="Toolbelt" items={toolbelt} />
          <SpecRow label="Learning now" items={learningNow} />
        </dl>
      </Section>

      {/* ------------------------------------------------------- résumés */}
      <Section id="resumes" title="Résumés">
        <div>
          {resumes.map((r) => (
            <a
              key={r.id}
              href={r.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group grid items-center gap-x-12 gap-y-1 border-b border-black/15 py-6 transition-colors duration-200 first:pt-0 hover:text-[var(--accent)] sm:grid-cols-[1fr_1.7fr_auto]"
            >
              <span className="text-[24px] font-extrabold tracking-[-0.03em]">{r.label}</span>
              <span className="text-[16px] text-black/65">{r.description}</span>
              <span className="mt-2 inline-flex items-center gap-2 text-[15px] font-bold sm:mt-0">
                <Download size={17} className="transition-transform duration-300 group-hover:translate-y-0.5" />
                PDF
              </span>
            </a>
          ))}
        </div>
      </Section>

      {/* ------------------------------------------------------- contact */}
      <footer className="mt-20 text-white sm:mt-28" style={{ background: 'var(--ink)' }}>
        <div className={`${WRAP} pb-8 pt-16 sm:pt-24`}>
          <h2 className="text-[clamp(3rem,10vw,7rem)] leading-[0.92]">Let’s talk</h2>
          <p className="mt-6 max-w-[44ch] text-[clamp(1.1rem,2vw,1.35rem)] leading-[1.4] text-white/75">
            {profile.availability}.
          </p>
          <a
            href={`mailto:${profile.email}`}
            className="qv-link mt-8 break-all text-[clamp(1.15rem,3.2vw,2rem)] tracking-[-0.02em] hover:!text-white"
          >
            {profile.email}
          </a>
          <div className="mt-8 flex flex-wrap gap-x-8 gap-y-2 text-[16px]">
            <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" className="qv-link hover:!text-white">
              LinkedIn <ArrowUpRight size={16} />
            </a>
            <a href={profile.github} target="_blank" rel="noopener noreferrer" className="qv-link hover:!text-white">
              <GithubIcon size={15} /> GitHub
            </a>
            {reason === 'quick' && (
              <a href="/" className="qv-link hover:!text-white">
                Visit the 3D room
              </a>
            )}
          </div>

          {/* Honest about what they are not seeing, and why. */}
          {reason !== 'no-webgl' && reason !== 'quick' && (
            <p className="mt-10 max-w-[52ch] text-[15px] leading-relaxed text-white/70">
              There is a 3D version of this portfolio: a workspace you can look around, with a desktop you can
              actually use.{' '}
              {reason === 'reduced-motion'
                ? 'It is off here because your device asks for reduced motion.'
                : 'It took too long to load this time. Refresh the page to try again.'}
            </p>
          )}
          <p className="mt-16 text-[14px] text-white/65">
            © {new Date().getFullYear()} {profile.name}, {profile.location}
          </p>
        </div>
      </footer>
    </div>
  )
}

/* Which section is being read: the last one whose top has passed a third of
   the way down the page. */
function useActiveSection(scroller) {
  const [active, setActive] = useState(null)
  useEffect(() => {
    const el = scroller.current
    if (!el) return undefined
    const read = () => {
      const line = el.clientHeight / 3
      let now = null
      for (const n of NAV) {
        const top = document.getElementById(n.id)?.getBoundingClientRect().top
        if (top !== undefined && top <= line) now = n.id
      }
      setActive(now)
    }
    read()
    el.addEventListener('scroll', read, { passive: true })
    return () => el.removeEventListener('scroll', read)
  }, [scroller])
  return active
}

function NavLinks({ active, jump }) {
  const box = useRef(null)
  const line = useRef(null)
  useEffect(() => {
    const a = active && box.current?.querySelector(`[href="#${active}"]`)
    if (a) line.current.style.transform = `translateX(${a.offsetLeft}px) scaleX(${a.offsetWidth})`
    line.current.style.opacity = a ? 1 : 0
  }, [active])
  return (
    <div ref={box} className="qv-nav relative hidden items-center gap-7 md:flex">
      {NAV.map((n) => (
        <a
          key={n.id}
          href={`#${n.id}`}
          onClick={(e) => jump(e, n.id)}
          aria-current={active === n.id ? 'true' : undefined}
          className="text-[14px] font-medium"
        >
          {n.label}
        </a>
      ))}
      <span ref={line} className="qv-nav-line" style={{ opacity: 0 }} aria-hidden="true" />
    </div>
  )
}

/* Counts to a number once, the first time it is seen. The real number is what
   is rendered, so it is right with no script, in a print and to a reader. */
function CountUp({ to }) {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    if (calm()) return undefined
    let raf = 0
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        io.disconnect()
        const t0 = performance.now()
        const tick = (now) => {
          const t = Math.min(1, (now - t0) / 1100)
          el.textContent = Math.round(to * (1 - Math.pow(1 - t, 4)))
          if (t < 1) raf = requestAnimationFrame(tick)
        }
        raf = requestAnimationFrame(tick)
      },
      { threshold: 0.6 },
    )
    io.observe(el)
    return () => {
      io.disconnect()
      cancelAnimationFrame(raf)
      el.textContent = to
    }
  }, [to])
  return <span ref={ref}>{to}</span>
}

function Section({ id, title, children }) {
  return (
    <section id={id} className={`${WRAP} scroll-mt-14 pt-20 sm:pt-28`}>
      <div className="qv-rule" />
      <h2 className="pb-9 pt-7 text-[clamp(2.25rem,5vw,3.5rem)] leading-none">{title}</h2>
      {children}
    </section>
  )
}

function Project({ p }) {
  return (
    <article>
      <div className="qv-rule" />
      <div className="grid gap-x-12 gap-y-7 pb-14 pt-8 lg:grid-cols-[1fr_1.7fr] lg:pb-20">
        <div className="order-2 lg:order-1">
          <h3 className="text-[clamp(1.75rem,3.2vw,2.5rem)] leading-[1.02]">{p.title}</h3>
          <p className="mt-2 text-[15px] text-black/65">{p.subtitle}</p>
          <dl className="mt-6 grid grid-cols-2 gap-x-6">
            {p.metrics.slice(0, 2).map((m) => (
              <div key={m.label} className="flex flex-col-reverse justify-end">
                <dt className="mt-1.5 text-[14px] leading-snug text-black/65">{m.label}</dt>
                <dd
                  className="text-[clamp(1.6rem,2.6vw,2.1rem)] font-extrabold leading-none tracking-[-0.03em]"
                  style={{ color: 'var(--accent)' }}
                >
                  {m.value}
                </dd>
              </div>
            ))}
          </dl>
          <p className="mt-6 text-[17px] leading-[1.55]">{p.summary}</p>
          <ProjectLinks project={p} showCaseStudy />
          <details className="qv-more mt-4 text-[15px] leading-[1.6]">
            <summary className="inline-flex items-center gap-1.5 py-1 text-black/70 hover:text-black">
              <Plus size={15} /> How I built it
            </summary>
            <p className="mt-2">{p.description}</p>
            <p className="mt-3 text-black/65">{p.tech.join(', ')}</p>
          </details>
        </div>
        {p.image && (
          <div className={`qv-shot order-1 aspect-[16/9] self-start lg:order-2 ${p.image.chart ? 'is-chart' : ''}`}>
            {p.clip ? (
              <Clip src={p.clip} poster={p.image.src} label={p.image.alt} />
            ) : (
              <img src={p.image.src} alt={p.image.alt} loading="lazy" width="1600" height="900" />
            )}
          </div>
        )}
      </div>
    </article>
  )
}

/* Footage of the real thing, playing only while it is on screen. Not fetched
   for anyone saving data, and a still for anyone who prefers less motion. */
function Clip({ src, poster, label }) {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    if (calm() || navigator.connection?.saveData) return undefined
    const io = new IntersectionObserver(
      ([e]) => (e.isIntersecting ? el.play().catch(() => {}) : el.pause()),
      { threshold: 0.5 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return <video ref={ref} src={src} poster={poster} aria-label={label} muted loop playsInline preload="none" />
}

function ProjectRow({ p, i }) {
  return (
    <div className="qv-fresh border-b border-black/15 py-7" style={{ '--d': `${i * 60}ms` }}>
      <h3 className="text-[22px] leading-tight">{p.title}</h3>
      <p className="mt-1 text-[15px] text-black/65">{p.subtitle}</p>
      <p className="mt-3 text-[16px] leading-[1.55]">{p.summary || p.description}</p>
      <ProjectLinks project={p} showCaseStudy />
    </div>
  )
}

function Fact({ title, children }) {
  return (
    <div>
      <div className="text-[17px] font-bold leading-snug">{title}</div>
      <p className="mt-1 max-w-[60ch] text-[16px] leading-[1.55] text-black/70">{children}</p>
    </div>
  )
}

function SpecRow({ label, items }) {
  return (
    <div className="grid gap-x-12 gap-y-1 lg:grid-cols-[1fr_1.7fr]">
      <dt className="text-[17px] font-bold">{label}</dt>
      <dd className="text-[16px] leading-[1.65] text-black/75">{items.join(', ')}</dd>
    </div>
  )
}
