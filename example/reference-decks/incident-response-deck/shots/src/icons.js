// The house icon family (engine/01_design.js ICON_D: a 24-unit grid, one stroke weight, round caps, no fills), copied for
// the screenshots, plus the new glyphs this deck needs (building, snow, anchor; the film adds the same paths to ICON_D).
// Every <i data-i="key"></i> in a page becomes an inline SVG.
const ICONS = {
  edr: 'M3 4.5h18a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1v-10a1 1 0 0 1 1-1z M9 20.5h6 M12 16.5v4 M12 7.3l2.8 1.1v2.2c0 1.7-1.2 2.9-2.8 3.4-1.6-.5-2.8-1.7-2.8-3.4V8.4z',
  siem: 'M3 5h11 M3 9h8 M3 13h5 M3 17h4 M15.5 11a4.25 4.25 0 1 0 0 8.5 4.25 4.25 0 0 0 0-8.5z M18.6 18.4l3 3',
  ndr: 'M12 3.2a2.3 2.3 0 1 0 0 4.6 2.3 2.3 0 0 0 0-4.6z M5 15.8a2.3 2.3 0 1 0 0 4.6 2.3 2.3 0 0 0 0-4.6z M19 15.8a2.3 2.3 0 1 0 0 4.6 2.3 2.3 0 0 0 0-4.6z M10.9 7.8L6.1 15.9 M13.1 7.8l4.8 8.1 M7.3 18.1h9.4',
  identity: 'M12 3.2a4 4 0 1 0 0 8 4 4 0 0 0 0-8z M4.5 20.8c.8-3.9 3.8-6.3 7.5-6.3s6.7 2.4 7.5 6.3',
  intel: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z M3 12h18 M12 3c2.6 2.6 3.8 5.6 3.8 9s-1.2 6.4-3.8 9 M12 3c-2.6 2.6-3.8 5.6-3.8 9s1.2 6.4 3.8 9',
  cloud: 'M7 18.5h10.2a4.3 4.3 0 0 0 .4-8.6A6 6 0 0 0 6.1 9.2 4.7 4.7 0 0 0 7 18.5z',
  email: 'M3.5 5.5h17a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1h-17a1 1 0 0 1-1-1v-11a1 1 0 0 1 1-1z M3 6.6l9 6.4 9-6.4',
  soar: 'M3 3.5h6v6H3z M15 14.5h6v6h-6z M6 9.5v5.5a2 2 0 0 0 2 2h6.5 M12.4 14.6l2.4 2.4-2.4 2.4',
  datalake: 'M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3z M4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6 M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3',
  lock: 'M5.5 10.5h13a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1h-13a1 1 0 0 1-1-1v-8a1 1 0 0 1 1-1z M8 10.5V7.5a4 4 0 0 1 8 0v3 M12 14.3v2.6',
  pam: 'M8 9.5a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9z M11.3 11l8.7-8.7 M16.5 5.8l2.5 2.5 M14.2 8.1l2 2',
  agent: 'M7 7h10v10H7z M10 3.5V7 M14 3.5V7 M10 17v3.5 M14 17v3.5 M3.5 10H7 M3.5 14H7 M17 10h3.5 M17 14h3.5 M12 9.2l.8 1.9 1.9.8-1.9.8-.8 1.9-.8-1.9-1.9-.8 1.9-.8z',
  support: 'M4.5 14v-2a7.5 7.5 0 0 1 15 0v2 M4.5 13.5H7v5H5.5a1 1 0 0 1-1-1z M19.5 13.5H17v5h1.5a1 1 0 0 0 1-1z M17 18.5c0 1.5-1.6 2.6-4 2.6h-1.2',
  audit: 'M8 4.5H6v16.5h12V4.5h-2 M8.5 3h7v3h-7z M9 13.2l2 2 4-4.5',
  person: 'M12 3.2a4 4 0 1 0 0 8 4 4 0 0 0 0-8z M4.5 20.8c.8-3.9 3.8-6.3 7.5-6.3s6.7 2.4 7.5 6.3',
  alert: 'M6 16.5v-5a6 6 0 0 1 12 0v5l1.6 2.2H4.4z M10 20.6a2 2 0 0 0 4 0',
  clock: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z M12 7v5.2l3.6 2.1',
  gauge: 'M4 16a8 8 0 1 1 16 0 M12 16l4-5 M4 16h2.5 M17.5 16H20',
  bolt: 'M13 2.5L5 13.5h6l-1 8 8-11h-6z',
  code: 'M8.5 7l-5 5 5 5 M15.5 7l5 5-5 5 M13.6 4.5l-3.2 15',
  check: 'M4.5 12.5l4.8 4.8L19.5 7',
  shield: 'M12 2.8l7.5 3v5.4c0 4.6-3.2 8.3-7.5 10-4.3-1.7-7.5-5.4-7.5-10V5.8z M8.6 12l2.4 2.4 4.6-4.8',
  file: 'M6 2.5h8l4 4v15H6z M14 2.5v4h4 M9 12.5h6 M9 16h6',
  branch: 'M12 3a2 2 0 1 0 0 4 2 2 0 0 0 0-4z M6 16.5a2 2 0 1 0 0 4 2 2 0 0 0 0-4z M18 16.5a2 2 0 1 0 0 4 2 2 0 0 0 0-4z M12 7v4 M12 11l-5 5.5 M12 11l5 5.5',
  route: 'M4.5 19.5l5-6 4 3 6-10 M16.5 6.5h3v3',
  case: 'M3.5 7.5h17v12h-17z M9 7.5V5h6v2.5 M3.5 12.5h17',
  chat: 'M4 5h16v10.5H9.5L4 19.5z M8 9.5h8 M8 12.5h5',
  server: 'M4 4.5h16v6H4z M4 13.5h16v6H4z M7 7.5h.01 M7 16.5h.01 M11 7.5h6 M11 16.5h6',
  cube: 'M12 3l7.8 4.5v9L12 21l-7.8-4.5v-9z M12 12l7.8-4.5 M12 12v9 M12 12L4.2 7.5',
  coin: 'M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17z M14.6 9a2.6 2.6 0 0 0-2.6-1.6c-1.5 0-2.6.8-2.6 2s1 1.7 2.6 2 2.6.9 2.6 2.1-1.1 2-2.6 2a2.7 2.7 0 0 1-2.7-1.7 M12 5.8v1.6 M12 16.6v1.6',
  // new for this deck (24-unit grid, one stroke weight, round caps, no fills)
  building: 'M4 21V4.5a.5.5 0 0 1 .5-.5h9a.5.5 0 0 1 .5.5V21 M14 9h5.5a.5.5 0 0 1 .5.5V21 M2.5 21h19 M7.5 8h3 M7.5 11.5h3 M7.5 15h3 M17 13h.01 M17 16.5h.01',
  snow: 'M12 2.8v18.4 M4 7.4l16 9.2 M4 16.6l16-9.2 M9.6 4.4L12 6.2l2.4-1.8 M9.6 19.6l2.4-1.8 2.4 1.8 M3.9 10.1l2.9.6.9-2.8 M20.1 13.9l-2.9-.6-.9 2.8 M3.9 13.9l2.9-.6.9 2.8 M20.1 10.1l-2.9.6-.9-2.8',
  anchor: 'M12 3.2a1.9 1.9 0 1 0 0 3.8 1.9 1.9 0 0 0 0-3.8z M12 7v13.8 M8.6 10.4h6.8 M4.6 13.2c0 4.3 3.3 7.6 7.4 7.6s7.4-3.3 7.4-7.6 M2.8 14.9l1.8-1.7 1.8 1.7 M17.4 14.9l1.8-1.7 1.8 1.7',
  // interface glyphs (screenshots only)
  cut: 'M6.5 6.5l11 11 M17.5 6.5l-11 11',
  chev: 'M9.5 6l6 6-6 6',
  dots: 'M5.5 12h.01 M12 12h.01 M18.5 12h.01',
  arrow: 'M4 12h15 M13.5 6.5L19 12l-5.5 5.5',
  play: 'M7 5l12 7-12 7z',
  scan: 'M4 8V5.5a1.5 1.5 0 0 1 1.5-1.5H8 M16 4h2.5A1.5 1.5 0 0 1 20 5.5V8 M20 16v2.5a1.5 1.5 0 0 1-1.5 1.5H16 M8 20H5.5A1.5 1.5 0 0 1 4 18.5V16 M4 12h16',
  release: 'M5.5 10.5h13a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1h-13a1 1 0 0 1-1-1v-8a1 1 0 0 1 1-1z M8 10.5V7.5a4 4 0 0 1 7.6-1.7',
  box: 'M4.5 7.5L12 3.5l7.5 4v9l-7.5 4-7.5-4z M4.5 7.5L12 11.5l7.5-4 M12 11.5v9',
};
document.querySelectorAll('i[data-i]').forEach(el => {
  const d = ICONS[el.dataset.i]; if (!d) { el.textContent = '?'; el.style.color = 'red'; return; }
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('class', 'i' + (el.className ? ' ' + el.className : ''));
  if (el.getAttribute('style')) s.setAttribute('style', el.getAttribute('style'));
  const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', d); s.appendChild(p);
  el.replaceWith(s);
});
