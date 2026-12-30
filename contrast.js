/* Shared by the browser and the command-line checker. */
'use strict';
const Inkshift = (() => {
  const criteria = [
    { label: 'Normal text', aa: 4.5, aaa: 7 },
    { label: 'Large text', aa: 3, aaa: 4.5 }
  ];

  function normalize(value) {
    if (typeof value !== 'string' || !/^#?(?:[a-f0-9]{3}|[a-f0-9]{6})$/i.test(value.trim())) {
      throw new TypeError('Expected a 3- or 6-digit hex color.');
    }
    const hex = value.trim().replace(/^#/, '').toUpperCase();
    return '#' + (hex.length === 3 ? hex.replace(/./g, c => c + c) : hex);
  }

  function channels(color) {
    return normalize(color).slice(1).match(/../g).map(c => parseInt(c, 16));
  }

  function linearize(byte) {
    const s = byte / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  }

  function luminance(color) {
    const [r, g, b] = channels(color).map(linearize);
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }

  function contrast(first, second) {
    const a = luminance(first), b = luminance(second);
    return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
  }

  // Truncate for display so a failing 4.499:1 never looks like a pass.
  function display(ratio) {
    return (Math.floor(ratio * 100) / 100).toFixed(2);
  }

  // Walk two discrete sRGB ramps. Choose the qualifying shade with the
  // smallest squared channel distance among the sampled shades.
  function suggest(change, fixed, minimum) {
    if (!(Number.isFinite(minimum) && minimum >= 1 && minimum <= 21)) {
      throw new RangeError('Contrast target must be between 1 and 21.');
    }
    const start = channels(change);
    fixed = normalize(fixed);
    let best = null, distance = Infinity;
    for (const end of [0, 255]) {
      for (let step = 0; step <= 255; step++) {
        const rgb = start.map(v => Math.round(v + (end - v) * step / 255));
        const color = '#' + rgb.map(c => c.toString(16).padStart(2, '0')).join('').toUpperCase();
        if (contrast(color, fixed) < minimum) continue;
        const d = rgb.reduce((sum, c, i) => sum + (c - start[i]) ** 2, 0);
        if (d < distance) { best = color; distance = d; }
        break;
      }
    }
    return best;
  }

  return { criteria, normalize, luminance, contrast, display, suggest };
})();
if (typeof module !== 'undefined') module.exports = Inkshift;
