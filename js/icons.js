/* =====================================================================
   ICONS
   The icons are SVG: pictures made of code instead of pixels, so they
   stay sharp at any size. <path d="M4 11l8-7…"> is a list of drawing
   steps (M = move to, l = line to, a = arc…).
   stroke="currentColor" means: use the text colour of the parent, so an
   icon in a pink button is automatically pink.
   s(path, size) is a helper that wraps a path in a full <svg> tag.
   heart(on, size) gives a filled heart when on is true, an outline
   when false.
   ===================================================================== */
window.ICONS = (function () {
  const s = (p, w = 24, extra = "") => `<svg viewBox="0 0 24 24" width="${w}" height="${w}" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" ${extra}>${p}</svg>`;
  return {
    home: s('<path d="M4 11l8-7 8 7v9H4z"/>'),
    lineup: s('<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M9 3v4M15 3v4"/>'),
    map: s('<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z"/><path d="M9 4v14M15 6v14"/>'),
    explore: s('<path d="M7 3v8a3 3 0 0 0 3 3v7M10 3v8M13 3v8a3 3 0 0 1-3 3M19 21V3c-3 1-4 5-4 9h4"/>'),
    agenda: s('<path d="M12 20s-8-4.6-8-10a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.4-8 10-8 10z"/>'),
    heart: (on, w = 20) => `<svg viewBox="0 0 24 24" width="${w}" height="${w}" fill="${on ? "currentColor" : "none"}" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 20s-8-4.6-8-10a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.4-8 10-8 10z"/></svg>`,
    user: `<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><circle cx="12" cy="8" r="4.2"/><path d="M3.5 21a8.5 7 0 0 1 17 0z"/></svg>`,
    back: s('<path d="M15 5l-7 7 7 7"/>', 22),
    chev: s('<path d="M9 6l6 6-6 6"/>', 18),
    search: s('<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4 4"/>', 20),
    plus: s('<path d="M12 5v14M5 12h14"/>', 20),
    minus: s('<path d="M5 12h14"/>', 18),
    clock: s('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>', 20),
    send: s('<path d="M4 12h15M13 6l6 6-6 6"/>', 22),
    info: s('<circle cx="12" cy="12" r="9"/><path d="M12 7.5v6M12 16.5v.2"/>', 22),
    pin: `<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><path d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z"/></svg>`,
    basket: s('<path d="M3 9h18l-2 11H5z"/><path d="M8 9l4-6 4 6M9 13v4M15 13v4"/>', 26),
    note: s('<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>', 20),
    logo: `<svg viewBox="0 0 40 40" width="28" height="28">${Array.from({ length: 8 }, (_, i) => `<rect x="17.4" y="3" width="5.2" height="11" rx="1.2" fill="#FF7B54" transform="rotate(${i * 45} 20 20)"/>`).join("")}</svg>`,
    check: s('<path d="M5 12l5 5 9-10"/>', 16)
  };
})();
