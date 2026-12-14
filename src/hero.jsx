// Hero: Swiss lockup. Staggered name on a 12-column grid, two short text
// blocks, the FIU portrait in color on a dark field, a faint outlined Z behind.
function Hero3D() {
  return (
    <header className="hero hero-swiss" id="top">
      <svg className="hs-ghost" viewBox="0 0 600 700" aria-hidden="true">
        <text x="300" y="610" textAnchor="middle">Z</text>
      </svg>

      <h1 className="hs-name">
        <span className="hs-l1">Ziyi<small className="hs-nick">(Iggy)</small></span>
        <span className="hs-l2">Zhao</span>
      </h1>

      <p className="hs-role">
        Assistant Professor of Information Systems and Business Analytics,
        College of Business, Florida International University, Miami, Florida, United States.
      </p>

      <ul className="hs-links">
        <li><a href="mailto:ziyzhao@fiu.edu">ziyzhao@fiu.edu</a></li>
        <li><a href="https://scholar.google.com/citations?user=9xgCneIAAAAJ" target="_blank" rel="noopener">Google Scholar ↗</a></li>
        <li><a href="https://www.linkedin.com/in/iggyzhao/" target="_blank" rel="noopener">LinkedIn ↗</a></li>
      </ul>

      <figure className="hs-photo">
        <img src="assets/portrait-fiu-warm-hd.jpg" alt="Portrait of Ziyi Zhao" />
      </figure>
    </header>
  );
}

Object.assign(window, { Hero3D });
