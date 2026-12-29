import { Link } from '@tanstack/react-router'

import { RELEASED, REPO } from '../docs/content'
import { switchTheme } from './theme'

export const ThemeButton = () => (
  <button type="button" className="theme" aria-label="Switch between light and dark" onClick={switchTheme}>
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
      <mask id="bite">
        <rect width="24" height="24" fill="#fff" />
        <circle className="bite" cx="17" cy="7" r="7" fill="#000" />
      </mask>
      <circle className="disc" cx="12" cy="12" r="8" fill="currentColor" mask="url(#bite)" />
      <path className="rays" d="M12 1v3M12 20v3M1 12h3M20 12h3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  </button>
)

export const Foot = () => (
  <footer className="site-foot">
    <div>
      <a className="brand" href="/">
        Neoteric UI
      </a>
      <p>Glass for React that bends what is behind it.</p>
    </div>
    <nav aria-label="Footer">
      <div>
        <h2>Docs</h2>
        <ul>
          <li><Link to="/docs">Get started</Link></li>
          <li><Link to="/docs/$slug" params={{ slug: 'material' }}>Material</Link></li>
          <li><Link to="/docs/$slug" params={{ slug: 'scenes' }}>Scenes and stages</Link></li>
          <li><Link to="/docs/$slug" params={{ slug: 'ai' }}>For AI agents</Link></li>
        </ul>
      </div>
      <div>
        <h2>Components</h2>
        <ul>
          <li><Link to="/docs/$slug" params={{ slug: 'glass-dock' }}>Glass Dock</Link></li>
          <li><Link to="/docs/$slug" params={{ slug: 'glass-window' }}>Glass Window</Link></li>
          <li><Link to="/docs/$slug" params={{ slug: 'glass-dialog' }}>Glass Dialog</Link></li>
        </ul>
      </div>
      <div>
        <h2>Project</h2>
        <ul>
          <li><Link to="/gallery">Gallery</Link></li>
          <li><a href="/showcase">Showcase</a></li>
          <li><Link to="/changelog">Changelog</Link></li>
          <li><a href="/lab">Glass lab</a></li>
          {RELEASED && <li><a href={REPO}>Neoteric UI on GitHub</a></li>}
        </ul>
      </div>
    </nav>
    <p className="small">
      <span>
        Free and open source under the <a href={`${REPO}/blob/main/LICENSE`}>MIT licence</a>. Made by <a href="https://haikalakif.com">HaikalAkif</a>.
      </span>
      <span className="legal">
        <Link to="/privacy">Privacy policy</Link>
        <Link to="/terms">Terms of service</Link>
      </span>
    </p>
  </footer>
)

/** The header of the docs, the changelog and the gallery. */
export const Top = ({ on }: { on?: 'gallery' }) => (
  <header className="site-top">
    {/* Plain links: the landing page and the lab bring their own styles. */}
    <a className="brand" href="/">
      Neoteric UI
    </a>
    <Link className={on ? undefined : 'wide'} to="/docs">Docs</Link>
    <Link className={on ? 'wide' : undefined} to="/gallery">Gallery</Link>
    <a className="wide" href="/showcase">Showcase</a>
    <Link className="wide" to="/changelog">Changelog</Link>
    <a className="wide" href="/lab">Lab</a>
    {RELEASED && <a className="not-tiny" href={REPO}>GitHub</a>}
    <ThemeButton />
  </header>
)
