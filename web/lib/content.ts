// Everything that is still placeholder lives here, so Arthur's real content drops in one place.
// Don't invent facts: date and venue are not announced.

/** PLACEHOLDER: the real Apply URL is still to come. Every Apply button reads it from here. */
export const APPLY_URL = "#apply";

export const DEADLINE = "Applications close Dec\u00a026,\u00a02026 at 11:59\u00a0PM\u00a0PT.";

/** Sections in page order; drives the nav menu, the breadcrumb and the altitude rail. */
export const SECTIONS = [
  { id: "top", name: "Overview", alt: "0 m" },
  { id: "day", name: "About", alt: "300 m" },
  { id: "judges", name: "Judges", alt: "800 m" },
  { id: "mentors", name: "Mentors", alt: "1,400 m" },
  { id: "partners", name: "Partners", alt: "2,200 m" },
  { id: "awards", name: "Awards", alt: "3,000 m" },
  { id: "apply", name: "Apply", alt: "Summit" },
] as const;

export const DAY_CARDS = [
  { title: "Mentors", body: "Designers, researchers and PMs beside you all day." },
  { title: "A team", body: "Build something real with passionate peers." },
  { title: "A final pitch", body: "Present your work to seasoned judges." },
  { title: "Takeaways", body: "A portfolio piece, a network and new skills." },
];

/** PLACEHOLDER judges: role + portrait (img/people/pN). Names announced soon. */
export const JUDGES = [
  { role: "Design director", photo: "p2" },
  { role: "UX research lead", photo: "p4" },
  { role: "Senior product designer", photo: "p5" },
  { role: "Head of design", photo: "p3" },
] as const;

/** PLACEHOLDER judge-company logos shown in the hero statement. */
export const JUDGE_LOGOS = ["/img/logos/c1.png", "/img/logos/c2.png", "/img/logos/c3.png"];

/** PLACEHOLDER mentors. */
export const MENTOR_ROLES = [
  "Product designer",
  "UX researcher",
  "Product manager",
  "Design systems lead",
  "Content designer",
  "Interaction designer",
  "Service designer",
  "UX engineer",
  "Brand designer",
  "Accessibility specialist",
  "Design manager",
  "Motion designer",
];
export const MENTOR_PHOTOS = ["p1", "p6", "p7", "p8", "p9", "p2", "p3", "p4", "p5", "p1", "p6", "p7"] as const;
