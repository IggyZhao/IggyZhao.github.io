// The whole page. Rendered once at build time (build/build.mjs writes the result
// into index.html) and again in the browser, which takes over the same markup.

// Per-section error boundary: a crash in one section (browser extension,
// Google Translate DOM edits, CDN hiccup) must never blank the whole site.
class Guard extends React.Component {
  constructor(props) { super(props); this.state = { failed: false }; }
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(err) { console.error("Section crashed:", this.props.name, err); }
  render() { return this.state.failed ? null : this.props.children; }
}

function App() {
  return (
    <>
      <Guard name="Reveal"><Reveal/></Guard>
      <Guard name="Topbar"><Topbar/></Guard>
      <Guard name="Hero3D"><Hero3D/></Guard>
      <Guard name="About"><About/></Guard>
      <Guard name="Papers"><PapersSection/></Guard>
      <Guard name="Map"><MapSection/></Guard>
      <Guard name="Teaching"><Teaching/></Guard>
      <Guard name="Honors"><Honors/></Guard>
      <Guard name="Service"><Service/></Guard>
      <Guard name="Education"><Education/></Guard>
      <Guard name="Contact"><Contact/></Guard>
      <footer>
        <span>© 2026 Ziyi Zhao</span>
        <span>Miami, FL</span>
      </footer>
      <Guard name="Tweaks"><Tweaks/></Guard>
      <Guard name="Sheets"><Sheets/></Guard>
    </>
  );
}

Object.assign(window, { App });
