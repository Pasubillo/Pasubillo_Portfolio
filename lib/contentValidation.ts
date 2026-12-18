import { PortfolioContent } from "@/lib/content";

const LIMITS = {
  short: 120,
  medium: 300,
  long: 2_000,
  menu: 12,
  projects: 24,
  posts: 50,
  achievements: 30,
  skills: 30,
  education: 20,
  certificates: 40,
};

function validText(value: unknown, max: number, required = true) {
  return typeof value === "string" && value.length <= max && (!required || value.trim().length > 0);
}

export function isSafeLink(value: unknown, allowEmpty = true) {
  if (typeof value !== "string") return false;
  const link = value.trim();
  if (!link) return allowEmpty;
  if ((link.startsWith("#") && link.length > 1) || link.startsWith("/")) return true;
  try {
    const url = new URL(link);
    return url.protocol === "http:" || url.protocol === "https:" || url.protocol === "mailto:";
  } catch {
    return false;
  }
}

export function validatePortfolioContent(value: unknown): { valid: true; content: PortfolioContent } | { valid: false; error: string } {
  if (!value || typeof value !== "object") return { valid: false, error: "Content must be an object." };
  const content = value as PortfolioContent;

  if (!validText(content.name, LIMITS.short) || !validText(content.title, LIMITS.short)) {
    return { valid: false, error: "Name and professional title are required and must be under 120 characters." };
  }
  if (!validText(content.aboutHeading, LIMITS.medium) || !validText(content.aboutCopy, LIMITS.long)) {
    return { valid: false, error: "About content is missing or too long." };
  }
  if (!validText(content.availability, LIMITS.short) || !validText(content.location, LIMITS.short)) {
    return { valid: false, error: "Availability and location labels are required and must be under 120 characters." };
  }
  const emailValid = !content.email || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(content.email);
  if (!validText(content.email, LIMITS.medium, false) || !emailValid || !validText(content.resumeUrl, LIMITS.medium, false) || !isSafeLink(content.resumeUrl)) {
    return { valid: false, error: "Contact settings contain an invalid value or link." };
  }
  if (!Array.isArray(content.menu) || content.menu.length > LIMITS.menu || content.menu.some((item) => !validText(item.id, LIMITS.short) || !validText(item.label, LIMITS.short) || !isSafeLink(item.href, false))) {
    return { valid: false, error: "Navigation contains an invalid item or exceeds 12 items." };
  }
  if (!Array.isArray(content.projects) || content.projects.length > LIMITS.projects || content.projects.some((item) =>
    !validText(item.id, LIMITS.short) || !validText(item.title, LIMITS.medium) || !validText(item.description, LIMITS.long) ||
    !validText(item.category, LIMITS.short) || !validText(item.year, 20) || !validText(item.stack, LIMITS.medium) || !isSafeLink(item.href))) {
    return { valid: false, error: "Projects contain invalid or oversized content." };
  }
  if (!Array.isArray(content.posts) || content.posts.length > LIMITS.posts || content.posts.some((item) =>
    !validText(item.id, LIMITS.short) || !validText(item.title, LIMITS.medium) || !validText(item.excerpt, LIMITS.long) ||
    !validText(item.date, LIMITS.short) || !isSafeLink(item.href))) {
    return { valid: false, error: "Writing entries contain invalid or oversized content." };
  }
  if (!Array.isArray(content.achievements) || content.achievements.length > LIMITS.achievements || content.achievements.some((item) =>
    !validText(item.id, LIMITS.short) || !validText(item.title, LIMITS.medium) || !validText(item.detail, LIMITS.long) || !validText(item.year, 20))) {
    return { valid: false, error: "Achievements contain invalid or oversized content." };
  }
  if (!Array.isArray(content.skills) || content.skills.length > LIMITS.skills || content.skills.some((item) =>
    !validText(item.id, LIMITS.short) || !validText(item.name, LIMITS.medium) || !validText(item.detail, LIMITS.long))) {
    return { valid: false, error: "Skills contain invalid or oversized content." };
  }
  if (!Array.isArray(content.education) || content.education.length > LIMITS.education || content.education.some((item) =>
    !validText(item.id, LIMITS.short) || !validText(item.program, LIMITS.medium) || !validText(item.school, LIMITS.medium) ||
    !validText(item.period, LIMITS.short) || !validText(item.detail, LIMITS.long))) {
    return { valid: false, error: "Education entries contain invalid or oversized content." };
  }
  if (!Array.isArray(content.certificates) || content.certificates.length > LIMITS.certificates || content.certificates.some((item) =>
    !validText(item.id, LIMITS.short) || !validText(item.title, LIMITS.medium) || !validText(item.issuer, LIMITS.medium) ||
    !validText(item.year, LIMITS.short) || !isSafeLink(item.href))) {
    return { valid: false, error: "Certificates contain invalid or oversized content." };
  }

  return { valid: true, content };
}
