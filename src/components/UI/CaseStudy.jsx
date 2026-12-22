import { ArrowUpRight, ChevronLeft } from 'lucide-react'
import { profile, projects } from '../../data/portfolio'
import { QV_CSS } from './quickViewStyles'

/* One project told in full, at /work/<project>. Text lives in data/pages.js. */

const BLUE = '#0066cc'

export default function CaseStudy({ page }) {
  const project = projects.find((p) => p.id === page.projectId)
  return (
    <div data-flat-site className="qv h-full w-full overflow-y-auto overflow-x-hidden bg-white text-[#1d1d1f] antialiased">
      <style>{QV_CSS}</style>
      <nav className="mx-auto flex h-14 max-w-[760px] items-center justify-between px-5 text-[14px] font-medium">
        <a href="/?view=quick#work" className="inline-flex items-center gap-1" style={{ color: BLUE }}>
          <ChevronLeft size={16} /> All work
        </a>
        <a href="/?view=quick">{profile.name}</a>
      </nav>

      <article className="mx-auto max-w-[760px] px-5 pb-24 pt-10 sm:pt-16">
        <p className="text-[15px] font-medium text-black/60">
          {project.title} · {project.year}
        </p>
        <h1 className="mt-3 text-[clamp(2.25rem,7vw,4rem)] font-semibold leading-[1.04] tracking-[-0.035em]">
          {page.title}
        </h1>
        <p className="mt-6 text-[clamp(1.2rem,2.6vw,1.5rem)] leading-[1.4] text-black/65">{page.lede}</p>
        <ProjectLinks project={project} />

        {page.video && (
          <figure className="mt-12">
            <video
              src={page.video.src}
              poster={page.video.poster}
              controls
              muted
              playsInline
              preload="none"
              className="aspect-video w-full rounded-[20px] bg-black"
            />
            <figcaption className="mt-3 text-[14px] text-black/60">{page.video.caption}</figcaption>
          </figure>
        )}

        {page.sections.map((s) => (
          <section key={s.heading} className="mt-14">
            <h2 className="text-[clamp(1.5rem,3.5vw,2rem)] font-semibold tracking-[-0.02em]">{s.heading}</h2>
            {s.body.map((para) => (
              <p key={para} className="mt-4 text-[18px] leading-[1.65] text-black/75">
                {para}
              </p>
            ))}
            {s.table && (
              <table className="mt-6 w-full border-collapse text-left text-[17px]">
                <thead className="text-[14px] text-black/60">
                  <tr>
                    {s.table.head.map((h, i) => (
                      <th key={i} scope="col" className={`py-2 font-medium ${i ? 'text-right' : ''}`}>
                        {h || <span className="sr-only">Value</span>}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {s.table.rows.map(([label, value]) => (
                    <tr key={label} className="border-t border-black/12">
                      <td className="py-3">{label}</td>
                      <td className="py-3 text-right font-semibold tabular-nums">{value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
            {s.image && (
              <img
                src={s.image.src}
                alt={s.image.alt}
                loading="lazy"
                width="1600"
                height="900"
                className="mt-8 h-auto w-full rounded-[20px]"
              />
            )}
          </section>
        ))}

        <footer className="mt-20 border-t border-black/12 pt-8 text-[17px]">
          <p>
            Questions about this project?{' '}
            <a href={`mailto:${profile.email}`} className="font-medium" style={{ color: BLUE }}>
              {profile.email}
            </a>
          </p>
        </footer>
      </article>
    </div>
  )
}

export function ProjectLinks({ project, showCaseStudy = false }) {
  const links = [
    showCaseStudy && project.caseStudy && { href: project.caseStudy, label: 'Case study' },
    project.demo && { href: project.demo, label: 'Live demo', out: true },
    project.repo && { href: project.repo, label: 'Code', out: true },
  ].filter(Boolean)
  if (!links.length) return null
  return (
    <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2">
      {links.map((l) => (
        <a
          key={l.label}
          href={l.href}
          {...(l.out ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
          aria-label={`${l.label}: ${project.title}`}
          className="inline-flex items-center gap-1 py-1 text-[15px] font-medium"
          style={{ color: BLUE }}
        >
          {l.label}
          {l.out && <ArrowUpRight size={16} />}
        </a>
      ))}
    </div>
  )
}
