(() => {
  'use strict';

  const data = window.PORTFOLIO_DATA;
  const machines = data.machines;
  const bySlug = new Map(machines.map((machine) => [machine.slug, machine]));
  const view = document.getElementById('view');
  const terminal = document.getElementById('terminal-window');
  const output = document.getElementById('terminal-output');
  const input = document.getElementById('terminal-input');
  const prompt = document.getElementById('terminal-prompt');
  let query = '';
  let filter = 'all';
  let revealOnNext = false;
  let cwd = 'home';
  const history = [];
  let historyIndex = 0;

  document.getElementById('total-count').textContent = data.total;
  document.getElementById('sidebar-count').textContent = data.total;

  const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (character) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[character]);

  function navigate(route) {
    const target = `#/${route}`;
    if (location.hash === target) render();
    else location.hash = target;
  }

  function routeName() {
    return decodeURIComponent(location.hash.replace(/^#\/?/, ''));
  }

  function setChrome(title, path, count, active) {
    document.getElementById('window-title').textContent = title;
    document.getElementById('footer-path').textContent = path;
    document.getElementById('footer-count').textContent = count;
    document.querySelectorAll('.sidebar-item[data-route]').forEach((button) => {
      button.classList.toggle('active', button.dataset.route === active);
    });
    document.getElementById('dock-files').classList.toggle('active', active !== 'about');
    document.getElementById('dock-about').classList.toggle('active', active === 'about');
  }

  function machineCard(machine) {
    return `<button class="machine-card" type="button" data-open="${escapeHtml(machine.slug)}" aria-label="Abrir writeup de ${escapeHtml(machine.title)}">
      <span class="card-top"><span class="card-icon" aria-hidden="true">⌁</span><span class="card-kind">${escapeHtml(machine.platform)} / ${escapeHtml(machine.language)}</span></span>
      <span class="card-title">${escapeHtml(machine.title)}</span>
      <span class="card-summary">${escapeHtml(machine.summary)}</span>
      <span class="card-bottom"><span class="card-tags">${machine.tags.slice(0, 2).map((tag) => `<span>${escapeHtml(tag)}</span>`).join('')}</span><span class="card-open" aria-hidden="true">↗</span></span>
    </button>`;
  }

  function matchingMachines() {
    const needle = query.trim().toLocaleLowerCase();
    return machines.filter((machine) => {
      const difficultyMatches = filter === 'all' || machine.difficulty === filter;
      return difficultyMatches && (!needle || machine.searchText.includes(needle));
    });
  }

  function refreshMachineList() {
    const matches = matchingMachines();
    const list = document.getElementById('machine-list');
    if (!list) return;
    list.innerHTML = matches.length ? matches.map(machineCard).join('') : `<div class="empty-results"><span class="empty-icon">∅</span><h3>Sin coincidencias</h3><p>Probá con otra máquina o técnica.</p><button type="button" data-clear-search>Limpiar búsqueda</button></div>`;
    document.getElementById('result-count').textContent = `${matches.length} ${matches.length === 1 ? 'archivo' : 'archivos'}`;
    document.getElementById('footer-count').textContent = `${matches.length} ${matches.length === 1 ? 'elemento' : 'elementos'}`;
    document.querySelectorAll('[data-filter]').forEach((button) => button.classList.toggle('active', button.dataset.filter === filter));
  }

  function renderFiles(active = 'home') {
    setChrome('Archivos — /home/4ware1/writeups/tryhackme', '/home/4ware1/writeups/tryhackme', `${machines.length} elementos`, active);
    view.innerHTML = `<div class="view-inner">
      <div class="breadcrumbs"><span>home</span><span>/</span><span>writeups</span><span>/</span><strong>tryhackme</strong></div>
      <div class="view-heading"><div><span class="section-kicker">DIRECTORIO ACTIVO</span><h2>Máquinas documentadas</h2><p>Recorré cada resolución, desde el reconocimiento hasta la escalada.</p></div><span class="folder-badge">${machines.length} archivos .md</span></div>
      <div class="catalog-toolbar"><label class="search-field"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.5"/><path d="m16 16 4.5 4.5"/></svg><input id="machine-search" type="search" placeholder="Buscar máquina, técnica o herramienta" value="${escapeHtml(query)}" aria-label="Buscar máquinas"></label><span class="result-count" id="result-count"></span></div>
      <div class="filters" aria-label="Filtrar por dificultad"><span>FILTRAR</span><button type="button" data-filter="all">Todas</button><button type="button" data-filter="Easy">Easy</button><button type="button" data-filter="Medium">Medium</button></div>
      <div class="machine-grid" id="machine-list"></div>
    </div>`;
    refreshMachineList();
  }

  function renderReader(machine) {
    setChrome(`${machine.title} — writeup.md`, `/home/4ware1/writeups/tryhackme/${machine.slug}.md`, '1 archivo', 'tryhackme');
    const showArticle = revealOnNext;
    revealOnNext = false;
    view.innerHTML = `<div class="reader-view">
      <div class="breadcrumbs"><button type="button" data-route="tryhackme">tryhackme</button><span>/</span><strong>${escapeHtml(machine.slug)}.md</strong></div>
      <div class="reader-head"><button class="back-button" type="button" data-route="tryhackme">← Volver a máquinas</button><span class="reader-platform">${escapeHtml(machine.platform)} · ${escapeHtml(machine.language)}</span></div>
      <div class="reader-intro"><div class="reader-file-icon">.md</div><div><span class="section-kicker">WRITEUP / ${escapeHtml(machine.platform.toUpperCase())}</span><h2>${escapeHtml(machine.title)}</h2><p>${escapeHtml(machine.summary)}</p></div></div>
      <div class="reader-meta">${machine.difficulty ? `<span><b>Dificultad</b>${escapeHtml(machine.difficulty)}</span>` : ''}<span><b>Técnicas</b>${machine.tags.map(escapeHtml).join(' · ')}</span><span><b>Idioma</b>${machine.language === 'EN' ? 'Inglés' : 'Español'}</span></div>
      <div class="spoiler-gate" id="spoiler-gate" ${showArticle ? 'hidden' : ''}><div><span class="spoiler-symbol">!</span><strong>El writeup revela la solución completa.</strong><p>Si todavía estás resolviendo la máquina, seguí explorando antes de abrirlo.</p></div><button type="button" data-reveal>Leer writeup</button></div>
      <article class="markdown-body" id="article" ${showArticle ? '' : 'hidden'}>${machine.html}</article>
      <div class="reader-end"><a href="${escapeHtml(machine.sourceUrl)}" target="_blank" rel="noopener noreferrer">Ver fuente en GitHub</a><button type="button" data-route="tryhackme">Todas las máquinas</button></div>
    </div>`;
    view.scrollTop = 0;
  }

  function renderAbout() {
    setChrome('Acerca de — 4ware1', '/home/4ware1/about.txt', '1 archivo', 'about');
    view.innerHTML = `<div class="about-view"><div class="breadcrumbs"><span>home</span><span>/</span><strong>about.txt</strong></div><span class="section-kicker">IDENTIDAD / 4WARE1</span><h2>Hola, soy <em>4ware1.</em></h2><p class="about-lead">Este espacio reúne mis notas de laboratorios de seguridad ofensiva. Cada writeup documenta el recorrido por una máquina: enumeración, hallazgos, explotación y escalada de privilegios.</p><div class="about-grid"><div><span class="about-number">${machines.length}</span><span>writeups documentados<br>de TryHackMe</span></div><div><span class="about-number">02</span><span>formas de explorar:<br>archivos y terminal</span></div></div><div class="about-note"><span class="terminal-mark">›_</span><p>Probá la terminal con <code>help</code>, <code>ls</code>, <code>search lfi</code> o <code>cat smol.md</code>.</p></div><div class="about-actions"><button type="button" data-route="tryhackme">Explorar writeups</button><a href="https://github.com/4ware1" target="_blank" rel="noopener noreferrer">GitHub de 4ware1</a></div></div>`;
  }

  function renderHackTheBox() {
    setChrome('Archivos — /home/4ware1/writeups/hackthebox', '/home/4ware1/writeups/hackthebox', '0 elementos', 'hackthebox');
    view.innerHTML = `<div class="htb-view"><div class="breadcrumbs"><span>home</span><span>/</span><span>writeups</span><span>/</span><strong>hackthebox</strong></div><div class="empty-folder"><span class="empty-folder-icon">◈</span><span class="section-kicker">DIRECTORIO VACÍO</span><h2>Hack The Box</h2><p>Los writeups de HTB todavía no forman parte de este repositorio. El explorador ya tiene su lugar preparado.</p><button type="button" data-route="tryhackme">Ver TryHackMe</button></div></div>`;
  }

  function render() {
    const route = routeName();
    if (route === 'about') renderAbout();
    else if (route === 'hackthebox') renderHackTheBox();
    else if (route === 'tryhackme') renderFiles('tryhackme');
    else if (route.startsWith('tryhackme/')) {
      const machine = bySlug.get(route.split('/')[1]);
      if (machine) renderReader(machine);
      else renderFiles('tryhackme');
    } else renderFiles('home');
  }

  function terminalLine(text, kind = '') {
    const line = document.createElement('div');
    line.className = `terminal-line ${kind}`;
    line.textContent = text;
    output.append(line);
    output.scrollTop = output.scrollHeight;
  }

  function openTerminal() {
    terminal.hidden = false;
    document.getElementById('dock-terminal').classList.add('active');
    input.focus();
  }

  function closeTerminal() {
    terminal.hidden = true;
    document.getElementById('dock-terminal').classList.remove('active');
  }

  function terminalPath() {
    return { home: '~', writeups: '~/writeups', tryhackme: '~/writeups/tryhackme', hackthebox: '~/writeups/hackthebox' }[cwd];
  }

  function updatePrompt() {
    prompt.textContent = `4ware1@portfolio:${terminalPath()}$`;
  }

  function resolveDirectory(argument) {
    const value = (argument || '~').replace(/\/$/, '');
    const full = {
      '~': 'home', '/home/4ware1': 'home',
      '~/writeups': 'writeups', '/home/4ware1/writeups': 'writeups',
      '~/writeups/tryhackme': 'tryhackme', '/home/4ware1/writeups/tryhackme': 'tryhackme',
      '~/writeups/hackthebox': 'hackthebox', '/home/4ware1/writeups/hackthebox': 'hackthebox'
    };
    if (full[value]) return full[value];
    if (value === '.') return cwd;
    if (value === '..') return { home: 'home', writeups: 'home', tryhackme: 'writeups', hackthebox: 'writeups' }[cwd];
    if (cwd === 'home' && value === 'writeups') return 'writeups';
    if (cwd === 'writeups' && ['tryhackme', 'hackthebox'].includes(value)) return value;
    return null;
  }

  function findMachine(argument) {
    const name = argument.split('/').pop().replace(/\.md$/i, '').toLocaleLowerCase().replace(/\s+/g, '-');
    return bySlug.get(name) || machines.find((machine) => machine.title.toLocaleLowerCase().replace(/\s+/g, '-') === name);
  }

  function execute(command) {
    const [verbRaw, ...parts] = command.trim().split(/\s+/);
    const verb = (verbRaw || '').toLocaleLowerCase();
    const argument = parts.join(' ');
    if (!verb) return;
    if (verb === 'help') {
      ['Comandos disponibles:', '  ls [ruta]          listar archivos', '  cd [ruta]          cambiar carpeta', '  pwd                mostrar ruta actual', '  cat <máquina>.md   abrir writeup', '  open <máquina>     abrir writeup', '  search <término>   buscar máquinas y técnicas', '  whoami             información del autor', '  clear              limpiar terminal'].forEach((line) => terminalLine(line));
    } else if (verb === 'clear') {
      output.replaceChildren();
    } else if (verb === 'pwd') {
      terminalLine(terminalPath().replace('~', '/home/4ware1'));
    } else if (verb === 'whoami') {
      terminalLine('4ware1 · writeups de laboratorios de seguridad ofensiva');
    } else if (verb === 'ls') {
      const target = argument ? resolveDirectory(argument) : cwd;
      if (!target) terminalLine(`ls: no se encuentra '${argument}'`, 'error');
      else if (target === 'home') terminalLine('about.txt   writeups/');
      else if (target === 'writeups') terminalLine('tryhackme/   hackthebox/');
      else if (target === 'hackthebox') terminalLine('(directorio vacío)');
      else machines.forEach((machine) => terminalLine(`${machine.slug}.md`));
    } else if (verb === 'cd') {
      const target = resolveDirectory(argument);
      if (!target) terminalLine(`cd: no existe el directorio '${argument}'`, 'error');
      else { cwd = target; updatePrompt(); if (target === 'tryhackme' || target === 'hackthebox') navigate(target); }
    } else if (verb === 'cat' || verb === 'open') {
      if (!argument) terminalLine(`${verb}: indicá una máquina`, 'error');
      else if (argument === 'about.txt') { navigate('about'); terminalLine('Abriendo about.txt…', 'success'); }
      else {
        const machine = findMachine(argument);
        if (!machine) terminalLine(`${verb}: no existe '${argument}'`, 'error');
        else { revealOnNext = verb === 'cat'; navigate(`tryhackme/${machine.slug}`); terminalLine(`Abriendo ${machine.slug}.md…`, 'success'); }
      }
    } else if (verb === 'search') {
      if (!argument) terminalLine('search: indicá un término', 'error');
      else {
        const matches = machines.filter((machine) => machine.searchText.includes(argument.toLocaleLowerCase()));
        terminalLine(`${matches.length} ${matches.length === 1 ? 'resultado' : 'resultados'} para "${argument}"`);
        matches.forEach((machine) => terminalLine(`  ${machine.slug}.md`));
        query = argument;
        filter = 'all';
        navigate('tryhackme');
      }
    } else {
      terminalLine(`${verb}: comando no reconocido. Escribí help.`, 'error');
    }
  }

  document.addEventListener('click', (event) => {
    const routeButton = event.target.closest('[data-route]');
    if (routeButton) navigate(routeButton.dataset.route);
    const machineButton = event.target.closest('[data-open]');
    if (machineButton) navigate(`tryhackme/${machineButton.dataset.open}`);
    const filterButton = event.target.closest('[data-filter]');
    if (filterButton) { filter = filterButton.dataset.filter; refreshMachineList(); }
    if (event.target.closest('[data-clear-search]')) { query = ''; filter = 'all'; renderFiles('tryhackme'); document.getElementById('machine-search').focus(); }
    if (event.target.closest('[data-reveal]')) {
      document.getElementById('spoiler-gate').hidden = true;
      document.getElementById('article').hidden = false;
    }
  });

  view.addEventListener('input', (event) => {
    if (event.target.id === 'machine-search') { query = event.target.value; refreshMachineList(); }
  });

  document.getElementById('home-button').addEventListener('click', () => navigate(''));
  document.getElementById('nav-files').addEventListener('click', () => navigate('tryhackme'));
  document.getElementById('nav-about').addEventListener('click', () => navigate('about'));
  document.getElementById('dock-files').addEventListener('click', () => navigate('tryhackme'));
  document.getElementById('dock-about').addEventListener('click', () => navigate('about'));
  for (const id of ['nav-terminal', 'dock-terminal', 'sidebar-terminal']) document.getElementById(id).addEventListener('click', openTerminal);
  document.getElementById('terminal-close').addEventListener('click', closeTerminal);
  document.getElementById('terminal-form').addEventListener('submit', (event) => {
    event.preventDefault();
    const command = input.value;
    terminalLine(`${prompt.textContent} ${command}`, 'prompt-line');
    if (command.trim()) { history.push(command); historyIndex = history.length; execute(command); }
    input.value = '';
    input.focus();
  });
  input.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowUp' && historyIndex > 0) { event.preventDefault(); input.value = history[--historyIndex]; }
    if (event.key === 'ArrowDown' && historyIndex < history.length) { event.preventDefault(); input.value = history[++historyIndex] || ''; }
    if (event.key === 'Escape') closeTerminal();
  });
  document.addEventListener('keydown', (event) => {
    if (event.ctrlKey && event.key === '`') { event.preventDefault(); terminal.hidden ? openTerminal() : closeTerminal(); }
  });

  function updateClock() {
    document.getElementById('clock').textContent = new Intl.DateTimeFormat('es', { hour: '2-digit', minute: '2-digit' }).format(new Date());
  }
  updateClock();
  setInterval(updateClock, 30000);
  updatePrompt();
  terminalLine('4ware OS [portfolio interactivo]');
  terminalLine('Escribí help para ver los comandos disponibles.');
  window.addEventListener('hashchange', render);
  render();
})();
