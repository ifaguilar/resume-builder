import { describe, expect, it } from "vitest";

import { CV_WORDS } from "#/features/languages/constants";
import { CV_SECTION_IDS } from "#/features/resume/constants";
import type { Resume } from "#/features/resume/resume-schema";
import { DEFAULT_SETTINGS } from "#/features/resume/settings-schema";
import type { Settings } from "#/features/resume/settings-schema";
import { resumeContent } from "#/features/templates/resume-content";
import type { ResumeSection } from "#/features/templates/resume-content";

const SECTION_TITLES = CV_WORDS.en.sectionTitles;

function section(resume: Resume, id: ResumeSection["id"]) {
  return resumeContent(resume, DEFAULT_SETTINGS).sections.find(
    (item) => item.id === id,
  );
}

const FULL_RESUME: Resume = {
  basics: { name: "Ana", summary: "Builds things." },
  work: [{ position: "Engineer" }],
  projects: [{ name: "Tool" }],
  education: [{ institution: "University" }],
  skills: [{ name: "Languages", keywords: ["Go"] }],
  certificates: [{ name: "CKA" }],
};

describe("resumeContent", () => {
  it("gives an empty resume an empty header and no sections", () => {
    expect(resumeContent({}, DEFAULT_SETTINGS)).toEqual({
      language: "en",
      header: { name: "", label: "", contacts: [] },
      sections: [],
    });
  });

  it("orders sections and titles them", () => {
    const { sections } = resumeContent(FULL_RESUME, DEFAULT_SETTINGS);
    expect(sections.map(({ id, title }) => [id, title])).toEqual(
      CV_SECTION_IDS.map((id) => [id, SECTION_TITLES[id]]),
    );
  });

  it("lists contacts in order with their links", () => {
    const { header } = resumeContent(
      {
        basics: {
          name: " Ana Pérez ",
          label: "Engineer",
          location: { city: "Austin", countryCode: "US" },
          phone: "+1 (555) 010-2000",
          email: "ana@example.com",
          url: "https://ana.example/",
          profiles: [
            { network: "GitHub", url: "https://github.com/ana" },
            { network: "LinkedIn", url: "" },
          ],
        },
      },
      DEFAULT_SETTINGS,
    );
    expect(header).toEqual({
      name: "Ana Pérez",
      label: "Engineer",
      contacts: [
        { text: "Austin, United States" },
        { text: "+1 (555) 010-2000", href: "tel:+15550102000" },
        { text: "ana@example.com", href: "mailto:ana@example.com" },
        { text: "ana.example", href: "https://ana.example/" },
        { text: "github.com/ana", href: "https://github.com/ana" },
      ],
    });
  });

  it.each([
    "javascript:alert(1)",
    "JavaScript:alert(1)",
    "file:///C:/Windows/system.ini",
    "smb://attacker.example/share",
    "\\\\attacker.example\\share",
    "data:text/html,<script>alert(1)</script>",
    "vbscript:msgbox(1)",
  ])("keeps %j as text without a link", (url) => {
    const { header } = resumeContent(
      { basics: { url, profiles: [{ url }] } },
      DEFAULT_SETTINGS,
    );
    expect(header.contacts.map((contact) => contact.href)).toEqual([
      undefined,
      undefined,
    ]);
    expect(header.contacts[0]?.text).not.toBe("");
    expect(
      section({ projects: [{ name: "Tool", url }] }, "projects"),
    ).toMatchObject({ entries: [{ aside: { href: undefined } }] });
    expect(
      section({ certificates: [{ name: "CKA", url }] }, "certificates"),
    ).toMatchObject({ lines: [{ name: { text: "CKA", href: undefined } }] });
  });

  it.each([
    ["https://ana.example", "https://ana.example"],
    ["http://old.example", "http://old.example"],
    ["linkedin.com/in/ana", "https://linkedin.com/in/ana"],
  ])("links %j to %j", (url, href) => {
    const { header } = resumeContent({ basics: { url } }, DEFAULT_SETTINGS);
    expect(header.contacts[0]?.href).toBe(href);
  });

  it.each([
    "ana@example.com?bcc=all@example.com",
    "ana@example.com&body=hi",
    "ana@example.com#x",
    "ana @example.com",
  ])("keeps the email %j as text without a link", (email) => {
    const { header } = resumeContent({ basics: { email } }, DEFAULT_SETTINGS);
    expect(header.contacts).toEqual([{ text: email, href: undefined }]);
  });

  it("drops entries whose fields are all empty", () => {
    expect(
      section(
        { work: [{}, { position: " " }, { startDate: "2023-09" }] },
        "experience",
      ),
    ).toEqual({
      id: "experience",
      title: SECTION_TITLES.experience,
      entries: [
        {
          title: "",
          date: "Sep 2023 - Present",
          subtitle: [],
          highlights: [],
        },
      ],
    });
    expect(section({ work: [{}], projects: [{}] }, "projects")).toBeUndefined();
  });

  it("shows a work place as plain text and a project URL as a link", () => {
    expect(
      section({ work: [{ name: "Acme", location: "Remote" }] }, "experience"),
    ).toMatchObject({ entries: [{ aside: { text: "Remote" } }] });
    expect(
      section(
        { projects: [{ name: "Tool", url: "https://tool.example/" }] },
        "projects",
      ),
    ).toMatchObject({
      entries: [
        { aside: { text: "tool.example", href: "https://tool.example/" } },
      ],
    });
  });

  it("draws a certificate as one line, its name linking to the URL", () => {
    expect(
      section(
        {
          certificates: [
            {
              name: " Certified Kubernetes Administrator ",
              issuer: "The Linux Foundation",
              date: "2023-11-04",
              url: "https://verify.example/cka",
              credentialId: "LF-123",
              expiryDate: "2026-11",
            },
            { name: "Scrum Master", date: "2022" },
            { url: "https://verify.example/empty", credentialId: "X" },
          ],
        },
        "certificates",
      ),
    ).toEqual({
      id: "certificates",
      title: SECTION_TITLES.certificates,
      lines: [
        {
          name: {
            text: "Certified Kubernetes Administrator",
            href: "https://verify.example/cka",
          },
          issuer: "The Linux Foundation",
          date: "Nov 2023",
        },
        { name: { text: "Scrum Master" }, issuer: "", date: "2022" },
      ],
    });
  });

  it("leaves out a certificates section with nothing to draw", () => {
    expect(
      section({ certificates: [{}, { name: "  " }] }, "certificates"),
    ).toBe(undefined);
  });

  it.each([
    [{ type: "contract" }, "Contract"],
    [{ type: "part-time", location: "Remote" }, "Part-time · Remote"],
    [{ type: " Part-time contract " }, "Part-time contract"],
  ])("shows the work aside for %j as %j", (entry, text) => {
    expect(
      section({ work: [{ name: "Acme", ...entry }] }, "experience"),
    ).toMatchObject({ entries: [{ aside: { text } }] });
  });

  it("titles a career break and shows its reason in place of an employer", () => {
    expect(
      section(
        {
          work: [
            {
              type: "career-break",
              name: "Acme",
              position: "Engineer",
              location: "Remote",
              startDate: "2023-01",
              endDate: "2023-09",
              summary: "Caring for **family**",
              highlights: ["Took a course"],
            },
          ],
        },
        "experience",
      ),
    ).toEqual({
      id: "experience",
      title: SECTION_TITLES.experience,
      entries: [
        {
          title: "Career break",
          date: "Jan 2023 - Sep 2023",
          subtitle: [{ text: "Caring for " }, { text: "family", bold: true }],
          highlights: [[{ text: "Took a course" }]],
        },
      ],
    });
  });

  it.each([
    ["en", "Career break"],
    ["es", "Pausa profesional"],
    ["fr", "Pause de carrière"],
    ["de", "Berufliche Auszeit"],
  ])("titles an empty career break in %s as %j", (language, title) => {
    expect(
      section(
        { work: [{ type: "career-break" }], meta: { language } },
        "experience",
      ),
    ).toMatchObject({ entries: [{ title, date: "", subtitle: [] }] });
  });

  it.each([
    [{ studyType: "Bachelor", area: "Physics" }, "Bachelor in Physics"],
    [{ studyType: "Bachelor" }, "Bachelor"],
    [{ area: "Physics" }, "Physics"],
  ])("titles education %j as %j", (entry, title) => {
    expect(section({ education: [entry] }, "education")).toMatchObject({
      entries: [{ title }],
    });
  });

  it.each([
    [
      { fluency: "Professional", scale: { framework: "CEFR", level: "C1" } },
      "Dutch (Professional, C1)",
    ],
    [{ scale: { level: "B2" } }, "Dutch (B2)"],
    [{ scale: { framework: "JLPT", level: "N2" } }, "Dutch (JLPT N2)"],
    [{ fluency: "Basic", scale: { framework: "CEFR" } }, "Dutch (Basic)"],
  ])("writes a language with %j as %j", (entry, value) => {
    expect(
      section({ languages: [{ language: "Dutch", ...entry }] }, "skills"),
    ).toMatchObject({ items: [{ value }] });
  });

  it("adds languages as the last skills item", () => {
    expect(
      section(
        {
          skills: [{ name: "Tools", keywords: ["Git", "Docker"] }, {}],
          languages: [
            { language: "English", fluency: "Native" },
            { language: "Spanish" },
            { fluency: "Basic" },
          ],
        },
        "skills",
      ),
    ).toEqual({
      id: "skills",
      title: SECTION_TITLES.skills,
      items: [
        { label: "Tools", value: "Git, Docker" },
        { label: "Languages", value: "English (Native), Spanish" },
      ],
    });
  });

  it("draws Markdown in the summary, descriptions and bullets only", () => {
    const resume: Resume = {
      basics: { summary: "**Led** teams\n- Cut *costs*\n3. Hired" },
      work: [{ name: "**Acme**", highlights: ["Cut costs **31%**", " "] }],
      projects: [
        {
          description: "A [tool](https://tool.example)\n- Fast\n- Small",
          highlights: ["*x*"],
        },
      ],
      education: [{ institution: "**Uni**" }],
    };
    expect(section(resume, "summary")).toMatchObject({
      blocks: [
        {
          kind: "paragraph",
          text: [{ text: "Led", bold: true }, { text: " teams" }],
        },
        {
          kind: "bullets",
          items: [[{ text: "Cut " }, { text: "costs", italic: true }]],
        },
        { kind: "numbers", start: 3, items: [[{ text: "Hired" }]] },
      ],
    });
    expect(section(resume, "experience")).toMatchObject({
      entries: [
        {
          subtitle: [{ text: "**Acme**" }],
          highlights: [[{ text: "Cut costs " }, { text: "31%", bold: true }]],
        },
      ],
    });
    expect(section(resume, "projects")).toMatchObject({
      entries: [
        {
          subtitle: [
            { text: "A " },
            { text: "tool", href: "https://tool.example" },
          ],
          details: [
            {
              kind: "bullets",
              items: [[{ text: "Fast" }], [{ text: "Small" }]],
            },
          ],
          highlights: [[{ text: "x" }]],
        },
      ],
    });
    expect(section(resume, "education")).toMatchObject({
      entries: [{ subtitle: [{ text: "**Uni**" }] }],
    });
  });

  it("keeps the skills section when it only has languages", () => {
    expect(section({ languages: [{ language: "German" }] }, "skills")).toEqual({
      id: "skills",
      title: SECTION_TITLES.skills,
      items: [{ label: "Languages", value: "German" }],
    });
  });
});

function sectionsWith(sections: Settings["sections"]): Settings {
  return { ...DEFAULT_SETTINGS, sections };
}

describe("resumeContent with section settings", () => {
  it("follows the saved order", () => {
    const settings = sectionsWith([
      { id: "summary", visible: true },
      { id: "education", visible: true },
      { id: "skills", visible: true },
      { id: "projects", visible: true },
      { id: "experience", visible: true },
    ]);
    expect(
      resumeContent(FULL_RESUME, settings).sections.map(({ id }) => id),
    ).toEqual(["summary", "education", "skills", "projects", "experience"]);
  });

  it("leaves hidden sections out, the summary included", () => {
    const settings = sectionsWith(
      CV_SECTION_IDS.map((id) => ({
        id,
        visible: id !== "summary" && id !== "projects",
      })),
    );
    expect(
      resumeContent(FULL_RESUME, settings).sections.map(({ id }) => id),
    ).toEqual(["skills", "experience", "education", "certificates"]);
  });

  it("uses a custom title, in any CV language", () => {
    const settings = sectionsWith(
      CV_SECTION_IDS.map((id) =>
        id === "experience"
          ? { id, visible: true, title: "Work History" }
          : { id, visible: true },
      ),
    );
    for (const language of ["en", "es"]) {
      const { sections } = resumeContent(
        { ...FULL_RESUME, meta: { language } },
        settings,
      );
      expect(sections.find(({ id }) => id === "experience")?.title).toBe(
        "Work History",
      );
    }
  });
});

describe("resumeContent in Spanish", () => {
  const SPANISH: Resume = {
    basics: { location: { city: "Logroño", countryCode: "ES" } },
    work: [{ position: "Desarrolladora", startDate: "2023-09" }],
    education: [{ studyType: "Grado", area: "Ingeniería Informática" }],
    skills: [{ name: "Web", keywords: ["React"] }],
    languages: [{ language: "Inglés", fluency: "C1" }],
    meta: { language: "es-MX" },
  };
  const content = resumeContent(SPANISH, DEFAULT_SETTINGS);

  it("says it is Spanish", () => {
    expect(content.language).toBe("es");
  });

  it("titles sections in Spanish", () => {
    expect(content.sections.map(({ title }) => title)).toEqual([
      "Habilidades",
      "Experiencia laboral",
      "Formación académica",
    ]);
  });

  it("writes dates, places, degrees and labels in Spanish", () => {
    expect(content.header.contacts).toEqual([{ text: "Logroño, España" }]);
    expect(content.sections).toMatchObject([
      { items: [{ label: "Web" }, { label: "Idiomas", value: "Inglés (C1)" }] },
      { entries: [{ date: "sept 2023 - actualidad" }] },
      { entries: [{ title: "Grado en Ingeniería Informática" }] },
    ]);
  });
});
