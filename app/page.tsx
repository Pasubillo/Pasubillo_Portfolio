import Image, { StaticImageData } from "next/image";
import { ArrowRight, ArrowUp, Download, Mail } from "lucide-react";
import { Fragment, type ReactNode } from "react";
import { ContactForm } from "@/components/ContactForm";
import { CertificateCarousel } from "@/components/CertificateCarousel";
import { LoadingScreen } from "@/components/LoadingScreen";
import { ScrollRevealController } from "@/components/ScrollRevealController";
import { ClassicMobileMenu } from "@/components/ClassicMobileMenu";
import portraitPlate from "@/assets/plates/portrait.png";
import projectOnePlate from "@/assets/plates/project-one-visual.png";
import projectTwoPlate from "@/assets/plates/project-two-visual.png";
import projectThreePlate from "@/assets/plates/project-three-visual.png";
import { defaultContent, normalizePortfolioContent } from "@/lib/content";
import { readPortfolioContent } from "@/lib/portfolioRepository";

export const dynamic = "force-dynamic";

async function getContent() {
  try {
    return normalizePortfolioContent(await readPortfolioContent());
  } catch (error) {
    console.error("Using default portfolio content because the database is unavailable", error);
    return defaultContent;
  }
}

const projectPlates: StaticImageData[] = [projectOnePlate, projectTwoPlate, projectThreePlate];

export default async function HomePage() {
  const content = await getContent();
  const contactHref = content.email ? `mailto:${content.email}` : "#contact";
  const [titleLineOne, ...titleRest] = content.title.split(" & ");
  const titleLineTwo = titleRest.length ? titleRest.join(" & ") : "PROGRAMMER";
  const hasProjects = content.projects.length > 0;
  const hasSkills = content.skills.length > 0;
  const hasEducation = content.education.length > 0;
  const hasCertificates = content.certificates.length > 0;
  const hasAchievements = content.achievements.length > 0;
  const hasPosts = content.posts.length > 0;
  const availableSections: Record<string, boolean> = {
    about: true,
    projects: hasProjects,
    "all-projects": hasProjects,
    skills: hasSkills,
    education: hasEducation,
    certificates: hasCertificates,
    achievements: hasAchievements,
    blog: hasPosts,
    contact: true,
  };
  const publicMenu = content.menu.filter((item) => {
    if (item.enabled === false) return false;
    const sectionId = item.href.startsWith("#") ? item.href.slice(1) : "";
    return availableSections[sectionId] !== false;
  });
  const selectedProjects = content.projects.slice(0, 3);
  const sectionContent: Record<string, ReactNode> = {
    projects: hasProjects ? (
      <section id="projects" className="portfolio-section projects-feature-section" aria-labelledby="projects-title">
        <div className="classic-projects">
          <div className="classic-projects-heading" data-reveal="casebook-heading">
            <h2 id="projects-title" className="r-projects-title" data-region="projects-title">{content.projectsHeading}</h2>
            <p className="r-projects-description" data-region="projects-description">{content.projectsDescription}</p>
            <a className="r-projects-all" data-region="projects-all" href="#all-projects">View all projects <ArrowRight aria-hidden="true" /></a>
          </div>
          {selectedProjects.map((project, index) => {
            const number = ["one", "two", "three"][index];
            const href = project.href || "#all-projects";
            return (
              <article className={`r-project-${number}-card classic-project-card`} data-region={`project-${number}-card`} data-reveal="casebook-card" key={project.title}>
                <figure className={`r-project-${number}-visual classic-project-visual`} data-region={`project-${number}-visual`}>
                  <Image className={project.imageUrl ? "uploaded-cover" : undefined} src={project.imageUrl || projectPlates[index] || projectOnePlate} alt={project.imageUrl ? `${project.title} project preview` : ""} sizes="13vw" unoptimized={Boolean(project.imageUrl)} />
                </figure>
                <h3 className={`r-project-${number}-title`} data-region={`project-${number}-title`}>{project.title}</h3>
                <p className={`r-project-${number}-description`} data-region={`project-${number}-description`}>{project.description}</p>
                {project.href ? (
                  <a className={`r-project-${number}-link classic-project-link`} data-region={`project-${number}-link`} href={href}>View project <ArrowRight aria-hidden="true" /></a>
                ) : (
                  <span className={`r-project-${number}-link classic-project-link template-project-state`} data-region={`project-${number}-link`}>Template preview</span>
                )}
              </article>
            );
          })}
        </div>
      </section>
    ) : null,
    "all-projects": hasProjects ? (
      <section id="all-projects" className="portfolio-section projects-ledger" aria-label="All projects">
        <div className="ledger-list" data-reveal="ledger">
          {content.projects.map((project, index) => (
            <article className="ledger-row" key={project.id}>
              <span className="ledger-number">{String(index + 1).padStart(2, "0")}</span>
              <div className="ledger-main">
                {project.logoUrl && <Image className="ledger-logo" src={project.logoUrl} alt={`${project.title} logo`} width={96} height={48} unoptimized />}
                <p>{project.category} · {project.year}</p>
                <h3>{project.title}</h3>
                <p>{project.description}</p>
              </div>
              <div className="ledger-meta">
                <span>{project.stack}</span>
                {project.href ? <a href={project.href}>Open project <ArrowRight aria-hidden="true" /></a> : <span className="template-label">Template case study</span>}
              </div>
            </article>
          ))}
        </div>
      </section>
    ) : null,
    about: (
      <section id="about" className="portfolio-section about-me-section" aria-labelledby="about-title">
        <div className="about-me-grid" data-reveal="section-head">
          <figure className="about-me-photo">
            <Image
              src={content.aboutImageUrl || content.portraitUrl || portraitPlate}
              alt={`${content.name} portrait`}
              fill
              sizes="(max-width: 900px) 100vw, 36vw"
              unoptimized={Boolean(content.aboutImageUrl || content.portraitUrl)}
            />
          </figure>
          <div className="about-me-copy">
            <h2 id="about-title">About Me</h2>
            <p>{content.aboutCopy}</p>
          </div>
        </div>
      </section>
    ),
    skills: hasSkills ? (
      <section id="skills" className="portfolio-section skills-section" aria-labelledby="skills-title">
        <div className="section-intro skills-intro" data-reveal="section-head">
          <div>
            <h2 id="skills-title">{content.skillsHeading}</h2>
            {content.skillsDescription && <p>{content.skillsDescription}</p>}
          </div>
        </div>
        <div className="skill-grid" data-reveal="tile-grid">
          {content.skills.map((skill, index) => (
            <article key={skill.id}>
              <span>{String(index + 1).padStart(2, "0")}</span>
              <h3>{skill.name}</h3>
              <p>{skill.detail}</p>
            </article>
          ))}
        </div>
      </section>
    ) : null,
    education: hasEducation ? (
      <section id="education" className="portfolio-section education-section" aria-labelledby="education-title">
        <div className="credentials-column" data-reveal="credential-stack">
          <h2 id="education-title">Education</h2>
          <div className="credential-list">
            {content.education.map((entry) => (
              <article key={entry.id}>
                {entry.logoUrl && <Image className="credential-mark" src={entry.logoUrl} alt={`${entry.school} logo`} width={72} height={72} unoptimized />}
                <div><span>{entry.period}</span><h3>{entry.program}</h3></div>
                <strong>{entry.school}</strong>
                <p>{entry.detail}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
    ) : null,
    certificates: hasCertificates ? (
      <section id="certificates" className="portfolio-section certificates-section" aria-labelledby="certificates-title">
        <div className="credentials-column" data-reveal="credential-stack">
          <h2 id="certificates-title">Certificates</h2>
          <CertificateCarousel certificates={content.certificates} />
        </div>
      </section>
    ) : null,
    achievements: hasAchievements ? (
      <section id="achievements" className="portfolio-section achievements-section" aria-labelledby="achievements-title">
        <div className="section-intro" data-reveal="section-head">
          <div><h2 id="achievements-title">Milestones</h2><p>Selected professional and academic achievements.</p></div>
        </div>
        <div className="achievement-list" data-reveal="ledger">
          {content.achievements.map((achievement) => <article className={achievement.badgeUrl ? "has-badge" : ""} key={achievement.id}>{achievement.badgeUrl && <Image className="achievement-badge" src={achievement.badgeUrl} alt={`${achievement.title} badge`} width={64} height={64} unoptimized />}<span>{achievement.year}</span><h3>{achievement.title}</h3><p>{achievement.detail}</p></article>)}
        </div>
      </section>
    ) : null,
    blog: hasPosts ? (
      <section id="blog" className="portfolio-section writing-section" aria-label="Blog posts">
        <div className="post-grid" data-reveal="tile-grid">
          {content.posts.map((post, index) => (
            <article key={post.id}>
              <span>{String(index + 1).padStart(2, "0")} · {post.date}</span>
              <h3>{post.title}</h3>
              <p>{post.excerpt}</p>
              {post.href ? <a href={post.href}>Read article <ArrowRight aria-hidden="true" /></a> : <span className="template-label">Draft preview</span>}
            </article>
          ))}
        </div>
      </section>
    ) : null,
    contact: (
      <section id="contact" className="portfolio-section contact-section-classic" aria-labelledby="contact-title">
        <div className="contact-copy" data-reveal="section-head">
          <h2 id="contact-title">Have a project in mind? Let&apos;s make it clear, useful, and built to last.</h2>
          <p>{content.location}</p>
          <div className="contact-actions">
            {content.email ? <a href={`mailto:${content.email}`}><Mail aria-hidden="true" /> Email me</a> : <span><Mail aria-hidden="true" /> Add email in Admin</span>}
            {content.resumeUrl ? <a href={content.resumeUrl}><Download aria-hidden="true" /> Resume</a> : <span><Download aria-hidden="true" /> Add résumé in Admin</span>}
          </div>
        </div>
        <ContactForm email={content.email} />
      </section>
    ),
  };
  const defaultSectionOrder = ["projects", "all-projects", "about", "skills", "education", "certificates", "achievements", "blog", "contact"];
  const orderedSectionIds: string[] = [];
  for (const item of publicMenu) {
    const sectionId = item.href.startsWith("#") ? item.href.slice(1) : "";
    if (sectionId && sectionContent[sectionId] != null && !orderedSectionIds.includes(sectionId)) {
      orderedSectionIds.push(sectionId);
    }
  }
  for (const sectionId of defaultSectionOrder) {
    if (sectionContent[sectionId] != null && !orderedSectionIds.includes(sectionId)) {
      orderedSectionIds.push(sectionId);
    }
  }

  return (
    <>
      <LoadingScreen />
      <ScrollRevealController />
      <a className="skip-link" href="#main-content">Skip to main content</a>
      <main id="main-content" className="classic-shell" aria-label="Rod Ian Pasubillo portfolio">
        <header className="scroll-nav" aria-label="Current section navigation">
          <div className="scroll-nav-identity">
            <a className={`scroll-nav-brand${content.siteLogoUrl ? " has-logo" : ""}`} href="#top" aria-label={`${content.name}, back to top`}>
              {content.siteLogoUrl ? <Image src={content.siteLogoUrl} alt="" width={120} height={40} unoptimized /> : content.name}
            </a>
          </div>
          <nav>
            {publicMenu.map((item) => <a href={item.href} key={`scroll-${item.id}`}>{item.label}</a>)}
          </nav>
        </header>
        <div id="top" className="classic-first-view without-projects">
        <header className="classic-header" aria-label="Primary navigation">
          <a className={`r-header-brand${content.siteLogoUrl ? " has-logo" : ""}`} data-region="header-brand" href="#top" aria-label={content.name}>
            {content.siteLogoUrl ? <Image src={content.siteLogoUrl} alt="" width={180} height={54} unoptimized /> : content.name}
          </a>
          <nav className="classic-dynamic-nav">
            {publicMenu.map((item) => (
              <a href={item.href} key={item.id}>{item.label}</a>
            ))}
          </nav>
          <ClassicMobileMenu menu={publicMenu} />
          <span className="r-header-rule" data-region="header-rule" aria-hidden="true" />
        </header>

        <section className="classic-hero" aria-labelledby="hero-title">
          <h1 id="hero-title" className="r-hero-title" data-region="hero-title">{titleLineOne}{titleRest.length ? " &" : ""}<br />{titleLineTwo}</h1>
          <span className="r-hero-accent" data-region="hero-accent" aria-hidden="true" />
          <p className="r-hero-headline" data-region="hero-headline">{content.aboutHeading}</p>
          <p className="r-hero-availability" data-region="hero-availability">{content.availability}</p>
          {hasProjects && (
            <a className="r-view-projects classic-primary-action" data-region="view-projects" href="#projects">
              <span>View projects</span><ArrowRight aria-hidden="true" />
            </a>
          )}
          <a className="r-contact-button classic-secondary-action" data-region="contact-button" href={contactHref}>
            <span>Contact me</span><Mail aria-hidden="true" />
          </a>
          <figure className="r-portrait" data-region="portrait">
            <Image src={content.portraitUrl || portraitPlate} alt={`${content.name} portrait`} preload sizes="42vw" unoptimized={Boolean(content.portraitUrl)} />
          </figure>
          <span className="r-hero-bottom-rule" data-region="hero-bottom-rule" aria-hidden="true" />
        </section>

        </div>
        {orderedSectionIds.map((sectionId) => (
          <Fragment key={sectionId}>{sectionContent[sectionId]}</Fragment>
        ))}

        <footer className="classic-footer">
          <strong>{content.name}</strong>
          <span>{content.title}</span>
          <a href="#top">Back to top ↑</a>
          <p>© {new Date().getFullYear()} · Portfolio content managed with PostgreSQL</p>
        </footer>
        <a className="back-to-top" href="#top" aria-label="Back to the top of the portfolio">
          <ArrowUp aria-hidden="true" />
        </a>
      </main>
    </>
  );
}
