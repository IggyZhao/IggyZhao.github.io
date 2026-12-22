// Builds the site from src/ (run by deploy.sh, or `npm run build`):
//   dist/app.js, dist/site.css   the code and styles, minified
//   index.html                   the finished page: every word is in the HTML, so it shows
//                                before the scripts load and any search or AI reader gets it
//   llms.txt, sitemap.xml        plain text version and the page list for crawlers
// All facts come from src/data.js and the sections in src/*.jsx. Nothing is written twice.
import { build } from "esbuild";
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const at = (p) => join(root, p);
const URL_ = "https://iggyzhao.github.io/";
const hash = (s) => createHash("sha256").update(s).digest("hex").slice(0, 10);
mkdirSync(at("dist"), { recursive: true });

// ---------- 1. Code and styles ----------
const SECTIONS = ["data.js", "hero.jsx", "papers.jsx", "map.jsx", "sections.jsx", "app.jsx"];
const STYLES = ["fonts.css", "styles.css", "formal.css", "swiss.css", "palette.css", "sheets.css"];
const imports = SECTIONS.map((f) => `import "./src/${f}";`).join("\n");
const virtual = (code) => ({
  name: "globals",
  setup(b) {
    b.onResolve({ filter: /^globals$/ }, () => ({ path: "globals", namespace: "g" }));
    b.onLoad({ filter: /.*/, namespace: "g" }, () => ({ contents: code, resolveDir: root }));
  },
});
const common = { bundle: true, write: false, jsx: "transform", define: { "process.env.NODE_ENV": '"production"' }, logLevel: "warning" };

const client = await build({
  ...common, minify: true, target: "es2019", format: "iife",
  stdin: { contents: `import "globals";\n${imports}\nimport { hydrateRoot } from "react-dom/client";\nhydrateRoot(document.getElementById("root"), React.createElement(window.App));`, resolveDir: root },
  plugins: [virtual(`import * as React from "react"; window.React = React;`)],
});
const js = client.outputFiles[0].text;
writeFileSync(at("dist/app.js"), js);

const styles = await build({
  bundle: true, write: false, minify: true, logLevel: "warning", external: ["*.woff2"],
  stdin: { contents: STYLES.map((f) => `@import "./src/${f}";`).join("\n"), resolveDir: root, loader: "css" },
});
const css = styles.outputFiles[0].text;
writeFileSync(at("dist/site.css"), css);

// ---------- 2. The finished page ----------
const server = await build({
  ...common, platform: "node", format: "cjs",
  stdin: { contents: `import "globals";\n${imports}\nimport { renderToString } from "react-dom/server";\nmodule.exports = { html: renderToString(React.createElement(window.App)), CV: window.CV };`, resolveDir: root },
  plugins: [virtual(`import * as React from "react"; globalThis.window = globalThis; globalThis.React = React;`)],
});
const mod = { exports: {} };
new Function("module", "exports", "require", server.outputFiles[0].text)(mod, mod.exports, createRequire(import.meta.url));
const { html, CV } = mod.exports;

// ---------- 3. Facts for search and AI readers ----------
const now = new Date();
const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
const NAME = "Ziyi (Iggy) Zhao";
const TITLE = `${NAME} | Assistant Professor of Information Systems, Florida International University`;
const FOCUS = "how generative and agentic AI reshape human work and judgment in coding, information search, and healthcare decision-making";
const DESCRIPTION = `${NAME} is an Assistant Professor at Florida International University who studies ${FOCUS}.`;
const SCHOLAR = "https://scholar.google.com/citations?user=9xgCneIAAAAJ";
const LINKEDIN = "https://www.linkedin.com/in/iggyzhao/";
const ME = URL_ + "#person";
const COURSE_SITES = { "ISM 4421": "https://genai-business-studio.vercel.app", "ISM 6136": "https://business-analytics-applications.vercel.app" };

const people = (s) => [...s.replace(/\s*\(.*?\)\.?$/, "").matchAll(/([^,&]+),\s*((?:[A-Z]\.[-\s]?)+)/g)].map((m) => {
  const name = `${m[1].trim()}, ${m[2].trim()}`;
  return name === "Zhao, Z." ? { "@id": ME } : { "@type": "Person", name };
});
const paper = (p) => ({
  "@type": "ScholarlyArticle",
  name: p.title,
  headline: p.title,
  author: people(p.authors),
  ...(p.doi
    ? { "@id": `https://doi.org/${p.doi}`, url: `https://doi.org/${p.doi}`, sameAs: `https://doi.org/${p.doi}`, datePublished: p.year, isPartOf: { "@type": "Periodical", name: p.venue.split(",")[0] } }
    : { creativeWorkStatus: `${p.status} (${/review|revision/i.test(p.status) ? "" : "target journal: "}${p.venue})` }),
  ...(p.link && /ssrn/i.test(p.link.url) ? { url: p.link.url } : {}),
});
const all = [...CV.published, ...CV.workingPapers, ...CV.inProgress];

const jsonld = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "WebSite", "@id": URL_ + "#website", url: URL_, name: NAME, inLanguage: "en" },
    { "@type": "ProfilePage", "@id": URL_, url: URL_, name: TITLE, description: DESCRIPTION, dateModified: today, isPartOf: { "@id": URL_ + "#website" }, mainEntity: { "@id": ME } },
    {
      "@type": "Person", "@id": ME, name: "Ziyi Zhao", alternateName: ["Iggy Zhao", NAME, "Zhao, Z."],
      givenName: "Ziyi", familyName: "Zhao", url: URL_, image: URL_ + "assets/portrait-fiu-warm-hd.jpg", email: "mailto:" + CV.email,
      jobTitle: "Assistant Professor of Information Systems and Business Analytics", description: DESCRIPTION,
      worksFor: { "@type": "CollegeOrUniversity", name: "Florida International University", url: "https://www.fiu.edu/", department: { "@type": "Organization", name: "College of Business" } },
      workLocation: { "@type": "Place", address: { "@type": "PostalAddress", streetAddress: "11200 SW 8th St", addressLocality: "Miami", addressRegion: "FL", postalCode: "33199", addressCountry: "US" } },
      alumniOf: CV.education.map((e) => ({ "@type": "CollegeOrUniversity", name: e.school })),
      hasCredential: CV.education.map((e) => ({ "@type": "EducationalOccupationalCredential", name: e.degree, recognizedBy: { "@type": "CollegeOrUniversity", name: e.school } })),
      knowsAbout: ["Human-AI collaboration", "Generative AI", "Agentic AI", "AI in the future of work", "AI and coding", "AI and information search", "AI and healthcare decision-making", "Multimodal Observation of Sequential Activity (MOSAIC)", "Information systems"],
      award: CV.honors.researchHonors, sameAs: [SCHOLAR, LINKEDIN],
    },
    ...all.map(paper),
    ...CV.courses.filter((c) => COURSE_SITES[c.code]).map((c) => ({
      "@type": "Course", courseCode: c.code, name: c.name, description: c.description, url: COURSE_SITES[c.code],
      provider: { "@type": "CollegeOrUniversity", name: c.school }, instructor: { "@id": ME },
    })),
  ],
};

// ---------- 4. Write the files ----------
const esc = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
const fill = { title: esc(TITLE), description: esc(DESCRIPTION), url: URL_, cssHash: hash(css), jsHash: hash(js), jsonld: JSON.stringify(jsonld).replace(/</g, "\\u003c"), app: html };
writeFileSync(at("index.html"), readFileSync(at("build/template.html"), "utf8").replace(/\{\{(\w+)\}\}/g, (m, k) => {
  if (!(k in fill)) throw new Error("template key without a value: " + k);
  return fill[k];
}));

const li = (xs) => xs.map((x) => `- ${x}`).join("\n");
const line = (p) => `- "${p.title}". ${p.authors} ${p.doi ? `${p.venue} (${p.year}). https://doi.org/${p.doi}` : `${p.status}. ${/review|revision/i.test(p.status) ? "Journal" : "Target journal"}: ${p.venue}.`}${p.link && !/aioindex/.test(p.link.url) ? ` ${p.link.label}: ${p.link.url}` : ""}`;
writeFileSync(at("llms.txt"), `# ${NAME}

> ${DESCRIPTION}

Name: Ziyi Zhao, also known as Iggy Zhao. In author lists: Zhao, Z.
Position: Assistant Professor of Information Systems and Business Analytics, College of Business, Florida International University, Miami, Florida, United States.
Email: ${CV.email}
Website: ${URL_}
Google Scholar: ${SCHOLAR}
LinkedIn: ${LINKEDIN}
Last updated: ${today}

## Research

In Zhao's words: "I open the black box of human-AI collaboration. Through Multimodal Observation of Sequential Activity, I trace how generative and agentic AI reshape human work and judgment across coding, information search, and healthcare decision-making."

- Generative and Agentic AI: Copilots and autonomous agents, as research objects and as tools that change how humans work.
- AI in the Future of Work: Mixed-methods studies in coding, searching, and healthcare where AI shapes or transforms decision making.
- AI Index and Methods: New indicators and methods for measuring what AI systems actually do.

## Published

${CV.published.map(line).join("\n")}

## Working papers

${CV.workingPapers.map(line).join("\n")}

## Work in progress

${CV.inProgress.map(line).join("\n")}

## Teaching

${CV.courses.map((c) => `- ${c.code} ${c.name}, ${c.school}, ${c.level}. ${c.role}. ${c.term}.${COURSE_SITES[c.code] ? " Course website: " + COURSE_SITES[c.code] : ""}`).join("\n")}

## Education

${li(CV.education.map((e) => `${e.degree}, ${e.school}, ${e.loc} (${e.years.replace("–", " to ")})`))}

## Research honors

${li(CV.honors.researchHonors)}

## Research grants

${li(CV.honors.researchGrants.map((g) => g.replace(" — ", ", ")))}

## Committee and editorial roles

${li(CV.service.committee)}

## Journal reviewer

${CV.service.journalReviewer.map((r) => r.name).join("; ")}

## Invited talks

${li(CV.invitedTalks.map((t) => `${t.venue}, ${t.city} (${t.date})`))}

## Conference and workshop talks

An asterisk marks the presenter.

${li(CV.presentations.map((t) => `${t.displayDate}: "${t.title}". ${t.authors}. ${t.venue}, ${t.city}`))}
`);

writeFileSync(at("sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${URL_}</loc><lastmod>${today}</lastmod></url>
</urlset>
`);
writeFileSync(at("robots.txt"), `# Search engines and AI assistants are welcome to read this site.
User-agent: *
Allow: /

Sitemap: ${URL_}sitemap.xml
`);

console.log(`Built index.html (${Math.round(html.length / 1024)} KB of content), app.js ${Math.round(js.length / 1024)} KB, site.css ${Math.round(css.length / 1024)} KB`);
