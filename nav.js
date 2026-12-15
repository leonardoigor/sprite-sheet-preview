// Navbar compartilhada: inclua <script src="nav.js"></script> logo após <body>.
// Para adicionar uma página nova, basta acrescentar uma linha em PAGES.
(function () {
  const PAGES = [
    { href: 'index.html', label: 'Preview & Auto Center' },
    { href: 'rig.html', label: 'Rig 2D (JSON)' },
    { href: 'sprite3d.html', label: 'Gerador 3D (Mixamo)' },
  ];

  const current = decodeURIComponent(location.pathname.split('/').pop() || 'index.html').toLowerCase();

  const style = document.createElement('style');
  style.textContent = `
    .sl-nav{position:sticky;top:0;z-index:1000;display:flex;align-items:center;gap:4px;height:42px;padding:0 14px;
      background:#0c0f15;border-bottom:1px solid #2b3442;font:13px/1 Inter,system-ui,"Segoe UI",sans-serif;flex:0 0 auto}
    .sl-nav .sl-brand{font-weight:700;color:#edf2fb;margin-right:14px;letter-spacing:.2px}
    .sl-nav a{color:#9ba8bd;text-decoration:none;padding:7px 12px;border-radius:7px;border:1px solid transparent;white-space:nowrap}
    .sl-nav a:hover{color:#edf2fb;background:#1b2130}
    .sl-nav a.sl-active{color:#fff;background:#315a9d;border-color:#4778c2}
    @media(max-width:600px){.sl-nav{overflow-x:auto}.sl-nav .sl-brand{display:none}}
  `;
  document.head.appendChild(style);

  const nav = document.createElement('nav');
  nav.className = 'sl-nav';
  nav.innerHTML = '<span class="sl-brand">SpriteLab</span>';
  for (const p of PAGES) {
    const a = document.createElement('a');
    a.href = p.href;
    a.textContent = p.label;
    if (p.href.toLowerCase() === current) a.className = 'sl-active';
    nav.appendChild(a);
  }
  document.body.prepend(nav);
})();
