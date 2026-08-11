(function () {
  const GOVS = [
    { n: "Tunis", lat: 36.8065, lon: 10.1815, s: 74 },
    { n: "Ariana", lat: 36.8625, lon: 10.1956, s: 71 },
    { n: "Ben Arous", lat: 36.7545, lon: 10.2278, s: 68 },
    { n: "Manouba", lat: 36.8078, lon: 10.0972, s: 63 },
    { n: "Nabeul", lat: 36.4513, lon: 10.7357, s: 69 },
    { n: "Zaghouan", lat: 36.4029, lon: 10.1429, s: 58 },
    { n: "Bizerte", lat: 37.2746, lon: 9.8739, s: 66 },
    { n: "Béja", lat: 36.7256, lon: 9.1817, s: 57 },
    { n: "Jendouba", lat: 36.5011, lon: 8.7803, s: 54 },
    { n: "Le Kef", lat: 36.1742, lon: 8.7049, s: 55 },
    { n: "Siliana", lat: 36.0849, lon: 9.3708, s: 52 },
    { n: "Kairouan", lat: 35.6781, lon: 10.0963, s: 60 },
    { n: "Kasserine", lat: 35.1676, lon: 8.8365, s: 51 },
    { n: "Sidi Bouzid", lat: 35.0382, lon: 9.4849, s: 53 },
    { n: "Sousse", lat: 35.8256, lon: 10.6084, s: 72 },
    { n: "Monastir", lat: 35.7643, lon: 10.8113, s: 70 },
    { n: "Mahdia", lat: 35.5047, lon: 11.0622, s: 64 },
    { n: "Sfax", lat: 34.7406, lon: 10.7603, s: 73 },
    { n: "Gafsa", lat: 34.425, lon: 8.7842, s: 56 },
    { n: "Tozeur", lat: 33.9197, lon: 8.1335, s: 59 },
    { n: "Kébili", lat: 33.7044, lon: 8.969, s: 55 },
    { n: "Gabès", lat: 33.8815, lon: 10.0982, s: 62 },
    { n: "Médenine", lat: 33.3549, lon: 10.5055, s: 61 },
    { n: "Tataouine", lat: 32.9297, lon: 10.4518, s: 57 },
  ];

  const SVGNS = "http://www.w3.org/2000/svg";
  const STYLE_ID = "tunisia-map-styles";

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    const s = document.createElement("style");
    s.id = STYLE_ID;
    s.textContent =
      "@keyframes tmPulse{0%{transform:scale(1);opacity:0.55}70%{transform:scale(2.6);opacity:0}100%{transform:scale(2.6);opacity:0}}" +
      "@keyframes tmDash{to{stroke-dashoffset:0}}";
    document.head.appendChild(s);
  }

  function ready() {
    return new Promise((resolve, reject) => {
      const t0 = Date.now();
      (function check() {
        if (window.d3 && window.topojson) return resolve();
        if (Date.now() - t0 > 12000) return reject(new Error("d3/topojson not loaded"));
        setTimeout(check, 60);
      })();
    });
  }

  let topoPromise = null;
  function loadTopo() {
    if (!topoPromise) {
      topoPromise = fetch("https://cdn.jsdelivr.net/npm/world-atlas@2.0.2/countries-110m.json").then((r) => r.json());
    }
    return topoPromise;
  }

  // score -> brand colour ramp (slate-blue -> navy -> teal)
  function colorFor(s) {
    const t = Math.max(0, Math.min(1, (s - 50) / 25));
    const a = [100, 130, 170], b = [0, 85, 150], c = [14, 116, 144];
    const mix = (x, y, k) => Math.round(x + (y - x) * k);
    if (t < 0.5) {
      const k = t / 0.5;
      return "rgb(" + mix(a[0], b[0], k) + "," + mix(a[1], b[1], k) + "," + mix(a[2], b[2], k) + ")";
    }
    const k = (t - 0.5) / 0.5;
    return "rgb(" + mix(b[0], c[0], k) + "," + mix(b[1], c[1], k) + "," + mix(b[2], c[2], k) + ")";
  }

  class TunisiaMap extends HTMLElement {
    connectedCallback() {
      if (this._init) return;
      this._init = true;
      injectStyles();
      this.style.display = "block";
      this.style.position = "relative";
      this.style.width = "100%";
      this.style.minHeight = "440px";

      this._wrap = document.createElement("div");
      this._wrap.style.cssText = "position:relative; width:100%; height:100%; min-height:440px;";
      this.appendChild(this._wrap);

      this._tip = document.createElement("div");
      this._tip.style.cssText =
        "position:absolute; pointer-events:none; opacity:0; transform:translate(-50%,-140%); transition:opacity 0.18s ease;" +
        "background:#0b1b2b; color:#fff; padding:9px 13px; border-radius:11px; font-size:12px; font-weight:700;" +
        "font-family:'Plus Jakarta Sans',system-ui,sans-serif; white-space:nowrap; box-shadow:0 12px 28px rgba(11,27,43,0.3); z-index:5;";
      this._wrap.appendChild(this._tip);

      ready()
        .then(loadTopo)
        .then((topo) => { this._topo = topo; this.render(); })
        .catch(() => {});

      if (window.ResizeObserver) {
        this._ro = new ResizeObserver(() => { if (this._topo) this.render(); });
        this._ro.observe(this);
      }
    }

    disconnectedCallback() { if (this._ro) this._ro.disconnect(); }

    render() {
      const d3 = window.d3, topojson = window.topojson;
      const w = this.clientWidth || 520;
      if (!this.clientWidth) { requestAnimationFrame(() => this.render()); return; }
      // Portrait box — Tunisia is tall & narrow, so a portrait aspect lets the
      // country fill the frame instead of floating in a wide landscape box.
      const h = Math.max(440, Math.round(w * 1.72));
      if (this._svg) this._svg.remove();

      const countries = topojson.feature(this._topo, this._topo.objects.countries);
      const tn = countries.features.find((f) => String(f.id) === "788");
      if (!tn) return;

      const svg = document.createElementNS(SVGNS, "svg");
      svg.setAttribute("width", w);
      svg.setAttribute("height", h);
      svg.setAttribute("viewBox", "0 0 " + w + " " + h);
      svg.setAttribute("preserveAspectRatio", "xMinYMid meet");
      svg.style.cssText = "display:block; overflow:visible;";
      this._svg = svg;
      this._wrap.insertBefore(svg, this._tip);

      const defs = document.createElementNS(SVGNS, "defs");
      defs.innerHTML =
        '<linearGradient id="tmFill" x1="0" y1="0" x2="0" y2="1">' +
        '<stop offset="0%" stop-color="#ffffff" stop-opacity="0.95"/>' +
        '<stop offset="100%" stop-color="#dbe9f8" stop-opacity="0.9"/></linearGradient>' +
        '<filter id="tmShadow" x="-30%" y="-30%" width="160%" height="160%">' +
        '<feDropShadow dx="0" dy="14" stdDeviation="18" flood-color="#0b1b2b" flood-opacity="0.16"/></filter>';
      svg.appendChild(defs);

      const projection = d3.geoMercator().fitExtent([[16, 14], [w - 16, h - 14]], tn);
      const path = d3.geoPath(projection);

      const shape = document.createElementNS(SVGNS, "path");
      shape.setAttribute("d", path(tn));
      shape.setAttribute("fill", "none");
      shape.setAttribute("stroke", "rgba(125,211,252,0.85)");
      shape.setAttribute("stroke-width", "1.4");
      shape.setAttribute("stroke-linejoin", "round");
      svg.appendChild(shape);
      const len = (shape.getTotalLength && shape.getTotalLength()) || 3200;
      shape.style.strokeDasharray = len;
      shape.style.strokeDashoffset = len;
      shape.style.animation = "tmDash 2.2s cubic-bezier(0.22,0.68,0.24,1) forwards";

      const g = document.createElementNS(SVGNS, "g");
      svg.appendChild(g);

      GOVS.forEach((gov, i) => {
        const p = projection([gov.lon, gov.lat]);
        if (!p) return;
        const col = colorFor(gov.s);
        const r = 4 + (gov.s - 50) / 6;

        const node = document.createElementNS(SVGNS, "g");
        node.setAttribute("transform", "translate(" + p[0] + "," + p[1] + ")");
        node.style.cursor = "pointer";
        node.style.opacity = "0";
        node.style.transition = "opacity 0.5s ease";
        setTimeout(() => { node.style.opacity = "1"; }, 700 + i * 55);

        const halo = document.createElementNS(SVGNS, "circle");
        halo.setAttribute("r", r);
        halo.setAttribute("fill", col);
        halo.style.transformOrigin = "center";
        halo.style.animation = "tmPulse 3s ease-out infinite";
        halo.style.animationDelay = (i * 0.18) + "s";
        node.appendChild(halo);

        const dot = document.createElementNS(SVGNS, "circle");
        dot.setAttribute("r", r);
        dot.setAttribute("fill", col);
        dot.setAttribute("stroke", "#ffffff");
        dot.setAttribute("stroke-width", "1.6");
        dot.style.transition = "r 0.2s ease";
        node.appendChild(dot);

        node.addEventListener("mouseenter", () => {
          dot.setAttribute("r", r + 3);
          this._tip.textContent = gov.n + " — " + gov.s + "% aligné";
          this._tip.style.left = p[0] + "px";
          this._tip.style.top = p[1] + "px";
          this._tip.style.opacity = "1";
        });
        node.addEventListener("mouseleave", () => {
          dot.setAttribute("r", r);
          this._tip.style.opacity = "0";
        });

        g.appendChild(node);
      });
    }
  }

  if (!customElements.get("tunisia-map")) customElements.define("tunisia-map", TunisiaMap);
})();
