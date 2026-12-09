import { SECTIONS } from "@/lib/content";

const LINKS = SECTIONS.filter((s) => s.id !== "top" && s.id !== "apply");

export function Footer() {
  return (
    <footer>
      <div className="g">
        <div className="all frow">
          <nav aria-label="Footer">
            {LINKS.map((s) => (
              <a key={s.id} href={`#${s.id}`}>
                {s.name}
              </a>
            ))}
          </nav>
          <p>© 2026 UBC UX Hub. People, partners and awards shown are placeholders.</p>
        </div>
      </div>
    </footer>
  );
}
