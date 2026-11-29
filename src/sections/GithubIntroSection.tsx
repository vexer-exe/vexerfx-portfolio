import { ArrowUpRight, Code2, GitBranch, Terminal } from 'lucide-react';
import { BrandMark } from '../components/Icons';

const GITHUB_URL = 'https://github.com/vexer-exe';
const GITHUB_HANDLE = '@vexer-exe';

const DEV_STACK = [
  'React 19',
  'TypeScript',
  'Next.js',
  'GSAP',
  'Three.js',
  'Node.js',
];

const CONTRIBUTION_LEVELS = [
  1, 2, 0, 3, 2, 1, 4, 2, 3, 1, 0, 2, 4, 3,
  2, 4, 3, 1, 2, 3, 2, 4, 1, 2, 3, 4, 2, 1,
  0, 2, 4, 3, 4, 2, 1, 3, 4, 2, 2, 3, 4, 3,
  1, 3, 2, 4, 3, 4, 2, 1, 3, 4, 3, 2, 4, 4,
];

export function GithubIntroSection() {
  return (
    <section id="developer" className="fs-section gh-section" aria-label="Developer & GitHub Introduction">
      <div className="gh-card reveal-card">
        <div className="light-grid" style={{ ['--grid-size' as string]: '4vw' }} aria-hidden="true" />

        <div className="gh-left">
          <div className="subheadline-box">
            <Code2 />
            <span className="tiny-description">Developer Profile</span>
          </div>

          <h2 className="subheadline">
            Engineering &amp;{' '}
            <span className="title-fade">GitHub.</span>
          </h2>

          <p className="description">
            Alongside video editing and design, I&apos;m a frontend &amp; full-stack developer
            shipping fast, accessible web apps, interactive R&amp;D labs, and custom creative
            tooling.
          </p>

          <div className="gh-stack-chips">
            {DEV_STACK.map((tech) => (
              <span key={tech} className="gh-stack-chip">
                {tech}
              </span>
            ))}
          </div>

          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="cta"
            style={{ width: 'fit-content', marginTop: '0.4vw' }}
          >
            <span className="cta-label">View GitHub</span>
            <span className="cta-fill" aria-hidden="true">
              <ArrowUpRight className="cta-arrow" strokeWidth={2.2} />
            </span>
          </a>
        </div>

        <div className="gh-right">
          <div className="gh-profile-box">
            <div className="gh-profile-head">
              <div className="gh-avatar">
                <BrandMark style={{ width: '60%', height: '60%' }} />
              </div>
              <div>
                <div className="small-description" style={{ fontWeight: 600, color: 'var(--fs-ink)' }}>
                  VEXERFX · Developer
                </div>
                <div className="tiny-description">{GITHUB_HANDLE}</div>
              </div>
              <span className="gh-badge">
                <Terminal size={12} /> Open to Build
              </span>
            </div>

            <div className="gh-contrib-grid" aria-hidden="true">
              {CONTRIBUTION_LEVELS.map((lvl, idx) => (
                <span key={idx} className={`gh-cell level-${lvl}`} />
              ))}
            </div>

            <div className="gh-profile-foot">
              <span className="tiny-description" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <GitBranch size={13} /> Web Builds · Creative Labs · UI Systems
              </span>
              <a
                href={GITHUB_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="tiny-description hover-line"
                style={{ color: 'var(--fs-ink)', fontWeight: 600 }}
              >
                github.com
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
