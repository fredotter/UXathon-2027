// Everything that is still placeholder lives here, so Arthur's real content drops in one place.
// Don't invent facts: date and venue are not announced.

/** PLACEHOLDER: the real Apply URL is still to come. Every Apply button reads it from here. */
export const APPLY_URL = "#apply";

export const DEADLINE = "Applications close Dec\u00a026,\u00a02026 at 11:59\u00a0PM\u00a0PT.";

/** Sections in page order; drives the nav menu, the breadcrumb and the altitude rail. */
export const SECTIONS = [
  { id: "top", name: "Overview", alt: "0 m" },
  { id: "about", name: "About", alt: "300 m" },
  { id: "mentors", name: "Mentors", alt: "1,400 m" },
  { id: "judges", name: "Judges", alt: "2,200 m" },
  { id: "awards", name: "Awards", alt: "2,700 m" },
  { id: "prizes", name: "Prizes", alt: "2,900 m" },
  { id: "apply", name: "Apply", alt: "Summit" },
] as const;

export const DAY_CARDS = [
  { title: "Mentors", body: "Designers, researchers and PMs beside you all day." },
  { title: "A team", body: "Build something real with passionate peers." },
  { title: "A final pitch", body: "Present your work to seasoned judges." },
  { title: "Takeaways", body: "A portfolio piece, a network and new skills." },
];

export type Person = { name: string; role: string; company: string; photo: string };
const pic = (slug: string) => `/img/people/${slug}.webp`;

/** Judges, from the "Judge/Mentor Reveal Post" in the UX Hub 2026–2027 Figma file. One more judge is still to be confirmed. */
export const JUDGES: Person[] = [
  { name: "Shirin Khara", role: "Senior Product Designer", company: "Microsoft", photo: pic("shirin-khara") },
  { name: "Juan Madrigal", role: "UXD Manager", company: "Global Relay", photo: pic("juan-madrigal") },
  { name: "Nick Foster", role: "Founder", company: "Sixzero", photo: pic("nick-foster") },
  { name: "Violet Zhang", role: "Senior Product Designer", company: "TSB Communications", photo: pic("violet-zhang") },
  { name: "Haowen Liu", role: "UX Designer", company: "Autodesk", photo: pic("haowen-liu") },
];

/** PLACEHOLDER judge-company logos shown in the hero statement. */
/** Judges' company logos in the hero, each pre-cropped to fill its circle. */
export const JUDGE_LOGOS = ["/img/logos/judge-w.png", "/img/logos/judge-tsb.png", "/img/logos/judge-icbc.png"];

/**
 * Mentors, from the same Figma post, in its order. Conor McGarry (UX Designer, BitKernel) and
 * Jessica Fang (UX Designer, ICBC) are left out until their attendance is confirmed; their photos
 * are already in img/people.
 */
export const MENTORS: Person[] = [
  { name: "Christina Ferancik", role: "Principal PM", company: "Microsoft", photo: pic("christina-ferancik") },
  { name: "Matthew Sia", role: "Senior Associate Product Manager", company: "Workday", photo: pic("matthew-sia") },
  { name: "Irene Zhang", role: "Senior Associate Product Manager", company: "Workday", photo: pic("irene-zhang") },
  { name: "Jaleesa Chagan", role: "Senior User Experience Researcher", company: "Conversion", photo: pic("jaleesa-chagan") },
  { name: "Chiwu Lin", role: "Product Designer", company: "AromaTech", photo: pic("chiwu-lin") },
  { name: "Alice Lee", role: "Junior Product Designer", company: "Autoverify", photo: pic("alice-lee") },
  { name: "Janel Co", role: "UX Designer", company: "Samsung", photo: pic("janel-co") },
  { name: "Brian Yang", role: "UX Design Intern", company: "prev. Google, SAP and TD", photo: pic("brian-yang") },
  { name: "Linh Phan", role: "UX Designer", company: "Canada School of Public Service", photo: pic("linh-phan") },
  { name: "David Theophine", role: "Design Intern", company: "Wealthsimple", photo: pic("david-theophine") },
];
