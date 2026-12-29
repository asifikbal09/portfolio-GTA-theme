// Single source of truth for page copy — mirrors CONTENT.md verbatim.
// Edit CONTENT.md and update this file to match when customizing the portfolio.

export const DISCLAIMER = 'Fan-made GTA VI-style portfolio. Not affiliated with Rockstar Games.'

export const LINKS = {
  top: '#top',
  hireMe: '#',
  meetPlay: '#',
  rideAlongPlay: '#',
  projectAiBook: '#',
  projectBasketball: '#',
  projectLanguageApp: '#',
  serviceRescue: '#',
  serviceFullStack: '#',
  highlightOpenToWork: '#',
  highlightAfterHours: '#',
  highlightTheHeist: '#',
  highlightOffTheClock: '#',
  clientsViewAll: '#',
  clientsSeeAll: '#',
  clientsReview: '#',
  blogViewAll: '#',
  blogPost1: '#',
  blogPost2: '#',
  blogPost3: '#',
  buildYourOwn: '#',
  github: '#',
  linkedin: '#',
  x: '#',
  youtube: '#',
  email: '#',
  resume: '#',
  privacy: '#',
}

export const PAGE = {
  title: 'Grand Theft Developer · Asif Ikbal, Full-Stack Developer',
  description: `Portfolio of Asif, a full-stack developer in Dhaka. ${DISCLAIMER}`,
}

export const NAVBAR = {
  monogram: 'GTD',
  monogramLabel: 'Grand Theft Developer — Back to top',
  monogramHref: LINKS.top,
  menuLabel: 'Expand Navigation Menu',
  skipLabel: 'Skip to Main Content',
  cta: {
    label: 'Hire Me',
    href: LINKS.hireMe,
  },
}

export const HERO = {
  posterAlt: 'Grand Theft Developer',
  tagline: {
    primary: 'Full-stack developer',
    secondary: 'Booking spring 2027',
  },
  cta: {
    label: 'Hire Me',
    href: LINKS.hireMe,
  },
  techTags: ['React', 'Node.js', 'PostgreSQL'],
  scrollLabel: 'Scroll for more content.',
  disclaimer: DISCLAIMER,
}

export const MEET_THE_DEVELOPER = {
  scene: {
    eyebrow: 'Watch',
    title: 'Meet the Developer',
    actionLabel: 'Play',
    href: LINKS.meetPlay,
  },
  featured: {
    eyebrow: 'Watch',
    title: 'Ride Along',
    cta: 'Play',
    href: LINKS.rideAlongPlay,
  },
  projects: [
    {
      eyebrow: 'AI',
      title: 'AI Book Assistant',
      href: LINKS.projectAiBook,
    },
    {
      eyebrow: '3D Web',
      title: '3D Basketball Website',
      href: LINKS.projectBasketball,
    },
    {
      eyebrow: 'Mobile',
      title: 'React Native Language App',
      smallHeadline: true,
      href: LINKS.projectLanguageApp,
    },
  ],
}

export const SERVICES = {
  tallCard: {
    title: 'Code Rescue',
    text: 'For existing teams: slow pages, flaky deploys or a codebase nobody wants to touch. I find the problems, fix them and leave it documented.',
    cta: "See What's Included",
    href: LINKS.serviceRescue,
  },
  wideCard: {
    eyebrow: 'For new products',
    title: ['Full-Stack', 'Builds'],
    text: 'Product, API and database, designed and shipped end to end, from the first sketch to production. Typically six to ten weeks.',
    cta: 'Start a Project',
    href: LINKS.serviceFullStack,
  },
}

export const CITY = {
  title: 'Dhaka, Bangladesh.',
  bio: "I'm Jarvis, a full-stack developer who has spent eight years building products for startups, agencies and teams that need to ship fast without breaking things. I work across the whole stack, from the interface people see to the API and database behind it, and I care about code the next developer will thank me for.",
}

export const HIGHLIGHTS = [
  {
    id: 'open-to-work',
    eyebrow: 'Status',
    title: 'Open to Work',
    text: 'Available for freelance and contract work from spring 2027, remote or on site in Dhaka.',
    cta: 'Hire Me',
    href: LINKS.highlightOpenToWork,
    align: 'left',
  },
  {
    id: 'after-hours',
    eyebrow: 'Community',
    title: 'After Hours',
    text: "When the deploy's done, I'm out with Dhaka's dev crowd: meetups, talks and the occasional late-night hackathon.",
    cta: 'View All',
    href: LINKS.highlightAfterHours,
    align: 'right',
  },
  {
    id: 'the-heist',
    eyebrow: 'Case Study',
    title: 'The Heist: Shipped in Six Weeks',
    text: "How I rebuilt a booking platform's checkout and cut drop-offs by 31%.",
    cta: 'Read the Case Study',
    href: LINKS.highlightTheHeist,
    align: 'left',
  },
  {
    id: 'off-the-clock',
    eyebrow: 'Personal',
    title: 'Off the Clock',
    text: 'Open-source contributor, weekend game jammer and the one who always brings the coffee to the meetup.',
    cta: 'More About Me',
    href: LINKS.highlightOffTheClock,
    align: 'right',
  },
]

export const CLIENTS = {
  heading: 'Clients',
  viewAll: {
    label: 'View All',
    href: LINKS.clientsViewAll,
  },
  cards: [
    {
      id: 'clients',
      eyebrow: 'Sample Clients',
      title: 'Startups, Agencies and Product Teams',
      cta: 'See All Clients',
      href: LINKS.clientsSeeAll,
    },
    {
      id: 'testimonial',
      eyebrow: 'Sample Review',
      title: '“Incredibly fast, detail-oriented, and easy to work with.”',
      cta: 'Read the Review',
      href: LINKS.clientsReview,
    },
  ],
}

export const BLOG = {
  heading: 'Blog',
  viewAll: {
    label: 'View all',
    href: LINKS.blogViewAll,
  },
  posts: [
    {
      id: 'post-1',
      title: '700 AI Agents Escaped and Became Hackers',
      date: 'November 3, 2026',
      href: LINKS.blogPost1,
    },
    {
      id: 'post-2',
      title: 'Agentic Engineering in 2026',
      date: 'October 21, 2026',
      href: LINKS.blogPost2,
    },
    {
      id: 'post-3',
      title: 'Think System Design & Architecture',
      date: 'October 8, 2026',
      href: LINKS.blogPost3,
    },
  ],
}

export const FOOTER = {
  pill: {
    title: 'Build Your Own',
    text: "Want a portfolio like this? Here's how it was built, step by step.",
    href: LINKS.buildYourOwn,
  },
  socials: [
    { label: 'GitHub', href: LINKS.github },
    { label: 'LinkedIn', href: LINKS.linkedin },
    { label: 'X', href: LINKS.x },
    { label: 'YouTube', href: LINKS.youtube },
  ],
  links: [
    { label: 'Email', href: LINKS.email },
    { label: 'Résumé', href: LINKS.resume },
    { label: 'Privacy', href: LINKS.privacy },
  ],
  badge: {
    title: 'Rated D for Developer',
    text: 'Clean Code, Mild Refactoring, Frequent Coffee.',
  },
  copyright: '© 2026 Grand Theft Developer.',
  disclaimer: DISCLAIMER,
}
