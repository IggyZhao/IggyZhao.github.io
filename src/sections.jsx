// Remaining sections: About, Education, Teaching, Honors, Service, Talks, Contact
const { useState } = React;

function About() {
  return (
    <section className="block" id="about">
      <div className="section-head reveal">
        <div className="section-num">(01) — Research</div>
        <h2 className="section-title">Research</h2>
      </div>

      {/* Primary statement — lead with the big idea */}
      <div className="about-lead reveal">
        <div className="lead-label">Focus</div>
        <p className="lead-statement">
          I open the black box of human-AI collaboration. Through <em>Multimodal Observation of Sequential Activity</em>, I trace how <em>generative</em> and <em>agentic AI</em> reshape human work and judgment across <strong>coding</strong>, <strong>information search</strong>, and <strong>healthcare decision-making</strong>.
        </p>
      </div>

      {/* Three pillars */}
      <div className="pillars reveal">
        <div className="pillar">
          <div className="pillar-num">01</div>
          <div className="pillar-head">Generative &amp; Agentic AI</div>
          <div className="pillar-body">Copilots and autonomous agents, as research objects and as tools that change how humans work.</div>
        </div>
        <div className="pillar">
          <div className="pillar-num">02</div>
          <div className="pillar-head">AI in the Future of Work</div>
          <div className="pillar-body">Mixed method studies in <em>coding</em>, <em>searching</em>, and <em>healthcare</em> where AI shapes or transforms decision making.</div>
        </div>
        <div className="pillar">
          <div className="pillar-num">03</div>
          <div className="pillar-head">AI Index &amp; Methods</div>
          <div className="pillar-body">New indicators and methods for measuring what AI systems actually do.</div>
        </div>
      </div>
    </section>
  );
}

function MethodsMarquee() {
  const items = window.CV.research.methods.flatMap(m => m.items);
  return (
    <div className="methods-static reveal">
      <div className="ms-label">Methods</div>
      <ul className="ms-list">{items.map((w, i) => <li key={i}>{w}</li>)}</ul>
    </div>
  );
}

function Education() {
  return (
    <section className="block" id="education">
      <div className="section-head reveal">
        <div className="section-num">(07) — Education</div>
        <h2 className="section-title">Education</h2>
      </div>
      <div className="edu-rows">
        {window.CV.education.map((e, i) => (
          <div key={i} className="edu-row reveal">
            <div className="edu-when">{e.years}</div>
            <div>
              <div className="edu-degree">{e.degree}</div>
              <div className="edu-school">{e.school}, {e.loc}</div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function Teaching() {
  const [open, setOpen] = useState(new Set());
  const toggle = (i) => {
    const n = new Set(open);
    n.has(i) ? n.delete(i) : n.add(i);
    setOpen(n);
  };
  return (
    <section className="block" id="teaching">
      <div className="section-head reveal">
        <div className="section-num">(04) — Teaching</div>
        <h2 className="section-title">Teaching</h2>
      </div>

      <div className="teach-intro reveal">
        <p className="teach-philosophy">
          I use a <strong>Minimal Variable Product</strong> (MVP) strategy in class to boost curiosity,
          confidence, and the ability to ask meaningful questions, so students can become the
          <strong> Most Valuable Player</strong> (MVP) at work.
        </p>
      </div>

      <div className="course-list reveal">
        {window.CV.courses.map((c, i) => (
          <div key={i} className={`course ${open.has(i) ? "open" : ""}`} onClick={() => toggle(i)}>
            <div className="course-code">
              {c.code}
              {c.rating && <><br/><span className="rating">★ {c.rating.split("(")[0].trim()}</span></>}
            </div>
            <div>
              <div className="course-name">{c.name}</div>
              <div className="course-role">{c.role}</div>
              <div className="course-desc">{c.description}</div>
            </div>
            <div className="course-meta">
              <span className="school">{c.school}</span>
              {c.level}{c.rating && c.rating.includes("(") ? <> · <span className="n-count">{c.rating.match(/\(([^)]+)\)/)[1]}</span></> : null}<br/>{c.term}
            </div>
            <div className="course-expand">+</div>
          </div>
        ))}
      </div>

      <div className="teach-sites reveal">
        <div className="teach-sites-label">Course websites</div>
        <div className="teach-sites-grid">
          <a className="teach-site" href="https://genai-business-studio.vercel.app" target="_blank" rel="noopener">
            <img src="assets/mvp-studio-preview.jpg" alt="Road map of the twenty MVPs, in three phases: The Builder, The Operator, The Executive" loading="lazy"/>
            <span className="teach-site-cap">
              <span className="teach-site-eyebrow">ISM 4421 · Undergraduate, in person</span>
              <span className="teach-site-title">The MVP Studio</span>
              <span className="teach-site-go">Visit the site ↗</span>
            </span>
          </a>
          <a className="teach-site" href="https://business-analytics-applications.vercel.app" target="_blank" rel="noopener">
            <img src="assets/analytics-applications-preview.jpg" alt="What the course is built on, and the seven weeks with the nine company data tables each one opens" loading="lazy"/>
            <span className="teach-site-cap">
              <span className="teach-site-eyebrow">ISM 6136 · Professional MBA, online</span>
              <span className="teach-site-title">Business Analytics Applications</span>
              <span className="teach-site-go">Visit the site ↗</span>
            </span>
          </a>
        </div>
      </div>

    </section>
  );
}

function InvitedTalks() { return null; }

// "Name, Issuer (2025) — $5,000" -> { year, name, issuer, amount }
function parseHonor(x) {
  let t = x, year = "", amount = "";
  const am = t.match(/\s+—\s+(\$[\d,]+)$/);
  if (am) { amount = am[1]; t = t.slice(0, am.index); }
  const yp = t.match(/\s*\((\d{4}(?:,\s*\d{4})*)\)\s*$/);
  if (yp) { year = yp[1].replace(/\s+/g, " "); t = t.slice(0, yp.index); }
  else {
    const yt = t.match(/(\d{4})$/) || t.match(/^(\d{4})\b/);
    if (yt) year = yt[1];
  }
  const cut = t.indexOf(", ");
  const name = cut > 0 ? t.slice(0, cut) : t;
  const issuer = cut > 0 ? t.slice(cut + 2) : "";
  return { year, name, issuer, amount };
}

function HonorTable({ items, money }) {
  return (
    <ul className={`htable ${money ? "has-amount" : ""}`}>
      {items.map((x, i) => {
        const h = parseHonor(x);
        return (
          <li key={i}>
            <span className="ht-year">{h.year}</span>
            <span className="ht-main">
              <span className="ht-name">{h.name}</span>
              {h.issuer && <span className="ht-issuer">, {h.issuer.replace(new RegExp("\\s*" + h.year + "$"), "")}</span>}
            </span>
            {money && <span className="ht-amount">{h.amount}</span>}
          </li>
        );
      })}
    </ul>
  );
}

function HonorBlock({ label, items }) {
  if (!items || items.length === 0) return null;
  return (
    <div className="honor-block">
      <h3 className="hb-label">{label}</h3>
      <HonorTable items={items} money={items.some(x => /\$/.test(x))}/>
    </div>
  );
}

// One honors group = one full-width row: label on the left, items on the right,
// so every item fits on one line (same grid as the paper list).
function HGroup({ label, items, money }) {
  if (!items || items.length === 0) return null;
  return (
    <div className="hgroup reveal">
      <h3 className="hg-label">{label}</h3>
      <HonorTable items={items} money={money || items.some(x => /\$/.test(x))}/>
    </div>
  );
}

function Honors() {
  const h = window.CV.honors;
  const media = h.media.map(x => { const [src, when] = x.split(" — "); return { src, when }; });
  return (
    <section className="block" id="honors">
      <div className="section-head reveal">
        <div className="section-num">(05) — Honors</div>
        <h2 className="section-title">Honors and Awards</h2>
      </div>

      <div className="hgroups">
        <HGroup label="Research honors" items={h.researchHonors}/>
        <HGroup label="Research grants" items={h.researchGrants} money/>
      </div>

      <h3 className="honors-sub reveal">Awards and funding by institution</h3>
      <div className="hgroups">
        <HGroup label="Florida International University" items={h.fiu}/>
        <HGroup label="Temple University" items={h.temple}/>
        <HGroup label="University of Connecticut" items={h.uconn}/>
        <HGroup label="University of Nottingham" items={h.nottingham}/>
      </div>

      <h3 className="honors-sub reveal">Media coverage</h3>
      <ul className="media-list reveal">
        {media.map((m, i) => (
          <li key={i}><span className="mc-src">{m.src}</span>{m.when && <span className="mc-when">{m.when}</span>}</li>
        ))}
      </ul>
    </section>
  );
}

function Service() {
  const s = window.CV.service;
  const total = s.journalTotal + s.conferenceTotal;
  return (
    <section className="block" id="service">
      <div className="section-head reveal">
        <div className="section-num">(06) — Service</div>
        <h2 className="section-title">Service</h2>
      </div>

      {/* Summary strip — clean stats at the top */}
      <div className="service-stats reveal">
        <div className="ss"><div className="n">{s.committee.length}</div><div className="l">Committee &amp; editorial roles</div></div>
        <div className="ss"><div className="n">{s.journalTotal}</div><div className="l">Journal review requests</div></div>
        <div className="ss"><div className="n">{s.conferenceTotal}</div><div className="l">Conference review requests</div></div>
        <div className="ss"><div className="n">{total}</div><div className="l">Total review requests</div></div>
      </div>
      {s.reviewCountNote && <p className="ss-note reveal" style={{marginTop:12,fontSize:14,color:"var(--muted)"}}>{s.reviewCountNote}</p>}

      {/* Committee & editorial — top-of-section, wide */}
      <div className="service-section reveal">
        <div className="ss-label">Committee &amp; editorial</div>
        <ol className="service-roles">
          {s.committee.map((x, i) => (
            <li key={i}><span className="idx">{String(i+1).padStart(2,"0")}</span><span>{x}</span></li>
          ))}
        </ol>
      </div>

      {/* Reviewer venues, two columns, ordered by prestige */}
      <div className="reviewer-grid reveal">
        <div>
          <div className="ss-label">
            <span>Journal reviewer</span>
            <span className="ss-count">{s.journalTotal} requests</span>
          </div>
          <ReviewerList items={s.journalReviewer}/>
        </div>
        <div>
          <div className="ss-label">
            <span>Conference reviewer</span>
            <span className="ss-count">{s.conferenceTotal} requests</span>
          </div>
          <ReviewerList items={s.conferenceReviewer}/>
        </div>
      </div>

      {/* Community footer */}
      <div className="service-section reveal" style={{marginTop:80}}>
        <div className="community-grid">
          <div>
            <div className="ss-label">IS community</div>
            <ul className="service-community">
              {s.communityIS.map((x, i) => <li key={i}>{x}</li>)}
            </ul>
          </div>
          <div>
            <div className="ss-label">FIU community</div>
            <ul className="service-community">
              {s.communityFIU.map((x, i) => <li key={i}>{x}</li>)}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

function ReviewerList({ items }) {
  return (
    <ul className="rev-list">
      {items.map((r, i) => (
        <li key={i}>{r.name}</li>
      ))}
    </ul>
  );
}

function Contact() {
  return (
    <section className="contact" id="contact">
      <div className="section-head reveal" style={{marginBottom:40}}>
        <div className="section-num">(08) — Contact</div><div/>
      </div>
      <h2 className="contact-big reveal">
        Contact
      </h2>
      <div className="contact-meta">
        <div><h6>Office</h6><p>Florida International University<br/>College of Business<br/>11200 SW 8th St<br/>Miami, FL 33199</p></div>
        <div><h6>Email</h6><p><a href="mailto:ziyzhao@fiu.edu" style={{borderBottom:'1px solid'}}>ziyzhao@fiu.edu</a></p></div>
        <div><h6>Social</h6><p><a href="https://www.linkedin.com/in/iggyzhao/" target="_blank" rel="noopener" style={{borderBottom:'1px solid'}}>LinkedIn</a><br/><a href="https://scholar.google.com/citations?user=9xgCneIAAAAJ" target="_blank" rel="noopener" style={{borderBottom:'1px solid'}}>Google Scholar</a></p></div>
        <div><h6>Updated</h6><p style={{fontFamily:'var(--mono)', fontSize:13, lineHeight:1.5, letterSpacing:'.08em', textTransform:'uppercase'}}>{window.CV.updated}</p></div>
      </div>
    </section>
  );
}

/* Topbar + Reveal + Tweaks */
function Topbar() {
  const [sec, setSec] = useState("Top");
  React.useEffect(() => {
    const names = { about:"Research", research:"Papers", map:"Map", education:"Education", teaching:"Teaching", talks:"Talks", honors:"Honors", service:"Service", contact:"Contact" };
    const onScroll = () => {
      const y = window.scrollY + 200;
      let cur = "Top";
      Object.keys(names).forEach(id => {
        const el = document.getElementById(id);
        if (el && el.offsetTop <= y) cur = names[id];
      });
      setSec(cur);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <div className="topbar topbar-formal">
      <a className="mark" href="#top">Ziyi (Iggy) Zhao</a>
      <nav className="tb-nav">
        <a href="#about">Research</a>
        <a href="#research">Papers</a>
        <a href="#map">Talks</a>
        <a href="#teaching">Teaching</a>
        <a href="#honors">Honors</a>
        <a href="#service">Service</a>
        <a href="#education">Education</a>
        <a href="#contact">Contact</a>
      </nav>
      <ModeToggle/>
    </div>
  );
}

function Reveal() {
  React.useEffect(() => {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { threshold: 0.08 });
    document.querySelectorAll(".reveal").forEach(el => io.observe(el));
    return () => io.disconnect();
  }, []);
  return null;
}

const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "mode": "paper",
  "accent": "amber"
}/*EDITMODE-END*/;

function Tweaks() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(false);
  const [s, setS] = useState(TWEAK_DEFAULTS);
  React.useEffect(() => {
    const onMsg = (e) => {
      const d = e.data || {};
      if (d.type === "__activate_edit_mode") { setActive(true); setOpen(true); }
      if (d.type === "__deactivate_edit_mode") { setActive(false); setOpen(false); }
    };
    window.addEventListener("message", onMsg);
    window.parent.postMessage({ type: "__edit_mode_available" }, "*");
    return () => window.removeEventListener("message", onMsg);
  }, []);
  React.useEffect(() => {
    document.documentElement.setAttribute("data-mode", s.mode === "paper" ? "paper" : "night");
    const accents = { amber: "#B8743A", teal: "#1B4F5C", coral: "#A85643", sand: "#8E7C5C" };
    document.documentElement.style.setProperty("--amber", accents[s.accent] || accents.amber);
  }, [s]);
  const update = (k, v) => {
    const next = { ...s, [k]: v };
    setS(next);
    window.parent.postMessage({ type: "__edit_mode_set_keys", edits: { [k]: v } }, "*");
  };
  if (!active) return null;
  return (
    <div className={`tweaks ${open?"open":""}`}>
      <h6>Tweaks <span onClick={()=>setOpen(!open)} style={{cursor:'pointer'}}>{open?"—":"+"}</span></h6>
      {open && <>
        <div className="tweak-group">
          <label>Mode</label>
          <div className="tweak-row">
            {["paper","night"].map(m => (
              <button key={m} className={s.mode===m?"active":""} onClick={()=>update("mode",m)}>{m}</button>
            ))}
          </div>
        </div>
        <div className="tweak-group">
          <label>Accent</label>
          <div className="tweak-row">
            {["amber","teal","coral","sand"].map(a => (
              <button key={a} className={s.accent===a?"active":""} onClick={()=>update("accent",a)}>{a}</button>
            ))}
          </div>
        </div>
      </>}
    </div>
  );
}

// Two views: Espresso (dark, default) and Camel (light). A visitor's choice is remembered
// on their device under "view" (a new key, so earlier saved "palette" values do not
// keep anyone on the old light default).
function ModeToggle() {
  const read = () => { try { return localStorage.getItem("view") === "light" ? "camel" : "espresso"; } catch (e) { return "espresso"; } };
  const [mode, setMode] = useState(read);
  const first = React.useRef(true);
  React.useEffect(() => {
    if (mode === "espresso") document.documentElement.setAttribute("data-palette", "espresso");
    else document.documentElement.removeAttribute("data-palette");
    if (!first.current) { try { localStorage.setItem("view", mode === "camel" ? "light" : "dark"); } catch (e) {} }
    first.current = false;
    window.dispatchEvent(new Event("palettechange"));
  }, [mode]);
  const next = mode === "espresso" ? "camel" : "espresso";
  return (
    <button type="button" className="tb-mode" onClick={() => setMode(next)}
            aria-label={mode === "espresso" ? "Switch to the light view" : "Switch to the dark view"}>
      {mode === "espresso" ? "Light" : "Dark"}
    </button>
  );
}


// Page-turn feel: each top-level section is a sheet. It sticks once its bottom
// reaches the screen, and the next sheet slides up over it while it dims and
// recedes (styles in sheets.css). Nav links jump to each sheet's resting place.
function Sheets() {
  React.useEffect(() => {
    const root = document.getElementById("root");
    const on = () => window.matchMedia("(min-width: 761px) and (prefers-reduced-motion: no-preference)").matches;
    let sheets = [], tops = [], raf = 0;
    const collect = () => {
      sheets = [...root.children].filter(e => e.matches("header.hero, section"));
      sheets.forEach(e => e.classList.add("sheet"));
      layout();
    };
    const layout = () => {
      const h = window.innerHeight;
      let y = root.getBoundingClientRect().top + window.scrollY; // root is never sticky, unlike the sheets
      tops = sheets.map(e => { const t = y; y += e.offsetHeight; e.style.top = on() ? Math.min(0, h - e.offsetHeight) + "px" : ""; return t; });
      paint();
    };
    const paint = () => {
      raf = 0;
      const h = window.innerHeight;
      sheets.forEach((e, i) => {
        const next = sheets[i + 1];
        let c = 0;
        if (on() && next) c = Math.max(0, Math.min(1, 1 - next.getBoundingClientRect().top / h));
        e.style.setProperty("--cover", c.toFixed(3));
        e.classList.toggle("covering", c > 0.002);
      });
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(paint); };
    const onClick = ev => {
      const a = ev.target.closest && ev.target.closest('a[href^="#"]');
      if (!a) return;
      const i = sheets.findIndex(e => "#" + e.id === a.getAttribute("href"));
      if (i < 0) return;
      ev.preventDefault();
      window.scrollTo({ top: tops[i], behavior: "smooth" });
      history.replaceState(null, "", a.getAttribute("href"));
    };
    collect();
    const ro = new ResizeObserver(layout);
    const watch = () => sheets.forEach(e => ro.observe(e));
    watch();
    const mo = new MutationObserver(() => { collect(); ro.disconnect(); watch(); });
    mo.observe(root, { childList: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", layout);
    document.addEventListener("click", onClick);
    if (location.hash) { const i = sheets.findIndex(e => "#" + e.id === location.hash); if (i > 0) setTimeout(() => window.scrollTo(0, tops[i]), 300); }
    return () => { ro.disconnect(); mo.disconnect(); window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", layout); document.removeEventListener("click", onClick); };
  }, []);
  return null;
}

Object.assign(window, { Sheets, ModeToggle, About, Education, Teaching, InvitedTalks, Honors, Service, Contact, Topbar, Reveal, Tweaks });
