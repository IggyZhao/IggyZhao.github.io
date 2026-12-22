// Dotted-world map with uniform dots, click-to-reveal panel showing papers at each city.
const { useState, useMemo, useEffect, useRef } = React;

function project(lat, lng, w, h) {
  const x = (lng + 180) * (w / 360);
  const y = (90 - lat) * (h / 180);
  return [x, y];
}

function MapSection() {
  const [active, setActive] = useState(null);
  const [filter, setFilter] = useState("conference"); // conference | invited
  const [mapSvg, setMapSvg] = useState("");
  const [openRows, setOpenRows] = useState(new Set());
  const toggleRow = (i) => setOpenRows(s => {
    const n = new Set(s); n.has(i) ? n.delete(i) : n.add(i); return n;
  });
  const W = 2000, H = 1000;

  // Desktop = show 3D globe; mobile/tablet = keep flat SVG map.
  // Starts false so the first render matches the pre-built page; set after mounting.
  const [isDesktop, setIsDesktop] = useState(false);
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
    if (!window.matchMedia) return;
    const mq = window.matchMedia("(min-width: 900px)");
    setIsDesktop(mq.matches);
    const handler = (e) => setIsDesktop(e.matches);
    mq.addEventListener ? mq.addEventListener("change", handler) : mq.addListener(handler);
    return () => {
      mq.removeEventListener ? mq.removeEventListener("change", handler) : mq.removeListener(handler);
    };
  }, []);

  // The globe library is heavy: desktop only, and only when the visitor is about
  // two screens away from this section.
  const sectionRef = useRef(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || !window.IntersectionObserver) { setNear(true); return; }
    const io = new IntersectionObserver((es) => {
      if (es.some(e => e.isIntersecting)) { setNear(true); io.disconnect(); }
    }, { rootMargin: "1800px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const [globeReady, setGlobeReady] = useState(false);
  const [globeFailed, setGlobeFailed] = useState(false);
  useEffect(() => {
    if (!isDesktop || !near || globeReady) return;
    if (window.Globe) { setGlobeReady(true); return; }
    if (!document.getElementById("globe-gl-script")) {
      const s = document.createElement("script");
      s.id = "globe-gl-script";
      s.src = "https://unpkg.com/globe.gl@2.46.1"; // pinned: 2.46.2 (2026-08-22) renders a blank globe
      s.async = true;
      s.onerror = () => setGlobeFailed(true); // blocked or offline: fall back to the flat map
      document.head.appendChild(s);
    }
    const iv = setInterval(() => {
      if (window.Globe) { setGlobeReady(true); clearInterval(iv); }
    }, 150);
    const to = setTimeout(() => { clearInterval(iv); if (!window.Globe) setGlobeFailed(true); }, 12000);
    return () => { clearInterval(iv); clearTimeout(to); };
  }, [isDesktop, near, globeReady]);

  useEffect(() => {
    if (!near || isDesktop && !globeFailed) return; // flat map: phones, and desktops without WebGL
    fetch("assets/dotted-world.svg").then(r => r.text()).then(raw => {
      // Crop polar areas and inflate dot radius + add the paper-cut filter defs.
      let svg = raw
        .replace(/<svg([^>]*?)\s+viewBox="[^"]*"/, '<svg$1 viewBox="0 110 2000 680"')
        .replace(/<svg([^>]*?)\s+preserveAspectRatio="[^"]*"/, '<svg$1')
        .replace(/<svg\b/, '<svg preserveAspectRatio="xMidYMid slice"')
        // Keep original dot radius (2.8) for crisp dotted-map look
        // Inject filter defs after <svg ...>
        .replace(/(<svg[^>]*>)/, `$1
          <defs></defs>
        `);
      setMapSvg(svg);
    }).catch(() => {});
  }, [near, isDesktop, globeFailed]);

  const appearances = useMemo(() => {
    const conf = window.CV.presentations.map(p => ({
      kind: "conference",
      date: p.date, displayDate: p.displayDate, venue: p.venue, city: p.city, lat: p.lat, lng: p.lng,
      title: p.title, authors: p.authors,
    }));
    const cityCoords = {};
    window.CV.presentations.forEach(p => { cityCoords[p.city] = [p.lat, p.lng]; });
    const invitedCoords = {
      "Philadelphia, PA": [39.95, -75.17],
      "Hoboken, NJ": [40.74, -74.03],
      "Miami, FL": [25.76, -80.19],
      "Coral Gables, FL": [25.72, -80.28],
      "Atlanta, GA": [33.75, -84.39],
      "Bethlehem, PA": [40.62, -75.37],
      "Virtual": [null, null],
    };
    const inv = window.CV.invitedTalks.map(t => {
      const c = invitedCoords[t.city] || cityCoords[t.city] || [null, null];
      const [_, mm, yyyy] = t.date.match(/(\d+)\/(\d+)/) || [null, "01", "0000"];
      return {
        kind: "invited",
        date: `${yyyy}-${mm}`,
        displayDate: t.date,
        venue: t.venue, city: t.city, lat: c[0], lng: c[1],
      };
    });
    return [...conf, ...inv].sort((a, b) => (a.date < b.date ? 1 : -1));
  }, []);

  const cities = useMemo(() => {
    const m = new Map();
    appearances.forEach(a => {
      if (a.lat == null) return;
      if (!m.has(a.city)) m.set(a.city, { city: a.city, lat: a.lat, lng: a.lng, items: [] });
      m.get(a.city).items.push(a);
    });
    return Array.from(m.values()).sort((a, b) => b.items.length - a.items.length);
  }, [appearances]);

  const papers = useMemo(() => {
    const m = {};
    [...window.CV.workingPapers, ...window.CV.inProgress, ...window.CV.published].forEach(p => { m[p.id] = p; });
    return m;
  }, []);

  // Do NOT auto-select on load — panel is hidden until user clicks a dot.

  const activeCity = cities.find(c => c.city === active);

  // For conferences, group by venue+month+city so repeat talks at the same event collapse into one row
  const conferenceGroups = useMemo(() => {
    const groups = [];
    const idx = new Map();
    appearances.filter(a => a.kind === "conference").forEach(a => {
      const key = `${a.venue}||${a.date}||${a.city}`;
      if (!idx.has(key)) {
        idx.set(key, groups.length);
        groups.push({ venue: a.venue, date: a.date, displayDate: a.displayDate || a.date, city: a.city, kind: "conference", talks: [] });
      }
      groups[idx.get(key)].talks.push(a);
    });
    return groups;
  }, [appearances]);

  const invitedRows = useMemo(() => appearances.filter(a => a.kind === "invited"), [appearances]);

  return (
    <section className="map-section" id="map" ref={sectionRef}>
      <div className="section-head reveal">
        <div className="section-num">(03) — Appearances</div>
        <h2 className="section-title">Talks</h2>
      </div>

      <div className={`map-layout reveal ${isDesktop && !globeFailed ? "has-globe" : ""}`}>
        <div className={`map-wrap ${isDesktop && !globeFailed ? "has-globe" : ""}`}>
          {!mounted || (isDesktop && !globeFailed && !globeReady) ? null : isDesktop && !globeFailed ? (
            <GlobeView cities={cities} active={active} onSelect={setActive} onFail={() => setGlobeFailed(true)} />
          ) : (<>
          <div className="map-bg" dangerouslySetInnerHTML={{__html: mapSvg}}/>
          <svg className="map-overlay" viewBox="0 110 2000 680" preserveAspectRatio="xMidYMid slice">
            {/* Latitude guide lines (equator ≈ y500, tropics ±23.5° ≈ y370 & y630) */}
            <g className="map-guides-g">
              <line x1="0" x2="2000" y1="500" y2="500" className="guide equator"/>
              <line x1="0" x2="2000" y1="370" y2="370" className="guide"/>
              <line x1="0" x2="2000" y1="630" y2="630" className="guide"/>
            </g>
            {/* Default faint connection web between every city pair */}
            {!activeCity && (() => {
              const links = [];
              for (let i = 0; i < cities.length; i++) {
                for (let j = i + 1; j < cities.length; j++) {
                  const [x1, y1] = project(cities[i].lat, cities[i].lng, W, H);
                  const [x2, y2] = project(cities[j].lat, cities[j].lng, W, H);
                  const mx = (x1 + x2) / 2;
                  const my = Math.min(y1, y2) - Math.abs(x2 - x1) * 0.15;
                  links.push(
                    <path key={`web-${i}-${j}`} className="map-web"
                          d={`M ${x1} ${y1} Q ${mx} ${my} ${x2} ${y2}`}/>
                  );
                }
              }
              return <g className="map-web-g">{links}</g>;
            })()}
            {/* Connecting lines from active city to other cities */}
            {activeCity && cities.filter(c => c.city !== active).map((c, i) => {
              const [x1, y1] = project(activeCity.lat, activeCity.lng, W, H);
              const [x2, y2] = project(c.lat, c.lng, W, H);
              const mx = (x1 + x2) / 2;
              const my = Math.min(y1, y2) - Math.abs(x2 - x1) * 0.15;
              return (
                <path key={`l-${i}`} className="map-link"
                      d={`M ${x1} ${y1} Q ${mx} ${my} ${x2} ${y2}`}
                      style={{ animationDelay: `${i * 60}ms` }}/>
              );
            })}
            {/* Uniform city dots */}
            {cities.map((c, i) => {
              const [x, y] = project(c.lat, c.lng, W, H);
              const isActive = active === c.city;
              return (
                <g key={i} className={`map-dot ${isActive?"active":""}`}
                   transform={`translate(${x} ${y})`}
                   onClick={() => setActive(c.city)}>
                  <circle className="map-pulse" r="22"/>
                  <circle className="map-pulse delay" r="22"/>
                  <circle className="map-hit" r="18"/>
                  <circle className="map-ring" r="10"/>
                  <circle className="map-core" r="5"/>
                  <text className="map-label" y="-18">{c.city.split(",")[0]}</text>
                </g>
              );
            })}
          </svg>
          </>)}
        </div>

        {/* Detail panel — only mounted when a city is active */}
        {activeCity && (() => {
          // Group items at this city by conference (venue + date)
          const groups = [];
          const idx = new Map();
          activeCity.items.forEach(a => {
            const key = `${a.venue}||${a.date}`;
            if (!idx.has(key)) { idx.set(key, groups.length); groups.push({ venue: a.venue, date: a.displayDate || a.date, kind: a.kind, talks: [] }); }
            groups[idx.get(key)].talks.push(a);
          });
          const totalTalks = activeCity.items.length;
          return (
            <aside className="map-detail">
              <button className="md-close" onClick={() => setActive(null)} aria-label="Close">×</button>
              <div className="md-header">
                <div className="md-eyebrow">
                  {groups.length} {groups.length === 1 ? "event" : "events"} · {totalTalks} {totalTalks === 1 ? "talk" : "talks"}
                </div>
                <h3 className="md-city">{activeCity.city}</h3>
              </div>
              <ol className="md-items">
                {groups.map((g, i) => (
                  <li key={i} className={`md-item ${g.kind}`}>
                    <div className="md-meta">
                      <span className="md-kind">{g.kind === "invited" ? "Invited Talk" : "Conference"}</span>
                      <span className="md-date">{g.date}</span>
                    </div>
                    <div className="md-venue">{g.venue}</div>
                    {g.talks.some(t => t.title) && (
                      <ul className="md-talks">
                        {g.talks.map((t, j) => (
                          <li key={j} className="md-talk">
                            {t.title && <div className="md-title">“{t.title}”</div>}
                            {t.authors && <div className="md-authors">{t.authors}</div>}
                          </li>
                        ))}
                      </ul>
                    )}
                  </li>
                ))}
              </ol>
              {activeCity.items.some(t => (t.authors || "").includes("*")) && <div className="presenter-key">* Presenter</div>}
            </aside>
          );
        })()}
      </div>

      {/* Unified list of appearances */}
      <div className="appearances reveal">
        <div className="app-filters">
          <div className="app-label">Appearances · {appearances.length} total</div>
          <div className="app-tabs">
            {["conference","invited"].map(k => (
              <button key={k} className={filter===k?"active":""} onClick={() => setFilter(k)}>
                {k === "conference" ? "Conference" : "Invited"}
                <span>·</span>
                {k === "conference" ? conferenceGroups.reduce((n, g) => n + g.talks.length, 0) : invitedRows.length}
              </button>
            ))}
          </div>
        </div>

        {/* Both lists are always in the page (search and AI readers see every talk);
            the tab only decides which one is shown. */}
        <ol className="app-list" hidden={filter !== "conference"}>
          {conferenceGroups.map((g, i) => {
                const isOpen = openRows.has(`conf-${i}`);
                const count = g.talks.length;
                return (
                  <li
                    key={i}
                    className={`app-row conference clickable ${isOpen ? "open" : ""}`}
                    onClick={() => toggleRow(`conf-${i}`)}
                  >
                    <div className="app-date">{g.displayDate}</div>
                    <div className="app-kind">Conf</div>
                    <div className="app-venue">
                      <div className="v-main">
                        {g.venue}
                        {count > 1 && <span className="v-multi"> (×{count})</span>}
                      </div>
                      <div className="v-detail">
                        {g.talks.map((t, j) => (
                          <div key={j} className="v-talk">
                            {t.title && <div className="v-paper">“{t.title}”</div>}
                            {t.authors && <div className="v-meta">{t.authors}</div>}
                          </div>
                        ))}
                        {g.talks.some(t => (t.authors || "").includes("*")) && <div className="presenter-key">* Presenter</div>}
                      </div>
                    </div>
                    <div className="app-city">{g.city}</div>
                    <div className="app-expand">+</div>
                  </li>
                );
              })}
        </ol>
        <ol className="app-list" hidden={filter !== "invited"}>
          {invitedRows.map((a, i) => {
                const hasDetail = !!(a.title || a.authors);
                const isOpen = openRows.has(`inv-${i}`);
                return (
                  <li
                    key={i}
                    className={`app-row invited ${hasDetail ? "clickable" : ""} ${isOpen ? "open" : ""}`}
                    onClick={() => hasDetail && toggleRow(`inv-${i}`)}
                  >
                    <div className="app-date">{a.displayDate || a.date}</div>
                    <div className="app-kind">Invited</div>
                    <div className="app-venue">
                      <div className="v-main">{a.venue}</div>
                      {hasDetail && (
                        <div className="v-detail">
                          {a.title && <div className="v-paper">“{a.title}”</div>}
                          {a.authors && <div className="v-meta">{a.authors}</div>}
                        </div>
                      )}
                    </div>
                    <div className="app-city">{a.city}</div>
                    {hasDetail && <div className="app-expand">+</div>}
                  </li>
                );
              })}
        </ol>
      </div>
    </section>
  );
}

// 3D globe view — globe.gl (Three.js) + hex-dotted land to echo the flat map's aesthetic.
// Globe colours come from the page palette (CSS variables on the map section).
function globePalette(el) {
  const cs = getComputedStyle(el.closest(".map-section") || document.documentElement);
  const v = (k, d) => (cs.getPropertyValue(k) || "").trim() || d;
  const hex = v("--accent", "#B8743A");
  const n = parseInt(hex.replace("#", ""), 16);
  const rgb = `${(n >> 16) & 255},${(n >> 8) & 255},${n & 255}`;
  return { accent: hex, rgb, dim: v("--accent-2", hex), body: v("--globe-body", "#CFC4AD"),
           land: v("--globe-land", "rgba(20,18,16,0.6)"), tipBg: v("--paper", "#fff"), tipInk: v("--ink", "#111") };
}

function GlobeView({ cities, active, onSelect, onFail }) {
  const mountRef = useRef(null);
  const worldRef = useRef(null);

  useEffect(() => {
    if (!window.Globe || !mountRef.current) return;
    const el = mountRef.current;
    let ro = null;
    try {

    const HOME = { lat: 25.76, lng: -80.19 }; // Miami
    const arcs = cities
      .filter(c => !(Math.abs(c.lat - HOME.lat) < 0.5 && Math.abs(c.lng - HOME.lng) < 0.5))
      .map(c => ({ startLat: HOME.lat, startLng: HOME.lng, endLat: c.lat, endLng: c.lng }));

    const world = window.Globe()(el)
      .backgroundColor("rgba(0,0,0,0)")
      .showAtmosphere(true)
      .atmosphereColor(globePalette(el).accent)
      .atmosphereAltitude(0.16)
      .pointsData(cities)
      .pointLat(d => d.lat)
      .pointLng(d => d.lng)
      .pointColor(d => (d.city === active ? globePalette(el).accent : globePalette(el).dim))
      .pointAltitude(0.012)
      .pointRadius(1.2)
      .pointLabel(d =>
        `<div style="font:500 12px/1 Inter,system-ui,sans-serif;`+
        `padding:8px 12px;background:${globePalette(el).tipBg};color:${globePalette(el).tipInk};letter-spacing:.04em;`+
        `text-transform:uppercase;border:1px solid rgba(20,18,16,0.14);`+
        `box-shadow:0 8px 22px rgba(20,18,16,0.18);">`+
        `${d.city.split(",")[0]} · ${d.items.length} ${d.items.length===1?"talk":"talks"}</div>`
      )
      .onPointClick(p => onSelect(p.city))
      .onPointHover(p => { el.style.cursor = p ? "pointer" : "grab"; })
      .ringsData(cities)
      .ringLat(d => d.lat)
      .ringLng(d => d.lng)
      .ringColor(() => t => `rgba(${globePalette(el).rgb},${1 - t})`)
      .ringMaxRadius(2.2)
      .ringPropagationSpeed(1.2)
      .ringRepeatPeriod(2400)
      .arcsData(arcs)
      .arcStartLat(d => d.startLat).arcStartLng(d => d.startLng)
      .arcEndLat(d => d.endLat).arcEndLng(d => d.endLng)
      .arcColor(() => { const c = globePalette(el).rgb; return [`rgba(${c},0)`, `rgba(${c},0.8)`, `rgba(${c},0)`]; })
      .arcStroke(0.35)
      .arcDashLength(0.45)
      .arcDashGap(0.25)
      .arcDashAnimateTime(3500)
      .arcAltitudeAutoScale(0.45);

    // Tint globe material to match paper palette.
    try {
      const mat = world.globeMaterial();
      if (mat && mat.color && mat.color.set) mat.color.set(globePalette(el).body);
    } catch (e) {}

    // Controls: slow auto-rotate, drag to rotate, no scroll-zoom hijack.
    const controls = world.controls();
    controls.enableZoom = false;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 0.35;

    // Size to container.
    const resize = () => world.width(el.clientWidth).height(el.clientHeight);
    resize();
    ro = new ResizeObserver(resize);
    ro.observe(el);

    // Initial view — western hemisphere (home is Miami), zoomed out so globe doesn't dominate.
    world.pointOfView({ lat: 22, lng: -55, altitude: 2.9 }, 0);

    // Load dotted land polygons (async).
    fetch("assets/countries.geojson") // Natural Earth 110m countries, bundled (outlines only)
      .then(r => (r.ok ? r.json() : null))
      .then(data => {
        if (!data || !worldRef.current) return;
        worldRef.current.hexPolygonsData(data.features)
          .hexPolygonResolution(3)
          .hexPolygonMargin(0.35)
          .hexPolygonUseDots(true)
          .hexPolygonColor(() => globePalette(el).land);
      })
      .catch(() => {});

    worldRef.current = world;

    // Repaint when the palette changes (prototype palette switcher).
    const repaint = () => {
      const P = globePalette(el);
      try {
        world.atmosphereColor(P.accent)
          .pointColor(d => (d.city === worldRef.currentActive ? P.accent : P.dim))
          .ringColor(() => t => `rgba(${P.rgb},${1 - t})`)
          .arcColor(() => [`rgba(${P.rgb},0)`, `rgba(${P.rgb},0.8)`, `rgba(${P.rgb},0)`])
          .hexPolygonColor(() => P.land);
        const m = world.globeMaterial(); if (m && m.color) m.color.set(P.body);
      } catch (e) {}
    };
    window.addEventListener("palettechange", repaint);
    worldRef.repaint = repaint;

    } catch (e) {
      // WebGL/driver/library failure: drop back to the flat SVG map instead of losing the section.
      console.error("Globe failed, falling back to flat map:", e);
      if (onFail) onFail();
      return;
    }

    return () => {
      try { if (ro) ro.disconnect(); } catch (e) {}
      if (worldRef.repaint) window.removeEventListener("palettechange", worldRef.repaint);
      if (worldRef.current && worldRef.current._destructor) {
        try { worldRef.current._destructor(); } catch (e) {}
      }
      worldRef.current = null;
      if (el) el.innerHTML = "";
    };
  }, [cities]);

  // Recolor + camera response to active-city changes.
  useEffect(() => {
    const w = worldRef.current;
    if (!w) return;
    try {
      worldRef.currentActive = active;
      w.pointColor(d => (d.city === active ? globePalette(mountRef.current).accent : globePalette(mountRef.current).dim));
      if (active) {
        w.controls().autoRotate = false;
        const c = cities.find(x => x.city === active);
        if (c) w.pointOfView({ lat: c.lat, lng: c.lng, altitude: 2.2 }, 900);
      } else {
        w.controls().autoRotate = true;
      }
    } catch (e) {
      console.error("Globe failed, falling back to flat map:", e);
      if (onFail) onFail();
    }
  }, [active, cities]);

  return <div ref={mountRef} className="globe-mount" />;
}

Object.assign(window, { MapSection });
