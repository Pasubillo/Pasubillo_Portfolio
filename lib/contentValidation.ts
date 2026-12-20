import type { PortfolioContent } from "@/lib/content";

// Content validation limits
const LIMITS = {
  short: 120,
  medium: 300,
  long: 2_000,
  menu: 13,
  projects: 24,
  posts: 50,
  achievements: 30,
  skills: 30,
  education: 20,
  certificates: 40,
};

// Validate text values
function validText(
  value: unknown,
  max: number,
  required = true
): boolean {
  return (
    typeof value === "string" &&
    value.length <= max &&
    (!required || value.trim().length > 0)
  );
}

// Validate object structure
function isValidObject(
  value: unknown
): value is Record<string, unknown> {
  return (
    value !== null &&
    typeof value === "object" &&
    !Array.isArray(value)
  );
}

// Validate URLs and internal navigation links
export function isSafeLink(
  value: unknown,
  allowEmpty = true
): boolean {
  if (typeof value !== "string") {
    return false;
  }

  const link = value.trim();

  // Allow empty links when permitted
  if (!link) {
    return allowEmpty;
  }

  // Reject control characters and backslashes
  if (/[\u0000-\u001F\u007F\\]/.test(link)) {
    return false;
  }

  // Allow internal anchor links
  if (link.startsWith("#")) {
    return link.length > 1;
  }

  // Allow internal paths but reject protocol-relative URLs
  if (link.startsWith("/")) {
    return !link.startsWith("//");
  }

  // Validate external URLs
  try {
    const url = new URL(link);

    return (
      url.protocol === "http:" ||
      url.protocol === "https:" ||
      url.protocol === "mailto:"
    );
  } catch {
    return false;
  }
}

function isSafeMediaUrl(value: unknown): boolean {
  if (typeof value !== "string" || value.length > 2_000) return false;
  const link = value.trim();
  if (!link) return true;
  if (/[\u0000-\u001F\u007F\\]/.test(link)) return false;
  if (link.startsWith("/")) return !link.startsWith("//");
  try {
    return new URL(link).protocol === "https:";
  } catch {
    return false;
  }
}

// Main portfolio content validation
export function validatePortfolioContent(
  value: unknown
):
  | { valid: true; content: PortfolioContent }
  | { valid: false; error: string } {

  // Validate root content object
  if (!isValidObject(value)) {
    return {
      valid: false,
      error: "Content must be an object.",
    };
  }

  const content = value as unknown as PortfolioContent;

  // ==================================================
  // 1. PERSONAL INFORMATION
  // ==================================================

  if (
    !validText(content.name, LIMITS.short) ||
    !validText(content.title, LIMITS.short)
  ) {
    return {
      valid: false,
      error:
        "Name and professional title are required and must be under 120 characters.",
    };
  }

  // ==================================================
  // 2. ABOUT SECTION
  // ==================================================

  if (
    !validText(content.aboutHeading, LIMITS.medium) ||
    !validText(content.aboutCopy, LIMITS.long)
  ) {
    return {
      valid: false,
      error: "About content is missing or too long.",
    };
  }

  if (
    !validText(content.projectsHeading, LIMITS.medium) ||
    !validText(content.projectsDescription, LIMITS.long) ||
    !validText(content.skillsHeading, LIMITS.medium) ||
    !validText(content.skillsDescription, LIMITS.long, false) ||
    !validText(content.writingHeading, LIMITS.medium) ||
    !validText(content.writingDescription, LIMITS.long)
  ) {
    return {
      valid: false,
      error: "Section headings or descriptions are missing or too long.",
    };
  }

  // ==================================================
  // 3. AVAILABILITY AND LOCATION
  // ==================================================

  if (
    !validText(content.availability, LIMITS.short) ||
    !validText(content.location, LIMITS.short)
  ) {
    return {
      valid: false,
      error:
        "Availability and location labels are required and must be under 120 characters.",
    };
  }

  // ==================================================
  // 4. CONTACT INFORMATION
  // ==================================================

  const emailValid =
    typeof content.email === "string" &&
    (
      content.email === "" ||
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(content.email)
    );

  if (
    !validText(content.email, LIMITS.medium, false) ||
    !emailValid ||
    !validText(content.resumeUrl, LIMITS.medium, false) ||
    !isSafeLink(content.resumeUrl) ||
    !isSafeMediaUrl(content.portraitUrl) ||
    !isSafeMediaUrl(content.aboutImageUrl) ||
    !isSafeMediaUrl(content.siteLogoUrl)
  ) {
    return {
      valid: false,
      error: "Contact settings contain an invalid value or link.",
    };
  }

  // ==================================================
  // 5. NAVIGATION MENU
  // ==================================================

  if (
    !Array.isArray(content.menu) ||
    content.menu.length > LIMITS.menu ||
    content.menu.some(
      (item) =>
        !isValidObject(item) ||
        !validText(item.id, LIMITS.short) ||
        !validText(item.label, LIMITS.short) ||
        (item.enabled !== undefined && typeof item.enabled !== "boolean") ||
        !isSafeLink(item.href, false)
    )
  ) {
    return {
      valid: false,
      error:
        "Navigation contains an invalid item or exceeds 13 items.",
    };
  }

  // ==================================================
  // 6. PROJECTS
  // ==================================================

  if (
    !Array.isArray(content.projects) ||
    content.projects.length > LIMITS.projects ||
    content.projects.some(
      (item) =>
        !isValidObject(item) ||
        !validText(item.id, LIMITS.short) ||
        !validText(item.title, LIMITS.medium) ||
        !validText(item.description, LIMITS.long) ||
        !validText(item.category, LIMITS.short) ||
        !validText(item.year, 20) ||
        !validText(item.stack, LIMITS.medium) ||
        !isSafeLink(item.href) ||
        !isSafeMediaUrl(item.imageUrl) ||
        !isSafeMediaUrl(item.logoUrl)
    )
  ) {
    return {
      valid: false,
      error: "Projects contain invalid or oversized content.",
    };
  }

  // ==================================================
  // 7. POSTS AND WRITING
  // ==================================================

  if (
    !Array.isArray(content.posts) ||
    content.posts.length > LIMITS.posts ||
    content.posts.some(
      (item) =>
        !isValidObject(item) ||
        !validText(item.id, LIMITS.short) ||
        !validText(item.title, LIMITS.medium) ||
        !validText(item.excerpt, LIMITS.long) ||
        !validText(item.date, LIMITS.short) ||
        !isSafeLink(item.href)
    )
  ) {
    return {
      valid: false,
      error: "Writing entries contain invalid or oversized content.",
    };
  }

  // ==================================================
  // 8. ACHIEVEMENTS
  // ==================================================

  if (
    !Array.isArray(content.achievements) ||
    content.achievements.length > LIMITS.achievements ||
    content.achievements.some(
      (item) =>
        !isValidObject(item) ||
        !validText(item.id, LIMITS.short) ||
        !validText(item.title, LIMITS.medium) ||
        !validText(item.detail, LIMITS.long) ||
        !validText(item.year, 20) ||
        !isSafeMediaUrl(item.badgeUrl)
    )
  ) {
    return {
      valid: false,
      error: "Achievements contain invalid or oversized content.",
    };
  }

  // ==================================================
  // 9. SKILLS
  // ==================================================

  if (
    !Array.isArray(content.skills) ||
    content.skills.length > LIMITS.skills ||
    content.skills.some(
      (item) =>
        !isValidObject(item) ||
        !validText(item.id, LIMITS.short) ||
        !validText(item.name, LIMITS.medium) ||
        !validText(item.detail, LIMITS.long)
    )
  ) {
    return {
      valid: false,
      error: "Skills contain invalid or oversized content.",
    };
  }

  // ==================================================
  // 10. EDUCATION
  // ==================================================

  if (
    !Array.isArray(content.education) ||
    content.education.length > LIMITS.education ||
    content.education.some(
      (item) =>
        !isValidObject(item) ||
        !validText(item.id, LIMITS.short) ||
        !validText(item.program, LIMITS.medium) ||
        !validText(item.school, LIMITS.medium) ||
        !validText(item.period, LIMITS.short) ||
        !validText(item.detail, LIMITS.long) ||
        !isSafeMediaUrl(item.logoUrl)
    )
  ) {
    return {
      valid: false,
      error: "Education entries contain invalid or oversized content.",
    };
  }

  // ==================================================
  // 11. CERTIFICATES
  // ==================================================

  if (
    !Array.isArray(content.certificates) ||
    content.certificates.length > LIMITS.certificates ||
    content.certificates.some(
      (item) =>
        !isValidObject(item) ||
        !validText(item.id, LIMITS.short) ||
        !validText(item.title, LIMITS.medium) ||
        !validText(item.issuer, LIMITS.medium) ||
        !validText(item.year, LIMITS.short) ||
        !isSafeLink(item.href) ||
        !isSafeMediaUrl(item.imageUrl) ||
        !isSafeMediaUrl(item.badgeUrl)
    )
  ) {
    return {
      valid: false,
      error: "Certificates contain invalid or oversized content.",
    };
  }

  // ==================================================
  // VALIDATION SUCCESSFUL
  // ==================================================

  return {
    valid: true,
    content,
  };
}
