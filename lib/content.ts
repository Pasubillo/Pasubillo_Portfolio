export type MenuItem = { id: string; label: string; href: string; enabled: boolean };
export type Project = {
  id: string;
  title: string;
  description: string;
  href: string;
  category: string;
  year: string;
  stack: string;
  imageUrl: string;
  logoUrl: string;
};
export type Post = { id: string; title: string; excerpt: string; href: string; date: string };
export type Achievement = { id: string; title: string; detail: string; year: string; badgeUrl: string };
export type Skill = { id: string; name: string; detail: string };
export type Education = { id: string; program: string; school: string; period: string; detail: string; logoUrl: string };
export type Certificate = { id: string; title: string; issuer: string; year: string; href: string; imageUrl: string; badgeUrl: string };

export type PortfolioContent = {
  name: string;
  title: string;
  aboutHeading: string;
  aboutCopy: string;
  projectsHeading: string;
  projectsDescription: string;
  skillsHeading: string;
  skillsDescription: string;
  writingHeading: string;
  writingDescription: string;
  availability: string;
  location: string;
  email: string;
  resumeUrl: string;
  portraitUrl: string;
  aboutImageUrl: string;
  siteLogoUrl: string;
  menu: MenuItem[];
  projects: Project[];
  posts: Post[];
  achievements: Achievement[];
  skills: Skill[];
  education: Education[];
  certificates: Certificate[];
};

export const defaultContent: PortfolioContent = {
  name: "ROD IAN PASUBILLO",
  title: "FREELANCER & PROGRAMMER",
  aboutHeading: "I design and develop thoughtful web experiences",
  aboutCopy:
    "I am a freelance programmer focused on accessible, responsive websites and web applications. I care about thoughtful interfaces, dependable code, and making every screen feel effortless to use.",
  projectsHeading: "Selected work, built with purpose.",
  projectsDescription:
    "Template case studies are ready to replace with live projects, outcomes, and links from the administration area.",
  skillsHeading: "Skills",
  skillsDescription: "",
  writingHeading: "Notes on design and development.",
  writingDescription:
    "Practical observations from building useful products for the web.",
  availability: "Available for freelance and full-time opportunities",
  location: "BASED IN THE PHILIPPINES · WORKING WORLDWIDE",
  email: "",
  resumeUrl: "",
  portraitUrl: "",
  aboutImageUrl: "",
  siteLogoUrl: "",
  menu: [
    { id: "about", label: "ABOUT", href: "#about", enabled: true },
    { id: "projects", label: "PROJECTS", href: "#projects", enabled: true },
    { id: "skills", label: "SKILLS", href: "#skills", enabled: true },
    { id: "education", label: "EDUCATION", href: "#education", enabled: true },
    { id: "certificates", label: "CERTIFICATES", href: "#certificates", enabled: true },
    { id: "blog", label: "BLOG", href: "#blog", enabled: true },
    { id: "contact", label: "CONTACT", href: "#contact", enabled: true },
  ],
  projects: [
    {
      id: "template-project",
      title: "Portfolio Website",
      description:
        "A personal portfolio site to present my work and background.",
      href: "",
      category: "PORTFOLIO DEVELOPMENT",
      year: "2026",
      stack: "NEXT.JS · TYPESCRIPT · DATABASE",
      imageUrl: "",
      logoUrl: "",
    },
    {
      id: "template-project-two",
      title: "Web Application",
      description:
        "A web application with core features and a clean, usable interface.",
      href: "",
      category: "WEB APPLICATION",
      year: "2026",
      stack: "REACT · API · RESPONSIVE UI",
      imageUrl: "",
      logoUrl: "",
    },
    {
      id: "template-project-three",
      title: "Landing Page",
      description:
        "A simple and responsive landing page for a web project.",
      href: "",
      category: "DESIGN & DEVELOPMENT",
      year: "2025",
      stack: "NEXT.JS · CMS · MOTION",
      imageUrl: "",
      logoUrl: "",
    },
  ],
  posts: [
    {
      id: "sample-post",
      title: "A Practical Approach to Building and Shipping Web Apps",
      excerpt:
        "How I move from a rough idea to a focused product without losing sight of the person who will use it.",
      href: "",
      date: "8 MIN READ",
    },
    {
      id: "sample-post-two",
      title: "What Makes a Website Feel Fast?",
      excerpt:
        "Performance is more than a score. It is the feeling that every interaction responds exactly when it should.",
      href: "",
      date: "5 MIN READ",
    },
  ],
  achievements: [],
  skills: [
    { id: "front-end", name: "Front-end development", detail: "Responsive interfaces built with modern React and Next.js workflows." },
    { id: "back-end", name: "Back-end systems", detail: "Practical APIs, authentication, data flows, and maintainable application logic." },
    { id: "database", name: "Database design", detail: "Structured PostgreSQL data models built for reliable day-to-day use." },
    { id: "product-ui", name: "Accessible UI", detail: "Clear interaction patterns that work across devices, inputs, and screen sizes." },
  ],
  education: [
    { id: "education-template", program: "Education record", school: "Add your school or institution in Admin", period: "YEAR — YEAR", detail: "Add your degree, program, relevant coursework, and academic highlights.", logoUrl: "" },
  ],
  certificates: [
    { id: "certificate-template", title: "Certificate title", issuer: "Add the issuing organization in Admin", year: "YEAR", href: "", imageUrl: "", badgeUrl: "" },
  ],
};

const LEGACY_SKILLS_HEADING = "Clear thinking across the full web stack.";
const LEGACY_SKILLS_DESCRIPTION =
  "I am a freelance programmer focused on accessible, responsive websites and web applications. I care about thoughtful interfaces, dependable code, and making every screen feel effortless to use.";

export function normalizePortfolioContent(value?: Partial<PortfolioContent> | null): PortfolioContent {
  if (!value) return defaultContent;
  const menu = (Array.isArray(value.menu) ? value.menu : defaultContent.menu)
    .map((item) => ({
      ...item,
      href: item.id === "about" && item.href === "#top" ? "#about" : item.href,
      enabled: item.enabled !== false,
    }));
  if (!menu.some((item) => item.id === "contact" || (item.label.trim().toLowerCase() === "contact" && item.href === "#contact"))) {
    menu.push({ id: "contact", label: "CONTACT", href: "#contact", enabled: true });
  }

  return {
    ...defaultContent,
    ...value,
    skillsHeading: value.skillsHeading === LEGACY_SKILLS_HEADING ? defaultContent.skillsHeading : value.skillsHeading ?? defaultContent.skillsHeading,
    skillsDescription: value.skillsDescription === LEGACY_SKILLS_DESCRIPTION ? defaultContent.skillsDescription : value.skillsDescription ?? defaultContent.skillsDescription,
    menu,
    projects: Array.isArray(value.projects) ? value.projects.map((project, index) => ({
      ...defaultContent.projects[index % defaultContent.projects.length],
      ...project,
    })) : defaultContent.projects,
    posts: Array.isArray(value.posts) ? value.posts.map((post, index) => ({
      ...defaultContent.posts[index % defaultContent.posts.length],
      ...post,
    })) : defaultContent.posts,
    achievements: Array.isArray(value.achievements) ? value.achievements.map((item) => ({ ...item, badgeUrl: item.badgeUrl ?? "" })) : [],
    skills: Array.isArray(value.skills) ? value.skills : defaultContent.skills,
    education: Array.isArray(value.education) ? value.education.map((item) => ({ ...item, logoUrl: item.logoUrl ?? "" })) : defaultContent.education,
    certificates: Array.isArray(value.certificates) ? value.certificates.map((item) => ({ ...item, imageUrl: item.imageUrl ?? "", badgeUrl: item.badgeUrl ?? "" })) : defaultContent.certificates,
  };
}
