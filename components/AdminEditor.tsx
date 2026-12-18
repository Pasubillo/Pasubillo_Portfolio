"use client";

import Link from "next/link";
import { ArrowDown, ArrowLeft, ArrowUp, Database, HardDrive, Plus, RotateCcw, Save, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { AdminLogoutButton } from "@/components/AdminLogoutButton";
import { usePortfolio } from "@/components/PortfolioProvider";
import { defaultContent, PortfolioContent } from "@/lib/content";
import { validatePortfolioContent } from "@/lib/contentValidation";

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
  const [saveMessage, setSaveMessage] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setDraft(content), 0);
    return () => window.clearTimeout(timer);
  }, [content]);

  if (!hydrated) return <main className="admin-loading" aria-live="polite">Loading portfolio editor…</main>;

  const save = async () => {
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
    setSaving(false);
  };

  return (
    <main className="admin-page">
      <header className="admin-header">
        <div>
          <p>PORTFOLIO ADMIN</p>
          <h1>Content settings</h1>
        </div>
        <div className="admin-header-actions">
          <span className="admin-identity">{adminEmail} · 2FA verified</span>
          <Link href="/"><ArrowLeft size={16} /> View portfolio</Link>
          <button onClick={() => void save()} disabled={saving}><Save size={16} /> {saving ? "Saving…" : "Save changes"}</button>
          <AdminLogoutButton />
        </div>
      </header>

      <div className={`storage-banner ${databaseConnected ? "is-connected" : "is-local"}`} role="status">
        {databaseConnected ? <Database aria-hidden="true" /> : <HardDrive aria-hidden="true" />}
        <div>
          <strong>{databaseConnected ? "PostgreSQL connected" : "Browser preview mode"}</strong>
          <p>{databaseConnected ? "Published changes are shared across devices." : "Drafts stay in this admin browser. Connect PostgreSQL before publishing them to the public site."}</p>
        </div>
      </div>

      <div className="admin-layout">
        <aside aria-label="Content sections">
          <a href="#profile">Profile</a><a href="#navigation">Navigation</a><a href="#projects">Projects</a>
          <a href="#skills">Skills</a><a href="#education">Education</a><a href="#certificates">Certificates</a>
          <a href="#achievements">Achievements</a><a href="#writing">Writing</a><a href="#contact-settings">Contact</a>
        </aside>

        <div className="admin-sections">
          <section id="profile">
            <div className="admin-section-title"><span>Profile</span><p>Core public identity and introduction.</p></div>
            <div className="field-grid">
              <label>Name<input maxLength={120} value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} /></label>
              <label>Professional title<input maxLength={120} value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} /></label>
              <label className="wide">About heading<input maxLength={300} value={draft.aboutHeading} onChange={(e) => setDraft({ ...draft, aboutHeading: e.target.value })} /></label>
              <label className="wide">Biography<textarea maxLength={2000} value={draft.aboutCopy} onChange={(e) => setDraft({ ...draft, aboutCopy: e.target.value })} /></label>
              <label className="wide">Availability label<input maxLength={120} value={draft.availability} onChange={(e) => setDraft({ ...draft, availability: e.target.value })} /></label>
              <label className="wide">Location label<input maxLength={120} value={draft.location} onChange={(e) => setDraft({ ...draft, location: e.target.value })} /></label>
            </div>
          </section>

          <section id="navigation">
            <div className="admin-section-title"><span>Navigation</span><p>Add, rename, reorder, or remove public menu items.</p></div>
            <div className="repeat-list">
              {draft.menu.map((item, index) => (
                <div className="repeat-row" key={item.id}>
                  <span>{index + 1}</span>
                  <input maxLength={120} aria-label={`Menu ${index + 1} label`} value={item.label} onChange={(e) => setDraft({ ...draft, menu: draft.menu.map((menuItem) => menuItem.id === item.id ? { ...menuItem, label: e.target.value } : menuItem) })} />
                  <input maxLength={300} aria-label={`Menu ${index + 1} link`} value={item.href} onChange={(e) => setDraft({ ...draft, menu: draft.menu.map((menuItem) => menuItem.id === item.id ? { ...menuItem, href: e.target.value } : menuItem) })} />
                  <div className="row-actions">
                    <button aria-label={`Move ${item.label} up`} disabled={index === 0} onClick={() => setDraft({ ...draft, menu: moveItem(draft.menu, index, -1) })}><ArrowUp size={16} /></button>
                    <button aria-label={`Move ${item.label} down`} disabled={index === draft.menu.length - 1} onClick={() => setDraft({ ...draft, menu: moveItem(draft.menu, index, 1) })}><ArrowDown size={16} /></button>
                    <button aria-label={`Remove ${item.label}`} onClick={() => setDraft({ ...draft, menu: draft.menu.filter((menuItem) => menuItem.id !== item.id) })}><Trash2 size={16} /></button>
                  </div>
                </div>
              ))}
              <button className="add-row" onClick={() => setDraft({ ...draft, menu: [...draft.menu, { id: crypto.randomUUID(), label: "NEW ITEM", href: "#contact" }] })}><Plus size={16} /> Add menu item</button>
            </div>
          </section>

          <section id="projects">
            <div className="admin-section-title"><span>Projects</span><p>Add real links when a case study or live project is ready.</p></div>
            {draft.projects.length === 0 && <p className="admin-empty">No projects yet. Add a project to create the first case-study card.</p>}
            {draft.projects.map((project) => (
              <div className="field-grid nested" key={project.id}>
                <label className="wide">Project title<input maxLength={300} value={project.title} onChange={(e) => setDraft({ ...draft, projects: draft.projects.map((item) => item.id === project.id ? { ...item, title: e.target.value } : item) })} /></label>
                <label>Category<input maxLength={120} value={project.category} onChange={(e) => setDraft({ ...draft, projects: draft.projects.map((item) => item.id === project.id ? { ...item, category: e.target.value } : item) })} /></label>
                <label>Year<input maxLength={20} value={project.year} onChange={(e) => setDraft({ ...draft, projects: draft.projects.map((item) => item.id === project.id ? { ...item, year: e.target.value } : item) })} /></label>
                <label className="wide">Description<textarea maxLength={2000} value={project.description} onChange={(e) => setDraft({ ...draft, projects: draft.projects.map((item) => item.id === project.id ? { ...item, description: e.target.value } : item) })} /></label>
                <label className="wide">Technology stack<input maxLength={300} value={project.stack} onChange={(e) => setDraft({ ...draft, projects: draft.projects.map((item) => item.id === project.id ? { ...item, stack: e.target.value } : item) })} /></label>
                <label className="wide">Project link <small>Optional. Leave blank to show an honest template state.</small><input maxLength={300} value={project.href} placeholder="https://…" onChange={(e) => setDraft({ ...draft, projects: draft.projects.map((item) => item.id === project.id ? { ...item, href: e.target.value } : item) })} /></label>
                <button className="add-row destructive" onClick={() => setDraft({ ...draft, projects: draft.projects.filter((item) => item.id !== project.id) })}><Trash2 size={16} /> Remove project</button>
              </div>
            ))}
            <button className="add-row" onClick={() => setDraft({ ...draft, projects: [...draft.projects, { id: crypto.randomUUID(), title: "New project", description: "Describe the problem, your work, and the outcome.", href: "", category: "WEB DEVELOPMENT", year: String(new Date().getFullYear()), stack: "NEXT.JS · TYPESCRIPT" }] })}><Plus size={16} /> Add project</button>
          </section>

          <section id="skills">
            <div className="admin-section-title"><span>Skills</span><p>Manage the capabilities shown on the public portfolio.</p></div>
            {draft.skills.map((skill) => (
              <div className="field-grid nested" key={skill.id}>
                <label className="wide">Skill name<input maxLength={300} value={skill.name} onChange={(e) => setDraft({ ...draft, skills: draft.skills.map((item) => item.id === skill.id ? { ...item, name: e.target.value } : item) })} /></label>
                <label className="wide">Description<textarea maxLength={2000} value={skill.detail} onChange={(e) => setDraft({ ...draft, skills: draft.skills.map((item) => item.id === skill.id ? { ...item, detail: e.target.value } : item) })} /></label>
                <button className="add-row destructive" onClick={() => setDraft({ ...draft, skills: draft.skills.filter((item) => item.id !== skill.id) })}><Trash2 size={16} /> Remove skill</button>
              </div>
            ))}
            <button className="add-row" onClick={() => setDraft({ ...draft, skills: [...draft.skills, { id: crypto.randomUUID(), name: "New skill", detail: "Describe the capability and how you apply it." }] })}><Plus size={16} /> Add skill</button>
          </section>

          <section id="education">
            <div className="admin-section-title"><span>Education</span><p>Add academic programs, schools, and relevant details.</p></div>
            {draft.education.map((entry) => (
              <div className="field-grid nested" key={entry.id}>
                <label>Program or degree<input maxLength={300} value={entry.program} onChange={(e) => setDraft({ ...draft, education: draft.education.map((item) => item.id === entry.id ? { ...item, program: e.target.value } : item) })} /></label>
                <label>Period<input maxLength={120} value={entry.period} onChange={(e) => setDraft({ ...draft, education: draft.education.map((item) => item.id === entry.id ? { ...item, period: e.target.value } : item) })} /></label>
                <label className="wide">School or institution<input maxLength={300} value={entry.school} onChange={(e) => setDraft({ ...draft, education: draft.education.map((item) => item.id === entry.id ? { ...item, school: e.target.value } : item) })} /></label>
                <label className="wide">Details<textarea maxLength={2000} value={entry.detail} onChange={(e) => setDraft({ ...draft, education: draft.education.map((item) => item.id === entry.id ? { ...item, detail: e.target.value } : item) })} /></label>
                <button className="add-row destructive" onClick={() => setDraft({ ...draft, education: draft.education.filter((item) => item.id !== entry.id) })}><Trash2 size={16} /> Remove education entry</button>
              </div>
            ))}
            <button className="add-row" onClick={() => setDraft({ ...draft, education: [...draft.education, { id: crypto.randomUUID(), program: "New program", school: "Institution", period: "YEAR — YEAR", detail: "Add relevant academic details." }] })}><Plus size={16} /> Add education</button>
          </section>

          <section id="certificates">
            <div className="admin-section-title"><span>Certificates</span><p>Publish credentials with an optional verification link.</p></div>
            {draft.certificates.map((certificate) => (
              <div className="field-grid nested" key={certificate.id}>
                <label className="wide">Certificate title<input maxLength={300} value={certificate.title} onChange={(e) => setDraft({ ...draft, certificates: draft.certificates.map((item) => item.id === certificate.id ? { ...item, title: e.target.value } : item) })} /></label>
                <label>Issuer<input maxLength={300} value={certificate.issuer} onChange={(e) => setDraft({ ...draft, certificates: draft.certificates.map((item) => item.id === certificate.id ? { ...item, issuer: e.target.value } : item) })} /></label>
                <label>Year<input maxLength={120} value={certificate.year} onChange={(e) => setDraft({ ...draft, certificates: draft.certificates.map((item) => item.id === certificate.id ? { ...item, year: e.target.value } : item) })} /></label>
                <label className="wide">Credential link <small>Optional.</small><input maxLength={300} value={certificate.href} placeholder="https://…" onChange={(e) => setDraft({ ...draft, certificates: draft.certificates.map((item) => item.id === certificate.id ? { ...item, href: e.target.value } : item) })} /></label>
                <button className="add-row destructive" onClick={() => setDraft({ ...draft, certificates: draft.certificates.filter((item) => item.id !== certificate.id) })}><Trash2 size={16} /> Remove certificate</button>
              </div>
            ))}
            <button className="add-row" onClick={() => setDraft({ ...draft, certificates: [...draft.certificates, { id: crypto.randomUUID(), title: "New certificate", issuer: "Issuing organization", year: String(new Date().getFullYear()), href: "" }] })}><Plus size={16} /> Add certificate</button>
          </section>

          <section id="achievements">
            <div className="admin-section-title"><span>Achievements</span><p>Optional milestones appear only after you add factual content.</p></div>
            {draft.achievements.length === 0 && <p className="admin-empty">No achievements published. Nothing is shown on the public site.</p>}
            {draft.achievements.map((achievement) => (
              <div className="field-grid nested" key={achievement.id}>
                <label>Year<input maxLength={20} value={achievement.year} onChange={(e) => setDraft({ ...draft, achievements: draft.achievements.map((item) => item.id === achievement.id ? { ...item, year: e.target.value } : item) })} /></label>
                <label>Achievement title<input maxLength={300} value={achievement.title} onChange={(e) => setDraft({ ...draft, achievements: draft.achievements.map((item) => item.id === achievement.id ? { ...item, title: e.target.value } : item) })} /></label>
                <label className="wide">Details<textarea maxLength={2000} value={achievement.detail} onChange={(e) => setDraft({ ...draft, achievements: draft.achievements.map((item) => item.id === achievement.id ? { ...item, detail: e.target.value } : item) })} /></label>
                <button className="add-row destructive" onClick={() => setDraft({ ...draft, achievements: draft.achievements.filter((item) => item.id !== achievement.id) })}><Trash2 size={16} /> Remove achievement</button>
              </div>
            ))}
            <button className="add-row" onClick={() => setDraft({ ...draft, achievements: [...draft.achievements, { id: crypto.randomUUID(), title: "", detail: "", year: String(new Date().getFullYear()) }] })}><Plus size={16} /> Add achievement</button>
          </section>

          <section id="writing">
            <div className="admin-section-title"><span>Writing</span><p>Manage article previews and their published links.</p></div>
            {draft.posts.length === 0 && <p className="admin-empty">No writing entries yet.</p>}
            {draft.posts.map((post) => (
              <div className="field-grid nested" key={post.id}>
                <label className="wide">Post title<input maxLength={300} value={post.title} onChange={(e) => setDraft({ ...draft, posts: draft.posts.map((item) => item.id === post.id ? { ...item, title: e.target.value } : item) })} /></label>
                <label className="wide">Reading time or date<input maxLength={120} value={post.date} onChange={(e) => setDraft({ ...draft, posts: draft.posts.map((item) => item.id === post.id ? { ...item, date: e.target.value } : item) })} /></label>
                <label className="wide">Excerpt<textarea maxLength={2000} value={post.excerpt} onChange={(e) => setDraft({ ...draft, posts: draft.posts.map((item) => item.id === post.id ? { ...item, excerpt: e.target.value } : item) })} /></label>
                <label className="wide">Post link <small>Optional until the article is published.</small><input maxLength={300} value={post.href} placeholder="https://…" onChange={(e) => setDraft({ ...draft, posts: draft.posts.map((item) => item.id === post.id ? { ...item, href: e.target.value } : item) })} /></label>
                <button className="add-row destructive" onClick={() => setDraft({ ...draft, posts: draft.posts.filter((item) => item.id !== post.id) })}><Trash2 size={16} /> Remove article</button>
              </div>
            ))}
            <button className="add-row" onClick={() => setDraft({ ...draft, posts: [...draft.posts, { id: crypto.randomUUID(), title: "New article", excerpt: "Add a concise preview of the article.", href: "", date: "5 MIN READ" }] })}><Plus size={16} /> Add article</button>
          </section>

          <section id="contact-settings">
            <div className="admin-section-title"><span>Contact</span><p>These values activate the public contact and résumé actions.</p></div>
            <div className="field-grid">
              <label>Email address<input type="email" maxLength={254} value={draft.email} placeholder="you@example.com" onChange={(e) => setDraft({ ...draft, email: e.target.value })} /></label>
              <label>Résumé URL<input maxLength={300} value={draft.resumeUrl} placeholder="/resume.pdf or https://…" onChange={(e) => setDraft({ ...draft, resumeUrl: e.target.value })} /></label>
            </div>
          </section>

          <div className="admin-footer-actions">
            <button className="reset" onClick={() => { setDraft(defaultContent); setSaveMessage("Defaults loaded as an unsaved draft."); }}><RotateCcw size={16} /> Load defaults</button>
            <button onClick={() => void save()} disabled={saving}><Save size={16} /> {saving ? "Saving…" : databaseConnected ? "Publish changes" : "Save browser draft"}</button>
            {saveMessage && <span role="status" aria-live="polite">{saveMessage}</span>}
          </div>
        </div>
      </div>
    </main>
  );
}
