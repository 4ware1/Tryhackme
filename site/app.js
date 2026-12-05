(() => {
  'use strict';

  const byName = new Intl.Collator('es');
  const difficultyLabels = { Easy: 'Fácil', Medium: 'Media' };
  const machines = [...window.PORTFOLIO_DATA.machines].sort((a, b) => byName.compare(a.slug, b.slug));
  const bySlug = new Map(machines.map((machine) => [machine.slug, machine]));
  const view = document.getElementById('view');
  const terminal = document.getElementById('terminal-window');
  const terminalToggle = document.getElementById('terminal-toggle');
  const output = document.getElementById('terminal-output');
  const input = document.getElementById('terminal-input');
  const prompt = document.getElementById('terminal-prompt');
  let query = '';
  let filter = 'all';
  let cwd = 'home';
  const history = [];
  let historyIndex = 0;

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

  function setLocation(title, active) {
    document.getElementById('window-title').textContent = title;
    document.querySelectorAll('[data-location]').forEach((link) => {
      if (link.dataset.location === active) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
  }

  function machineRow(machine) {
    const difficulty = difficultyLabels[machine.difficulty] || '—';
    return `<tr>
      <th scope="row"><button class="file-button" type="button" data-open="${escapeHtml(machine.slug)}">
        <span class="file-icon" aria-hidden="true"></span>
        <span>${escapeHtml(machine.slug)}<span class="file-extension">.md</span></span>
      </button></th>
      <td class="difficulty-column">${difficulty}</td>
      <td class="topics-column">${machine.tags.map(escapeHtml).join(' · ')}</td>
    </tr>`;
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
    document.getElementById('machine-list').innerHTML = matches.map(machineRow).join('');
    document.getElementById('machine-table').hidden = matches.length === 0;
    document.getElementById('empty-results').hidden = matches.length > 0;
  }

  function renderFiles() {
    setLocation('Archivos', 'tryhackme');
    view.innerHTML = `<div class="location-bar">~/writeups/<strong>tryhackme</strong></div>
      <div class="catalog-toolbar">
        <h1>TryHackMe</h1>
        <div class="catalog-controls">
          <input class="search-field" id="machine-search" type="search" placeholder="Buscar archivos" value="${escapeHtml(query)}" aria-label="Buscar máquinas">
          <select id="difficulty-filter" class="difficulty-filter" aria-label="Filtrar por dificultad">
            <option value="all">Dificultad</option>
            <option value="Easy">Fácil</option>
            <option value="Medium">Media</option>
          </select>
        </div>
      </div>
      <table class="file-table" id="machine-table" aria-label="Fichas de TryHackMe">
        <thead><tr><th scope="col">Archivo</th><th scope="col" class="difficulty-column">Dificultad</th><th scope="col" class="topics-column">Temas</th></tr></thead>
        <tbody id="machine-list"></tbody>
      </table>
      <div class="empty-state" id="empty-results" role="status" hidden><p>Sin coincidencias.</p><button type="button" data-clear-search>Limpiar filtros</button></div>`;
    document.getElementById('difficulty-filter').value = filter;
    refreshMachineList();
  }

  function renderReader(machine) {
    setLocation('Lector', 'tryhackme');
    const difficulty = difficultyLabels[machine.difficulty];
    view.innerHTML = `<div class="location-bar">~/writeups/<a href="#/tryhackme">tryhackme</a>/<strong>${escapeHtml(machine.slug)}.md</strong></div>
      <div class="reader-view">
        <h1>${escapeHtml(machine.title)}</h1>
        <p class="reader-summary">${escapeHtml(machine.summary)}</p>
        <dl class="reader-meta">
          ${difficulty ? `<div><dt>Dificultad</dt><dd>${difficulty}</dd></div>` : ''}
          <div><dt>Temas</dt><dd>${machine.tags.map(escapeHtml).join(' · ')}</dd></div>
        </dl>
        <article id="article">
          <h2>Aprendizaje</h2>
          <p>${escapeHtml(machine.lesson)}</p>
        </article>
      </div>`;
  }

  function renderAbout() {
    setLocation('Lector', 'about');
    view.innerHTML = `<div class="location-bar">~/<strong>about.txt</strong></div>
      <div class="reader-view">
        <h1>4ware1</h1>
        <p class="reader-summary">Mis notas de laboratorios de ciberseguridad.</p>
        <p><a href="https://github.com/4ware1">Perfil en GitHub</a></p>
      </div>`;
  }

  function renderHackTheBox() {
    setLocation('Archivos', 'hackthebox');
    view.innerHTML = `<div class="location-bar">~/writeups/<strong>hackthebox</strong></div>
      <div class="reader-view">
        <h1>Hack The Box</h1>
        <p class="reader-summary">Todavía no hay writeups en esta carpeta.</p>
      </div>`;
  }

  function render() {
    const route = routeName();
    if (route === 'about') renderAbout();
    else if (route === 'hackthebox') renderHackTheBox();
    else if (route.startsWith('tryhackme/')) {
      const machine = bySlug.get(route.split('/')[1]);
      if (machine) renderReader(machine);
      else renderFiles();
    } else renderFiles();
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
    terminalToggle.setAttribute('aria-expanded', 'true');
    input.focus();
  }

  function closeTerminal() {
    terminal.hidden = true;
    terminalToggle.setAttribute('aria-expanded', 'false');
    terminalToggle.focus();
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
      ['Comandos disponibles:', '  ls [ruta]          listar archivos', '  cd [ruta]          cambiar carpeta', '  pwd                mostrar ruta actual', '  cat <máquina>.md   abrir ficha', '  open <máquina>     abrir ficha', '  search <término>   buscar máquinas y técnicas', '  whoami             información del autor', '  clear              limpiar terminal'].forEach((line) => terminalLine(line));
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
        else { navigate(`tryhackme/${machine.slug}`); terminalLine(`Abriendo ${machine.slug}.md…`, 'success'); }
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

  view.addEventListener('click', (event) => {
    const machineButton = event.target.closest('[data-open]');
    if (machineButton) navigate(`tryhackme/${machineButton.dataset.open}`);
    if (event.target.closest('[data-clear-search]')) {
      query = '';
      filter = 'all';
      renderFiles();
      document.getElementById('machine-search').focus();
    }
  });

  view.addEventListener('input', (event) => {
    if (event.target.id === 'machine-search') {
      query = event.target.value;
      refreshMachineList();
    }
  });

  view.addEventListener('change', (event) => {
    if (event.target.id === 'difficulty-filter') {
      filter = event.target.value;
      refreshMachineList();
    }
  });

  terminalToggle.addEventListener('click', () => terminal.hidden ? openTerminal() : closeTerminal());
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

  updatePrompt();
  terminalLine('Escribí help para ver los comandos.');
  window.addEventListener('hashchange', render);
  render();
})();
