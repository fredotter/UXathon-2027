import { SECTIONS } from "@/lib/content";
import { Logo } from "../Logo";

const LINKS = SECTIONS.filter((s) => s.id !== "top");

export function Footer() {
  return (
    <footer>
      <div className="g">
        <div className="all frow">
          {/* a plain link to the page itself, so it reloads from the top (next/link would not reload) */}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a className="flogo" href="/" aria-label="UBC UX Hub, reload the page">
            <Logo />
          </a>
          <nav aria-label="Footer">
            {LINKS.map((s) => (
              <a key={s.id} href={`#${s.id}`}>
                {s.name}
              </a>
            ))}
          </nav>
          <p>© 2026 UBC UX Hub.</p>
        </div>
      </div>
    </footer>
  );
}
