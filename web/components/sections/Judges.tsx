import { JUDGES } from "@/lib/content";

/** Judges: a pinned card that slides over Mentors, one portrait per judge with role and company. */
export function Judges() {
  return (
    <section className="ujd" data-alt="2200" data-place="Ridge" data-name="Judges" aria-labelledby="ujd-h">
      <div className="ujd-st">
        <div className="jtop">
          <p className="mono">Judges</p>
          <h2 id="ujd-h">The people who will hear your final pitch.</h2>
        </div>
        <ul>
          {JUDGES.map((j) => (
            <li key={j.name}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={j.photo} alt="" width={480} height={480} loading="lazy" decoding="async" />
              <div>
                <b>{j.name}</b>
                <span>{j.role}</span>
                <span>{j.company}</span>
              </div>
            </li>
          ))}
        </ul>
      </div>
      <div className="uanchor" id="judges" style={{ top: 0 }} />
    </section>
  );
}
