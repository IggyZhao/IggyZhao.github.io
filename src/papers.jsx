// Papers grid + modal
const { useState, useMemo } = React;

// Small orbit mark for papers that have a one-page figure (see src/figures.js).
// Left half teal = 2023 verification orbit, right half gold = 2026 validation orbit.
function OrbitMark() {
  const T = "#1E6B66", G = "#B8801F";
  return (
    <svg className="paper-mark" viewBox="0 0 100 100" aria-hidden="true">
      <circle cx="50" cy="50" r="17" fill="none" stroke="#9C9488" strokeWidth="1.2" strokeDasharray="2.5 2.5"/>
      <path d="M50 20 A30 30 0 0 0 50 80" fill="none" stroke={T} strokeWidth="2.6" strokeLinecap="round"/>
      <path d="M50 20 A30 30 0 0 1 50 80" fill="none" stroke="#B9B3A8" strokeWidth="1"/>
      <path d="M50 7 A43 43 0 0 0 50 93" fill="none" stroke={G} strokeWidth="1" strokeOpacity=".45" strokeDasharray="1 4"/>
      <path d="M50 7 A43 43 0 0 1 50 93" fill="none" stroke={G} strokeWidth="2.6" strokeLinecap="round"/>
      <circle cx="50" cy="7" r="3.2" fill={G}/>
      <circle cx="50" cy="80" r="3.2" fill={T}/>
      <circle cx="42" cy="50" r="6.5" fill="currentColor"/>
      <circle cx="58" cy="50" r="6.5" fill="currentColor"/>
    </svg>
  );
}

function PapersSection() {

  const all = useMemo(() => {
    const w = window.CV.workingPapers.map(p => ({...p, kind:"under"}));
    const ip = window.CV.inProgress.map(p => ({...p, kind:"progress"}));
    const pub = window.CV.published.map(p => ({...p, kind:"published"}));
    return [...w, ...ip, ...pub];
  }, []);

  const label = { under: "Working Paper", progress: "Work in Progress", published: "Published" };
  const statusLabel = label;
  const groups = [
    { k: "under", title: "Working papers" },
    { k: "progress", title: "Work in progress" },
    { k: "published", title: "Published" },
  ];
  const isTarget = (p) => p.kind === "progress" || /preparation|drafting|conceptual|experiment/i.test(p.status || "");
  // Bold the site owner's name in the author line.
  const authors = (a) => a.split(/(Zhao, Z\.)/).map((t, i) => t === "Zhao, Z." ? <strong key={i}>{t}</strong> : t);

  return (
    <section className="block" id="research">
      <div className="section-head reveal">
        <div className="section-num">(02) — Research</div>
        <h2 className="section-title">Papers</h2>
      </div>

      {groups.map(g => {
        const list = all.filter(p => p.kind === g.k);
        if (!list.length) return null;
        return (
          <div key={g.k} className="pub-group reveal">
            <h3 className="pub-group-title">{g.title}</h3>
            <ol className="pub-list">
              {list.map((p, i) => (
                <li key={p.id || i} className="pub">
                  <div className="pub-body">
                    <h4 className="pub-title">{p.title}</h4>
                    <div className="pub-authors">{authors(p.authors)}</div>
                    <div className="pub-meta">
                      <span className="pub-venue">{isTarget(p) && <span className="pub-target">Target journal</span>}{p.venue}</span>
                      {(p.status || p.year) && <span className="pub-status">{p.status || p.year}</span>}
                      {p.link && (
                        <a className="pub-link" href={p.link.url} target="_blank" rel="noopener noreferrer"
                           onClick={(e) => e.stopPropagation()}>{p.link.label} ↗</a>
                      )}
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        );
      })}

    </section>
  );
}

// Figure-eight mark for the cross-platform SDK paper: iOS and Android lobes joined by one codebase.
function InfinityMark() {
  const G = "#B8801F";
  return (
    <svg className="paper-mark" viewBox="0 0 100 100" aria-hidden="true">
      <path d="M56.7 50.0 L53.4 41.0 A26.0 26.0 0 1 0 53.4 59.0 L56.7 50.0 L59.2 43.4 A19.0 19.0 0 1 1 59.2 56.6 Z" fill="none" stroke={G} strokeOpacity=".2" strokeWidth="8" strokeLinejoin="round"/>
      <path d="M56.7 50.0 L53.4 41.0 A26.0 26.0 0 1 0 53.4 59.0 L56.7 50.0 L59.2 43.4 A19.0 19.0 0 1 1 59.2 56.6 Z" fill="none" stroke={G} strokeWidth="2.6" strokeLinejoin="round"/>
      <rect x="48.7" y="45.5" width="16" height="9" rx="4.5" fill="currentColor"/>
      <text x="29.0" y="53.2" textAnchor="middle" fontSize="9" fontFamily="IBM Plex Mono, monospace" fill="currentColor">iOS</text>
      <text x="77.0" y="53.0" textAnchor="middle" fontSize="8" fontFamily="IBM Plex Mono, monospace" fill="currentColor">And</text>
    </svg>
  );
}
// Delegation-compass mark for the search paper: two diameters (tools available, visibility), threads on the tool spokes.
function CompassMark() {
  const T = "#1E6B66", G = "#B8801F", K = "#5B6068";
  const th = (sx, sy, deg, r0, r1, col, key) => {
    const a = deg * Math.PI / 180;
    return <line key={key} x1={50 + sx * r0 * Math.cos(a)} y1={50 + sy * r0 * Math.sin(a)} x2={50 + sx * r1 * Math.cos(a)} y2={50 + sy * r1 * Math.sin(a)} stroke={col} strokeWidth="1.7"/>;
  };
  const threads = [
    // top left: private, three tools, collapsed onto Gemini
    [-1, -1, 84, 15, 42, G], [-1, -1, 76, 20, 42, G], [-1, -1, 68, 26, 42, G], [-1, -1, 12, 14, 22, K],
    // top right: visible, three tools, spread
    [1, -1, 78, 22, 36, G], [1, -1, 48, 14, 40, T], [1, -1, 40, 24, 42, T], [1, -1, 12, 16, 32, K],
    // bottom: two tools, Google and AI Mode
    [-1, 1, 14, 14, 34, K], [-1, 1, 42, 20, 42, T], [1, 1, 12, 14, 40, K], [1, 1, 46, 18, 38, T],
  ];
  return (
    <svg className="paper-mark" viewBox="0 0 100 100" aria-hidden="true">
      <circle cx="50" cy="50" r="44" fill="none" stroke="currentColor" strokeOpacity=".28" strokeWidth="1"/>
      <line x1="6" y1="50" x2="94" y2="50" stroke="currentColor" strokeOpacity=".28" strokeWidth="1"/>
      <line x1="50" y1="6" x2="50" y2="94" stroke="currentColor" strokeOpacity=".28" strokeWidth="1"/>
      {threads.map((t, i) => th(t[0], t[1], t[2], t[3], t[4], t[5], i))}
      <circle cx="50" cy="50" r="8" fill="currentColor"/>
    </svg>
  );
}
// Asymmetry-wheel mark for the DIA paper: four dimension bands, low (gray) to high (gold), DIA at the hub.
function WheelMark() {
  const G = "#B8801F", L = "#B9B3A8", T = "#1E6B66";
  const arc = (r, a0, a1) => {
    const p = a => [50 + r * Math.sin(a * Math.PI / 180), 50 - r * Math.cos(a * Math.PI / 180)];
    const [x0, y0] = p(a0), [x1, y1] = p(a1);
    return `M${x0.toFixed(1)} ${y0.toFixed(1)}A${r} ${r} 0 ${(a1 - a0 + 360) % 360 > 180 ? 1 : 0} 1 ${x1.toFixed(1)} ${y1.toFixed(1)}`;
  };
  return (
    <svg className="paper-mark" viewBox="0 0 100 100" aria-hidden="true">
      <path d={arc(45, 276, 84)} fill="none" stroke="currentColor" strokeOpacity=".35" strokeWidth="1" strokeDasharray="2 2.5"/>
      {[17, 23, 29, 35].map(r => [
        <path key={`l${r}`} d={arc(r, 186, 346)} fill="none" stroke={L} strokeWidth="3.4"/>,
        <path key={`h${r}`} d={arc(r, 14, 174)} fill="none" stroke={G} strokeWidth="3.4"/>,
      ])}
      <line x1="4" y1="50" x2="40" y2="50" stroke={T} strokeWidth="1.8"/>
      <line x1="60" y1="50" x2="96" y2="50" stroke="currentColor" strokeWidth="1.8"/>
      <circle cx="50" cy="50" r="9" fill="currentColor"/>
    </svg>
  );
}
const MARKS = { decoding: OrbitMark, killtwo: InfinityMark, searchas: CompassMark, dia: WheelMark };
function PaperMark({ id }) { const M = MARKS[id]; return M ? <M/> : null; }

Object.assign(window, { PapersSection });
