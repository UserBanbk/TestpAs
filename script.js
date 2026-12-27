// карта линзы: середина ровная, края преломляют фон
function makeMap(w, h, r, edge) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");
  const img = ctx.createImageData(w, h);

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const px = x + 0.5 - w / 2, py = y + 0.5 - h / 2;
      const qx = Math.abs(px) - (w / 2 - r);
      const qy = Math.abs(py) - (h / 2 - r);
      let d, nx = 0, ny = 0;

      if (qx > 0 && qy > 0) {
        const len = Math.hypot(qx, qy);
        d = r - len;
        nx = qx / len;
        ny = qy / len;
      } else {
        d = r - Math.max(qx, qy);
        if (qx > qy) nx = 1; else ny = 1;
      }

      const t = Math.pow(1 - Math.min(Math.max(d / edge, 0), 1), 2);
      const i = (y * w + x) * 4;
      img.data[i] = 128 - Math.sign(px) * nx * t * 127;
      img.data[i + 1] = 128 - Math.sign(py) * ny * t * 127;
      img.data[i + 2] = 128;
      img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return c.toDataURL();
}

if (/Chrome\//.test(navigator.userAgent)) {
  const NS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("width", "0");
  svg.setAttribute("height", "0");
  svg.style.position = "absolute";
  document.body.appendChild(svg);

  document.querySelectorAll(".lens, .glass").forEach((el, n) => {
    const filter = document.createElementNS(NS, "filter");
    filter.id = "lens" + n;
    filter.setAttribute("filterUnits", "userSpaceOnUse");
    filter.setAttribute("color-interpolation-filters", "sRGB");
    filter.innerHTML =
      '<feImage result="map" preserveAspectRatio="none"/>' +
      '<feDisplacementMap in="SourceGraphic" in2="map" ' +
      'xChannelSelector="R" yChannelSelector="G"/>';
    svg.appendChild(filter);

    new ResizeObserver(() => {
      const w = el.offsetWidth, h = el.offsetHeight;
      if (!w || !h) return;
      const r = Math.min(parseFloat(getComputedStyle(el).borderTopLeftRadius), w / 2, h / 2);
      const [map, shift] = filter.children;
      for (const node of [filter, map]) {
        node.setAttribute("x", 0);
        node.setAttribute("y", 0);
        node.setAttribute("width", w);
        node.setAttribute("height", h);
      }
      map.setAttribute("href", makeMap(w, h, r, Math.min(36, h / 2)));
      shift.setAttribute("scale", Math.min(80, h));
      el.style.backdropFilter = `url(#lens${n}) saturate(150%)`;
    }).observe(el);
  });
}