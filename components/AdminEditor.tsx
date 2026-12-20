"use client";

import Link from "next/link";
import {
  AlertCircle, ArrowDown, ArrowUp, Award, BookOpen, CheckCircle2, Database,
  ChevronDown, ExternalLink, FileText, FolderKanban, GraduationCap, HardDrive, LayoutDashboard,
  Mail, Menu, Plus, RotateCcw, Save, ShieldCheck, Sparkles, Trash2, UserRound, X,
  type LucideIcon,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { AdminLogoutButton } from "@/components/AdminLogoutButton";
import { AdminMediaUpload } from "@/components/AdminMediaUpload";
import { LogoMark } from "@/components/LogoMark";
import { usePortfolio } from "@/components/PortfolioProvider";
import { defaultContent, PortfolioContent } from "@/lib/content";
import { validatePortfolioContent } from "@/lib/contentValidation";

type AdminSectionId = "dashboard" | "profile" | "navigation" | "projects" | "skills" | "education" | "certificates" | "achievements" | "writing" | "contact-settings";

const ADMIN_SECTIONS: { id: AdminSectionId; label: string; title: string; description: string; icon: LucideIcon }[] = [
  { id: "dashboard", label: "Dashboard", title: "Dashboard", description: "Portfolio status, content health, and quick actions.", icon: LayoutDashboard },
  { id: "profile", label: "Profile", title: "Profile", description: "Public identity, introduction, and availability.", icon: UserRound },
  { id: "navigation", label: "Navigation", title: "Navigation", description: "Manage menu links and choose which appear on the portfolio.", icon: Menu },
  { id: "projects", label: "Projects", title: "Projects", description: "Manage project summaries, stack, dates, and links.", icon: FolderKanban },
  { id: "skills", label: "Skills", title: "Skills", description: "Capabilities shown throughout the portfolio.", icon: Sparkles },
  { id: "education", label: "Education", title: "Education", description: "Academic programs, institutions, and details.", icon: GraduationCap },
  { id: "certificates", label: "Certificates", title: "Certificates", description: "Credentials and their verification links.", icon: Award },
  { id: "achievements", label: "Achievements", title: "Achievements", description: "Professional and academic milestones.", icon: CheckCircle2 },
  { id: "writing", label: "Writing", title: "Writing", description: "Blog previews, reading labels, and published links.", icon: FileText },
  { id: "contact-settings", label: "Contact", title: "Contact", description: "Email and résumé settings for public actions.", icon: Mail },
];

function sectionFromHash(): AdminSectionId {
  if (typeof window === "undefined") return "dashboard";
  const value = window.location.hash.slice(1) as AdminSectionId;
  return ADMIN_SECTIONS.some((section) => section.id === value) ? value : "dashboard";
}

function moveItem<T>(items: T[], index: number, direction: -1 | 1) {
  const target = index + direction;
  if (target < 0 || target >= items.length) return items;
  const next = [...items];
  [next[index], next[target]] = [next[target], next[index]];
  return next;
}

export function AdminEditor({ adminEmail }: { adminEmail: string }) {
  const { content, saveContent, hydrated, databaseConnected } = usePortfolio();
  const [draft, setDraft] = useState<PortfolioContent>(content);
  const [savedJson, setSavedJson] = useState(() => JSON.stringify(content));
  const [activeSection, setActiveSection] = useState<AdminSectionId>("dashboard");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDraft(content);
      setSavedJson(JSON.stringify(content));
    }, 0);
    return () => window.clearTimeout(timer);
  }, [content]);

  useEffect(() => {
    const sync = () => setActiveSection(sectionFromHash());
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);

  const draftJson = useMemo(() => JSON.stringify(draft), [draft]);
  const savedContent = useMemo(() => JSON.parse(savedJson) as PortfolioContent, [savedJson]);
  const dirty = draftJson !== savedJson;
  const validation = useMemo(() => validatePortfolioContent(draft), [draft]);

  const sectionDirty = (section: AdminSectionId) => {
    if (section === "dashboard") return dirty;
    if (section === "profile") {
      return ["name", "title", "aboutHeading", "aboutCopy", "availability", "location", "portraitUrl", "aboutImageUrl", "siteLogoUrl"].some((key) => draft[key as keyof PortfolioContent] !== savedContent[key as keyof PortfolioContent]);
    }
    if (section === "projects") return JSON.stringify(draft.projects) !== JSON.stringify(savedContent.projects) || draft.projectsHeading !== savedContent.projectsHeading || draft.projectsDescription !== savedContent.projectsDescription;
    if (section === "skills") return JSON.stringify(draft.skills) !== JSON.stringify(savedContent.skills) || draft.skillsHeading !== savedContent.skillsHeading || draft.skillsDescription !== savedContent.skillsDescription;
    if (section === "writing") return JSON.stringify(draft.posts) !== JSON.stringify(savedContent.posts) || draft.writingHeading !== savedContent.writingHeading || draft.writingDescription !== savedContent.writingDescription;
    const keys: Partial<Record<AdminSectionId, keyof PortfolioContent>> = {
      navigation: "menu", projects: "projects", skills: "skills", education: "education",
      certificates: "certificates", achievements: "achievements", writing: "posts",
    };
    if (section === "contact-settings") return draft.email !== savedContent.email || draft.resumeUrl !== savedContent.resumeUrl;
    const key = keys[section];
    return key ? JSON.stringify(draft[key]) !== JSON.stringify(savedContent[key]) : false;
  };

  const go = (section: AdminSectionId) => {
    setMobileMenuOpen(false);
    setActiveSection(section);
    window.history.replaceState(null, "", `#${section}`);
    const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
    window.scrollTo({ top: 0, behavior });
  };

  const save = useCallback(async () => {
    if (saving) return;
    const validation = validatePortfolioContent(draft);
    if (!validation.valid) {
      setSaveMessage(validation.error);
      return;
    }
    setSaving(true);
    setSaveMessage(databaseConnected ? "Saving to PostgreSQL…" : "Saving browser preview…");
    const result = await saveContent(draft);
    setSaveMessage(result.message);
    if (result.ok) setSavedJson(JSON.stringify(draft));
    setSaving(false);
  }, [draft, saveContent, saving, databaseConnected]);

  useEffect(() => {
    const handleSave = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "s") {
        event.preventDefault();
        void save();
      }
    };
    window.addEventListener("keydown", handleSave);
    return () => window.removeEventListener("keydown", handleSave);
  }, [save]);

  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    document.body.dataset.adminMenuOpen = "true";
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileMenuOpen(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      delete document.body.dataset.adminMenuOpen;
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [mobileMenuOpen]);

  useEffect(() => {
    const query = window.matchMedia("(min-width: 1025px)");
    const closeAtDesktop = (event: MediaQueryListEvent) => {
      if (event.matches) setMobileMenuOpen(false);
    };
    query.addEventListener("change", closeAtDesktop);
    return () => query.removeEventListener("change", closeAtDesktop);
  }, []);

  if (!hydrated) return <main className="admin-loading" aria-live="polite">Loading portfolio editor…</main>;

  const current = ADMIN_SECTIONS.find((section) => section.id === activeSection) ?? ADMIN_SECTIONS[0];
  const incompleteProjects = draft.projects.filter((project) => !project.href).length;
  const healthChecks = [
    !validation.valid ? { label: validation.error, section: "profile" as AdminSectionId } : null,
    !draft.email ? { label: "Add an email address to activate the contact form.", section: "contact-settings" as AdminSectionId } : null,
    !draft.resumeUrl ? { label: "Add a résumé link for recruiters and clients.", section: "contact-settings" as AdminSectionId } : null,
    incompleteProjects ? { label: `${incompleteProjects} project${incompleteProjects === 1 ? " has" : "s have"} no live link yet.`, section: "projects" as AdminSectionId } : null,
    draft.achievements.length === 0 ? { label: "No achievements are currently published.", section: "achievements" as AdminSectionId } : null,
  ].filter((item): item is { label: string; section: AdminSectionId } => Boolean(item));

  return (
    <main className="admin-studio">
      <aside className="admin-studio-sidebar" aria-label="Portfolio administration">
        <button className="admin-studio-brand" type="button" onClick={() => go("dashboard")}>
          <LogoMark title="Rod logo" />
          <span><strong>Portfolio admin</strong><small>ROD IAN PASUBILLO</small></span>
        </button>
        <nav aria-label="Admin sections">
          {ADMIN_SECTIONS.map((section) => {
            const Icon = section.icon;
            return (
              <button className={activeSection === section.id ? "is-active" : ""} type="button" onClick={() => go(section.id)} aria-current={activeSection === section.id ? "page" : undefined} key={section.id}>
                <Icon aria-hidden="true" /><span>{section.label}</span>
                {sectionDirty(section.id) && section.id !== "dashboard" && <i aria-label="Unsaved changes" />}
              </button>
            );
          })}
        </nav>
        <div className="admin-studio-account">
          <Link href="/" target="_blank"><ExternalLink aria-hidden="true" /> View live portfolio</Link>
          <span><ShieldCheck aria-hidden="true" /><span><strong>2FA verified</strong><small>{adminEmail}</small></span></span>
          <AdminLogoutButton />
        </div>
      </aside>

      <div className="admin-studio-workspace">
        <header className="admin-studio-topbar">
          <button
            className="admin-mobile-menu-trigger"
            type="button"
            aria-label={mobileMenuOpen ? "Close admin navigation" : "Open admin navigation"}
            aria-expanded={mobileMenuOpen}
            aria-controls="admin-mobile-navigation"
            onClick={() => setMobileMenuOpen((current) => !current)}
          >
            {mobileMenuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
          </button>
          <div><h1>{current.title}</h1><p>{current.description}</p></div>
          <div className="admin-studio-save-state">
            <span className={dirty ? "is-dirty" : "is-saved"}><i />{saving ? "Saving…" : dirty ? "Unsaved changes" : "All changes saved"}</span>
            {dirty && <button className="admin-discard" type="button" onClick={() => { if (window.confirm("Discard all unsaved changes?")) { setDraft(JSON.parse(savedJson) as PortfolioContent); setSaveMessage("Changes discarded."); } }}><RotateCcw aria-hidden="true" /> Discard</button>}
            <button className="admin-save" type="button" onClick={() => void save()} disabled={saving || !dirty}><Save aria-hidden="true" /> {saving ? "Saving" : "Save"}<kbd>Ctrl S</kbd></button>
          </div>
        </header>

        {mobileMenuOpen && (
          <>
            <button className="admin-mobile-menu-backdrop" type="button" aria-label="Close admin navigation" onClick={() => setMobileMenuOpen(false)} />
            <nav id="admin-mobile-navigation" className="admin-mobile-navigation" aria-label="Admin sections">
              <div className="admin-mobile-navigation-heading">
                <span>Portfolio admin</span>
                <button type="button" aria-label="Close admin navigation" onClick={() => setMobileMenuOpen(false)}><X aria-hidden="true" /></button>
              </div>
              {ADMIN_SECTIONS.map((section) => {
                const Icon = section.icon;
                return (
                  <button className={activeSection === section.id ? "is-active" : ""} type="button" onClick={() => go(section.id)} key={`mobile-${section.id}`}>
                    <Icon aria-hidden="true" /><span>{section.label}</span>
                  </button>
                );
              })}
              <Link href="/" target="_blank"><ExternalLink aria-hidden="true" /> View live portfolio</Link>
              <AdminLogoutButton />
            </nav>
          </>
        )}

        <div className="admin-studio-content">
          {activeSection === "dashboard" && (
            <section className="admin-dashboard" aria-labelledby="dashboard-title">
              <h2 id="dashboard-title" className="sr-only">Portfolio dashboard</h2>
              <div className={`storage-banner ${databaseConnected ? "is-connected" : "is-local"}`} role="status">
                {databaseConnected ? <Database aria-hidden="true" /> : <HardDrive aria-hidden="true" />}
                <div><strong>{databaseConnected ? "PostgreSQL connected" : "Browser preview mode"}</strong><p>{databaseConnected ? "Secure publishing, audit logging, and cross-device content are active." : "Connect PostgreSQL before publishing changes."}</p></div>
              </div>
              <div className="admin-dashboard-stats">
                <button type="button" onClick={() => go("projects")}><FolderKanban aria-hidden="true" /><strong>{draft.projects.length}</strong><span>Projects</span></button>
                <button type="button" onClick={() => go("skills")}><Sparkles aria-hidden="true" /><strong>{draft.skills.length}</strong><span>Skills</span></button>
                <button type="button" onClick={() => go("education")}><GraduationCap aria-hidden="true" /><strong>{draft.education.length}</strong><span>Education</span></button>
                <button type="button" onClick={() => go("certificates")}><Award aria-hidden="true" /><strong>{draft.certificates.length}</strong><span>Certificates</span></button>
              </div>
              <div className="admin-dashboard-grid">
                <section className="admin-health">
                  <div><h3>Content health</h3><span>{healthChecks.length ? `${healthChecks.length} to review` : "All good"}</span></div>
                  {healthChecks.length ? <ul>{healthChecks.map((check) => <li key={check.label}><button type="button" onClick={() => go(check.section)}><AlertCircle aria-hidden="true" /><span>{check.label}</span><ExternalLink aria-hidden="true" /></button></li>)}</ul> : <p><CheckCircle2 aria-hidden="true" /> Your portfolio content is ready to publish.</p>}
                </section>
                <section className="admin-quick-actions">
                  <h3>Quick actions</h3>
                  <button type="button" onClick={() => { setDraft({ ...draft, projects: [{ id: crypto.randomUUID(), title: "New project", description: "Describe the problem, your work, and the outcome.", href: "", category: "WEB DEVELOPMENT", year: String(new Date().getFullYear()), stack: "NEXT.JS · TYPESCRIPT", imageUrl: "", logoUrl: "" }, ...draft.projects] }); go("projects"); }}>Add a project <Plus aria-hidden="true" /></button>
                  <button type="button" onClick={() => go("profile")}>Edit profile and introduction <UserRound aria-hidden="true" /></button>
                  <button type="button" onClick={() => go("writing")}>Manage writing <BookOpen aria-hidden="true" /></button>
                  <Link href="/" target="_blank">View live portfolio <ExternalLink aria-hidden="true" /></Link>
                </section>
              </div>
            </section>
          )}

          <div className="admin-sections">
          {activeSection === "profile" && <section id="profile">
            <div className="admin-section-title"><span>Profile</span><p>Core public identity and introduction.</p></div>
            <div className="admin-media-grid">
              <AdminMediaUpload label="Portrait photo" hint="Shown in the main portfolio introduction. A portrait PNG, JPEG, or WebP works best." value={draft.portraitUrl} previewFit="cover" onChange={(portraitUrl) => setDraft({ ...draft, portraitUrl })} />
              <AdminMediaUpload label="Site logo" hint="Shown beside your identity in the navigation. Use a transparent logo when possible." value={draft.siteLogoUrl} onChange={(siteLogoUrl) => setDraft({ ...draft, siteLogoUrl })} />
              <AdminMediaUpload label="About Me photo" hint="A separate photo shown beside the About Me section." value={draft.aboutImageUrl} previewFit="cover" onChange={(aboutImageUrl) => setDraft({ ...draft, aboutImageUrl })} />
            </div>
            <div className="field-grid">
              <label>Name<input maxLength={120} value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} /></label>
              <label>Professional title<input maxLength={120} value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} /></label>
              <label className="wide">About heading<input maxLength={300} value={draft.aboutHeading} onChange={(e) => setDraft({ ...draft, aboutHeading: e.target.value })} /></label>
              <label className="wide">Biography<textarea maxLength={2000} value={draft.aboutCopy} onChange={(e) => setDraft({ ...draft, aboutCopy: e.target.value })} /></label>
              <label className="wide">Availability label<input maxLength={120} value={draft.availability} onChange={(e) => setDraft({ ...draft, availability: e.target.value })} /></label>
              <label className="wide">Location label<input maxLength={120} value={draft.location} onChange={(e) => setDraft({ ...draft, location: e.target.value })} /></label>
            </div>
          </section>}

          {activeSection === "navigation" && <section id="navigation">
            <div className="admin-section-title"><span>Navigation</span><p>Add, rename, reorder, or remove public menu items. Portfolio sections follow this order.</p></div>
            <div className="repeat-list">
              {draft.menu.map((item, index) => (
                <div className="repeat-row navigation-row" key={item.id}>
                  <span>{index + 1}</span>
                  <input maxLength={120} aria-label={`Menu ${index + 1} label`} value={item.label} onChange={(e) => setDraft({ ...draft, menu: draft.menu.map((menuItem) => menuItem.id === item.id ? { ...menuItem, label: e.target.value } : menuItem) })} />
                  <input maxLength={300} aria-label={`Menu ${index + 1} link`} value={item.href} onChange={(e) => setDraft({ ...draft, menu: draft.menu.map((menuItem) => menuItem.id === item.id ? { ...menuItem, href: e.target.value } : menuItem) })} />
                  <label className="nav-visibility">
                    <input type="checkbox" checked={item.enabled !== false} aria-label={`Show ${item.label} in portfolio`} onChange={(e) => setDraft({ ...draft, menu: draft.menu.map((menuItem) => menuItem.id === item.id ? { ...menuItem, enabled: e.target.checked } : menuItem) })} />
                    <span>Show</span>
                  </label>
                  <div className="row-actions">
                    <button aria-label={`Move ${item.label} up`} disabled={index === 0} onClick={() => setDraft({ ...draft, menu: moveItem(draft.menu, index, -1) })}><ArrowUp size={16} /></button>
                    <button aria-label={`Move ${item.label} down`} disabled={index === draft.menu.length - 1} onClick={() => setDraft({ ...draft, menu: moveItem(draft.menu, index, 1) })}><ArrowDown size={16} /></button>
                    {item.id !== "contact" && <button aria-label={`Remove ${item.label}`} onClick={() => setDraft({ ...draft, menu: draft.menu.filter((menuItem) => menuItem.id !== item.id) })}><Trash2 size={16} /></button>}
                  </div>
                </div>
              ))}
              <button className="add-row" onClick={() => setDraft({ ...draft, menu: [...draft.menu, { id: crypto.randomUUID(), label: "NEW ITEM", href: "#top", enabled: true }] })}><Plus size={16} /> Add menu item</button>
            </div>
          </section>}

          {activeSection === "projects" && <section id="projects">
            <div className="admin-section-title"><span>Projects</span><p>Add real links when a case study or live project is ready.</p></div>
            <div className="field-grid nested">
              <label className="wide">Section heading<input maxLength={300} value={draft.projectsHeading} onChange={(e) => setDraft({ ...draft, projectsHeading: e.target.value })} /></label>
              <label className="wide">Section description<textarea maxLength={2000} value={draft.projectsDescription} onChange={(e) => setDraft({ ...draft, projectsDescription: e.target.value })} /></label>
            </div>
            {draft.projects.length === 0 && <p className="admin-empty">No projects yet. Add a project to create the first case-study card.</p>}
            {draft.projects.map((project, index) => (
              <details className="admin-repeat-card" key={project.id} open={index === 0}>
                <summary>
                  <span>{project.title || "Untitled project"}</span>
                  <ChevronDown aria-hidden="true" />
                </summary>
                <div className="field-grid">
                <div className="admin-media-grid wide">
                  <AdminMediaUpload label="Project cover" hint="A wide screenshot or project visual for the selected-work preview." value={project.imageUrl} previewFit="cover" onChange={(imageUrl) => setDraft({ ...draft, projects: draft.projects.map((item) => item.id === project.id ? { ...item, imageUrl } : item) })} />
                  <AdminMediaUpload label="Project logo" hint="Optional client or product mark used in the full project list." value={project.logoUrl} onChange={(logoUrl) => setDraft({ ...draft, projects: draft.projects.map((item) => item.id === project.id ? { ...item, logoUrl } : item) })} />
                </div>
                <label className="wide">Project title<input maxLength={300} value={project.title} onChange={(e) => setDraft({ ...draft, projects: draft.projects.map((item) => item.id === project.id ? { ...item, title: e.target.value } : item) })} /></label>
                <label>Category<input maxLength={120} value={project.category} onChange={(e) => setDraft({ ...draft, projects: draft.projects.map((item) => item.id === project.id ? { ...item, category: e.target.value } : item) })} /></label>
                <label>Year<input maxLength={20} value={project.year} onChange={(e) => setDraft({ ...draft, projects: draft.projects.map((item) => item.id === project.id ? { ...item, year: e.target.value } : item) })} /></label>
                <label className="wide">Description<textarea maxLength={2000} value={project.description} onChange={(e) => setDraft({ ...draft, projects: draft.projects.map((item) => item.id === project.id ? { ...item, description: e.target.value } : item) })} /></label>
                <label className="wide">Technology stack<input maxLength={300} value={project.stack} onChange={(e) => setDraft({ ...draft, projects: draft.projects.map((item) => item.id === project.id ? { ...item, stack: e.target.value } : item) })} /></label>
                <label className="wide">Project link <small>Optional. Leave blank to show an honest template state.</small><input maxLength={300} value={project.href} placeholder="https://…" onChange={(e) => setDraft({ ...draft, projects: draft.projects.map((item) => item.id === project.id ? { ...item, href: e.target.value } : item) })} /></label>
                <button className="add-row destructive" onClick={() => setDraft({ ...draft, projects: draft.projects.filter((item) => item.id !== project.id) })}><Trash2 size={16} /> Remove project</button>
                </div>
              </details>
            ))}
            <button className="add-row" onClick={() => setDraft({ ...draft, projects: [...draft.projects, { id: crypto.randomUUID(), title: "New project", description: "Describe the problem, your work, and the outcome.", href: "", category: "WEB DEVELOPMENT", year: String(new Date().getFullYear()), stack: "NEXT.JS · TYPESCRIPT", imageUrl: "", logoUrl: "" }] })}><Plus size={16} /> Add project</button>
          </section>}

          {activeSection === "skills" && <section id="skills">
            <div className="admin-section-title"><span>Skills</span><p>Manage the capabilities shown on the public portfolio.</p></div>
            <div className="field-grid nested">
              <label className="wide">Section heading<input maxLength={300} value={draft.skillsHeading} onChange={(e) => setDraft({ ...draft, skillsHeading: e.target.value })} /></label>
              <label className="wide">Section description<textarea maxLength={2000} value={draft.skillsDescription} onChange={(e) => setDraft({ ...draft, skillsDescription: e.target.value })} /></label>
            </div>
            {draft.skills.map((skill, index) => (
              <details className="admin-repeat-card" key={skill.id} open={index === 0}>
                <summary>
                  <span>{skill.name || "Untitled skill"}</span>
                  <ChevronDown aria-hidden="true" />
                </summary>
                <div className="field-grid">
                <label className="wide">Skill name<input maxLength={300} value={skill.name} onChange={(e) => setDraft({ ...draft, skills: draft.skills.map((item) => item.id === skill.id ? { ...item, name: e.target.value } : item) })} /></label>
                <label className="wide">Description<textarea maxLength={2000} value={skill.detail} onChange={(e) => setDraft({ ...draft, skills: draft.skills.map((item) => item.id === skill.id ? { ...item, detail: e.target.value } : item) })} /></label>
                <button className="add-row destructive" onClick={() => setDraft({ ...draft, skills: draft.skills.filter((item) => item.id !== skill.id) })}><Trash2 size={16} /> Remove skill</button>
                </div>
              </details>
            ))}
            <button className="add-row" onClick={() => setDraft({ ...draft, skills: [...draft.skills, { id: crypto.randomUUID(), name: "New skill", detail: "Describe the capability and how you apply it." }] })}><Plus size={16} /> Add skill</button>
          </section>}

          {activeSection === "education" && <section id="education">
            <div className="admin-section-title"><span>Education</span><p>Add academic programs, schools, and relevant details.</p></div>
            {draft.education.map((entry, index) => (
              <details className="admin-repeat-card" key={entry.id} open={index === 0}>
                <summary>
                  <span>{entry.program || "Untitled education"} — {entry.school || "Institution"}</span>
                  <ChevronDown aria-hidden="true" />
                </summary>
                <div className="admin-media-editor-grid education-editor-grid">
                  <AdminMediaUpload label="Institution logo" hint="Optional school or university logo displayed with this education record." value={entry.logoUrl} previewFit="cover" onChange={(logoUrl) => setDraft({ ...draft, education: draft.education.map((item) => item.id === entry.id ? { ...item, logoUrl } : item) })} />
                  <div className="field-grid admin-media-editor-fields">
                    <label>Program or degree<input maxLength={300} value={entry.program} onChange={(e) => setDraft({ ...draft, education: draft.education.map((item) => item.id === entry.id ? { ...item, program: e.target.value } : item) })} /></label>
                    <label>Period<input maxLength={120} value={entry.period} onChange={(e) => setDraft({ ...draft, education: draft.education.map((item) => item.id === entry.id ? { ...item, period: e.target.value } : item) })} /></label>
                    <label className="wide">School or institution<input maxLength={300} value={entry.school} onChange={(e) => setDraft({ ...draft, education: draft.education.map((item) => item.id === entry.id ? { ...item, school: e.target.value } : item) })} /></label>
                    <label className="wide">Details<textarea maxLength={2000} value={entry.detail} onChange={(e) => setDraft({ ...draft, education: draft.education.map((item) => item.id === entry.id ? { ...item, detail: e.target.value } : item) })} /></label>
                    <button className="add-row destructive wide" onClick={() => setDraft({ ...draft, education: draft.education.filter((item) => item.id !== entry.id) })}><Trash2 size={16} /> Remove education entry</button>
                  </div>
                </div>
              </details>
            ))}
            <button className="add-row" onClick={() => setDraft({ ...draft, education: [...draft.education, { id: crypto.randomUUID(), program: "New program", school: "Institution", period: "YEAR — YEAR", detail: "Add relevant academic details.", logoUrl: "" }] })}><Plus size={16} /> Add education</button>
          </section>}

          {activeSection === "certificates" && <section id="certificates">
            <div className="admin-section-title"><span>Certificates</span><p>Publish credentials with an optional verification link.</p></div>
            {draft.certificates.map((certificate, index) => (
              <details className="admin-repeat-card" key={certificate.id} open={index === 0}>
                <summary>
                  <span>{certificate.title || "Untitled certificate"} — {certificate.issuer || "Issuer"}</span>
                  <ChevronDown aria-hidden="true" />
                </summary>
                <div className="field-grid">
                <div className="admin-media-grid wide">
                  <AdminMediaUpload label="Certificate image" hint="A readable credential preview or certificate scan." value={certificate.imageUrl} previewFit="cover" onChange={(imageUrl) => setDraft({ ...draft, certificates: draft.certificates.map((item) => item.id === certificate.id ? { ...item, imageUrl } : item) })} />
                  <AdminMediaUpload label="Credential badge" hint="Optional compact badge or issuer mark." value={certificate.badgeUrl} onChange={(badgeUrl) => setDraft({ ...draft, certificates: draft.certificates.map((item) => item.id === certificate.id ? { ...item, badgeUrl } : item) })} />
                </div>
                <label className="wide">Certificate title<input maxLength={300} value={certificate.title} onChange={(e) => setDraft({ ...draft, certificates: draft.certificates.map((item) => item.id === certificate.id ? { ...item, title: e.target.value } : item) })} /></label>
                <label>Issuer<input maxLength={300} value={certificate.issuer} onChange={(e) => setDraft({ ...draft, certificates: draft.certificates.map((item) => item.id === certificate.id ? { ...item, issuer: e.target.value } : item) })} /></label>
                <label>Year<input maxLength={120} value={certificate.year} onChange={(e) => setDraft({ ...draft, certificates: draft.certificates.map((item) => item.id === certificate.id ? { ...item, year: e.target.value } : item) })} /></label>
                <label className="wide">Credential link <small>Optional.</small><input maxLength={300} value={certificate.href} placeholder="https://…" onChange={(e) => setDraft({ ...draft, certificates: draft.certificates.map((item) => item.id === certificate.id ? { ...item, href: e.target.value } : item) })} /></label>
                <button className="add-row destructive" onClick={() => setDraft({ ...draft, certificates: draft.certificates.filter((item) => item.id !== certificate.id) })}><Trash2 size={16} /> Remove certificate</button>
                </div>
              </details>
            ))}
            <button className="add-row" onClick={() => setDraft({ ...draft, certificates: [...draft.certificates, { id: crypto.randomUUID(), title: "New certificate", issuer: "Issuing organization", year: String(new Date().getFullYear()), href: "", imageUrl: "", badgeUrl: "" }] })}><Plus size={16} /> Add certificate</button>
          </section>}

          {activeSection === "achievements" && <section id="achievements">
            <div className="admin-section-title"><span>Achievements</span><p>Optional milestones appear only after you add factual content.</p></div>
            {draft.achievements.length === 0 && <p className="admin-empty">No achievements published. Nothing is shown on the public site.</p>}
            {draft.achievements.map((achievement, index) => (
              <details className="admin-repeat-card" key={achievement.id} open={index === 0}>
                <summary>
                  <span>{achievement.title || "Untitled achievement"} — {achievement.year || "Year"}</span>
                  <ChevronDown aria-hidden="true" />
                </summary>
                <div className="admin-media-editor-grid">
                  <AdminMediaUpload label="Achievement badge" hint="Optional award badge, seal, or recognition mark." value={achievement.badgeUrl} onChange={(badgeUrl) => setDraft({ ...draft, achievements: draft.achievements.map((item) => item.id === achievement.id ? { ...item, badgeUrl } : item) })} />
                  <div className="field-grid admin-media-editor-fields">
                    <label>Year<input maxLength={20} value={achievement.year} onChange={(e) => setDraft({ ...draft, achievements: draft.achievements.map((item) => item.id === achievement.id ? { ...item, year: e.target.value } : item) })} /></label>
                    <label>Achievement title<input maxLength={300} value={achievement.title} onChange={(e) => setDraft({ ...draft, achievements: draft.achievements.map((item) => item.id === achievement.id ? { ...item, title: e.target.value } : item) })} /></label>
                    <label className="wide">Details<textarea maxLength={2000} value={achievement.detail} onChange={(e) => setDraft({ ...draft, achievements: draft.achievements.map((item) => item.id === achievement.id ? { ...item, detail: e.target.value } : item) })} /></label>
                    <button className="add-row destructive wide" onClick={() => setDraft({ ...draft, achievements: draft.achievements.filter((item) => item.id !== achievement.id) })}><Trash2 size={16} /> Remove achievement</button>
                  </div>
                </div>
              </details>
            ))}
            <button className="add-row" onClick={() => setDraft({ ...draft, achievements: [...draft.achievements, { id: crypto.randomUUID(), title: "", detail: "", year: String(new Date().getFullYear()), badgeUrl: "" }] })}><Plus size={16} /> Add achievement</button>
          </section>}

          {activeSection === "writing" && <section id="writing">
            <div className="admin-section-title"><span>Writing</span><p>Manage article previews and their published links.</p></div>
            <div className="field-grid nested">
              <label className="wide">Section heading<input maxLength={300} value={draft.writingHeading} onChange={(e) => setDraft({ ...draft, writingHeading: e.target.value })} /></label>
              <label className="wide">Section description<textarea maxLength={2000} value={draft.writingDescription} onChange={(e) => setDraft({ ...draft, writingDescription: e.target.value })} /></label>
            </div>
            {draft.posts.length === 0 && <p className="admin-empty">No writing entries yet.</p>}
            {draft.posts.map((post, index) => (
              <details className="admin-repeat-card" key={post.id} open={index === 0}>
                <summary>
                  <span>{post.title || "Untitled article"} — {post.date || "Date"}</span>
                  <ChevronDown aria-hidden="true" />
                </summary>
                <div className="field-grid">
                <label className="wide">Post title<input maxLength={300} value={post.title} onChange={(e) => setDraft({ ...draft, posts: draft.posts.map((item) => item.id === post.id ? { ...item, title: e.target.value } : item) })} /></label>
                <label className="wide">Reading time or date<input maxLength={120} value={post.date} onChange={(e) => setDraft({ ...draft, posts: draft.posts.map((item) => item.id === post.id ? { ...item, date: e.target.value } : item) })} /></label>
                <label className="wide">Excerpt<textarea maxLength={2000} value={post.excerpt} onChange={(e) => setDraft({ ...draft, posts: draft.posts.map((item) => item.id === post.id ? { ...item, excerpt: e.target.value } : item) })} /></label>
                <label className="wide">Post link <small>Optional until the article is published.</small><input maxLength={300} value={post.href} placeholder="https://…" onChange={(e) => setDraft({ ...draft, posts: draft.posts.map((item) => item.id === post.id ? { ...item, href: e.target.value } : item) })} /></label>
                <button className="add-row destructive" onClick={() => setDraft({ ...draft, posts: draft.posts.filter((item) => item.id !== post.id) })}><Trash2 size={16} /> Remove article</button>
                </div>
              </details>
            ))}
            <button className="add-row" onClick={() => setDraft({ ...draft, posts: [...draft.posts, { id: crypto.randomUUID(), title: "New article", excerpt: "Add a concise preview of the article.", href: "", date: "5 MIN READ" }] })}><Plus size={16} /> Add article</button>
          </section>}

          {activeSection === "contact-settings" && <section id="contact-settings">
            <div className="admin-section-title"><span>Contact</span><p>These values activate the public contact and résumé actions.</p></div>
            <div className="field-grid">
              <label>Email address<input type="email" maxLength={254} value={draft.email} placeholder="you@example.com" onChange={(e) => setDraft({ ...draft, email: e.target.value })} /></label>
              <label>Résumé URL<input maxLength={300} value={draft.resumeUrl} placeholder="/resume.pdf or https://…" onChange={(e) => setDraft({ ...draft, resumeUrl: e.target.value })} /></label>
            </div>
          </section>}

          {activeSection !== "dashboard" && <div className="admin-footer-actions">
            <button className="reset" type="button" onClick={() => { setDraft(defaultContent); setSaveMessage("Defaults loaded as an unsaved draft."); }}><RotateCcw size={16} /> Load defaults</button>
            <button type="button" onClick={() => void save()} disabled={saving || !dirty}><Save size={16} /> {saving ? "Saving…" : databaseConnected ? "Publish changes" : "Save browser draft"}</button>
          </div>}
        </div>
        {saveMessage && <div className="admin-toast" role="status" aria-live="polite"><CheckCircle2 aria-hidden="true" /><span>{saveMessage}</span><button type="button" onClick={() => setSaveMessage("")} aria-label="Dismiss notification">×</button></div>}
      </div>
      </div>
    </main>
  );
}
