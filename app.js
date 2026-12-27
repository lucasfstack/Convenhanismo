(() => {
  'use strict';
  const TOTAL = 56;
  const BOOKS = [
    { number: 'I', page:7, title:'A Gênese da Conveniência', chapters:[[8,'A criação da primeira desculpa'],[10,'A queda da coerência']] },
    { number: 'II', page:12, title:'Os Mandamentos Flexíveis', chapters:[[13,'As tábuas revisáveis']] },
    { number: 'III', page:15, title:'Os Provérbios da Conveniência', chapters:[[16,'Sabedoria para todos os dias']] },
    { number: 'IV', page:18, title:'O Evangelho Segundo o Guia', chapters:[[19,'O sermão da posição confortável'],[21,'A multiplicação das versões'],[22,'A parábola do espelho quebrado']] },
    { number: 'V', page:23, title:'O Livro das Desculpas', chapters:[[24,'As sete justificativas universais'],[26,'A oração da irresponsabilidade']] },
    { number: 'VI', page:27, title:'As Parábolas do Guia', chapters:[[28,'O bom oportunista'],[29,'O funcionário e o líder'],[30,'O rico de espírito seletivo']] },
    { number: 'VII', page:31, title:'As Cartas aos Seguidores', chapters:[[32,'Carta aos indignados'],[33,'Carta aos debatedores'],[34,'Carta aos influenciadores']] },
    { number: 'VIII', page:35, title:'Os Sacramentos Convenhanistas', chapters:[[36,'Os ritos fundamentais']] },
    { number: 'IX', page:38, title:'O Código de Ética Variável', chapters:[[39,'Sobre os nossos e os deles']] },
    { number: 'X', page:40, title:'Os Milagres do Convenhanismo', chapters:[[41,'A transformação da culpa'],[42,'A ressurreição da opinião'],[43,'A caminhada sobre as próprias palavras']] },
    { number: 'XI', page:44, title:'A Revelação do Supremo Guia', chapters:[[45,'As perguntas dos discípulos'],[47,'Os graus da iluminação']] },
    { number: 'XII', page:48, title:'O Apocalipse da Coerência', chapters:[[49,'Os sinais do fim'],[51,'O julgamento final']] }
  ];
  const TOC = [
    {page:1, title:'Capa'},
    {page:2, title:'Sobre a obra'},
    {page:3, title:'Sumário original'},
    {page:6, title:'Prefácio do Guia'},
    ...BOOKS.flatMap(book => [
      {page:book.page,title:`Livro ${book.number} — ${book.title}`},
      ...book.chapters.map(([page,title]) => ({page,title,sub:true,parent:book.page}))
    ]),
    {page:53,title:'Os Sete Pecados Inconvenientes'},
    {page:54,title:'O Credo Convenhanista'},
    {page:55,title:'As Bem-Aventuranças Finais'},
    {page:56,title:'Palavras Finais do Guia'}
  ];
  // Preferences are optional and local to the browser; denied storage is harmless.
  function readStorage(key) { try { return localStorage.getItem(key); } catch { return null; } }
  function writeStorage(key, value) { try { localStorage.setItem(key,String(value)); } catch {} }
  function pageNumber(value) {
    const n = Number(value);
    return Number.isInteger(n) && n >= 1 && n <= TOTAL ? n : null;
  }
  function normalize(s) { return s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase(); }
  function el(id) { return document.getElementById(id); }
  function node(tag, name, txt) {
    const e = document.createElement(tag);
    if (name) e.className = name;
    if (txt !== undefined) e.textContent = txt;
    return e;
  }
  function assetPath(page) { return `assets/pages/${String(page).padStart(2,'0')}.webp`; }
  let currentPage = pageNumber(readStorage('convenhiblia.page')) || 1;
  let readerOpen = false;
  let textMode = readStorage('convenhiblia.textMode') === 'true';
  let dark = readStorage('convenhiblia.darkReader') === 'true';
  let tocOpen = false;
  const homeView = el('home-view');
  const readerView = el('reader-view');
  const pageImage = el('page-image');
  const pageText = el('page-text');
  const pageInput = el('page-input');
  const readerScroll = el('reader-scroll');
  const search = el('toc-search');

  function createHomeContents() {
    const fragment = document.createDocumentFragment();
    for (const book of BOOKS) {
      const link = node('a','chapter-card');
      link.href = `#ler/${book.page}`;
      link.append(node('span','chapter-num',book.number));
      const title = node('span','chapter-title',book.title);
      title.append(node('span','chapter-meta',`${book.chapters.length} ${book.chapters.length === 1 ? 'capítulo' : 'capítulos'}`));
      link.append(title,node('span','arrow','→'));
      fragment.append(link);
    }
    el('home-contents').append(fragment);
  }

  function createToc() {
    const fragment = document.createDocumentFragment();
    for (const item of TOC) {
      const link = node('a',`toc-link${item.sub ? ' sub' : ''}`);
      link.href = `#ler/${item.page}`;
      link.dataset.page = String(item.page);
      link.dataset.search = normalize(item.title);
      const title = node(item.sub?'span':'strong','',item.title);
      link.append(title,node('span','toc-page',String(item.page)));
      link.addEventListener('click', () => {
        setToc(false);
        if (currentPage === item.page && readerOpen) readerScroll.scrollTop = 0;
      });
      fragment.append(link);
    }
    el('reader-contents').append(fragment);
  }

  function activeItem(page) { return TOC.reduce((active, item) => item.page <= page ? item : active, TOC[0]); }

  function refreshStart() {
    const start = el('start-reading');
    start.href = `#ler/${currentPage}`;
    start.firstChild.textContent = currentPage > 1 ? 'Continuar leitura ' : 'Ler o livro ';
  }

  function setToc(open) {
    tocOpen = open;
    readerView.classList.toggle('toc-open',open);
    el('toggle-toc').setAttribute('aria-expanded',String(open));
  }

  function updatePreferences() {
    document.body.classList.toggle('dark-reader',dark);
    el('theme-toggle').setAttribute('aria-pressed',String(dark));
    el('text-mode').setAttribute('aria-pressed',String(textMode));
    el('text-mode').title = textMode ? 'Alternar para página original' : 'Alternar para texto';
    pageImage.hidden = textMode;
    pageText.hidden = !textMode;
    el('accessible-text').hidden = textMode;
    // Only one version of the page contents is exposed to assistive technology.
  }

  function renderPage(page) {
    currentPage = page;
    writeStorage('convenhiblia.page',page);
    const active = activeItem(page);
    const content = Array.isArray(window.CONVENHIBLIA_PAGES) ? window.CONVENHIBLIA_PAGES[page - 1] : '';
    pageImage.src = assetPath(page);
    pageImage.alt = `Página ${page} da edição original`;
    pageText.textContent = content || 'O texto desta página está disponível na edição original.';
    el('accessible-text').textContent = content || '';
    el('chapter-label').textContent = active.title;
    const percent = Math.round(page * 100 / TOTAL);
    el('reading-progress').textContent = `${percent}% concluído`;
    el('progress-fill').style.width = `${percent}%`;
    pageInput.value = String(page);
    el('prev-page').disabled = page === 1;
    el('next-page').disabled = page === TOTAL;
    el('page-announcement').textContent = `Página ${page} de ${TOTAL}. ${active.title}.`;
    for (const link of el('reader-contents').querySelectorAll('a')) {
      if (Number(link.dataset.page) === active.page) link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    }
    refreshStart();
    updatePreferences();
    readerScroll.scrollTop = 0;
    // Load only adjacent pages in advance, keeping bandwidth small on mobile.
    for (const candidate of [page-1,page+1]) if (candidate >= 1 && candidate <= TOTAL) {
      const img = new Image();
      img.src = assetPath(candidate);
    }
  }

  function syncRoute() {
    const match = /^#ler(?:\/(\d+))?$/.exec(location.hash);
    const previous = readerOpen;
    if (match) {
      const requested = match[1] === undefined ? currentPage : pageNumber(match[1]);
      const page = requested || 1;
      if (!requested || match[1] === undefined) history.replaceState(null,'',`#ler/${page}`);
      readerOpen = true;
      homeView.hidden = true;
      readerView.hidden = false;
      document.body.classList.add('reader-open');
      el('home-link').removeAttribute('aria-current');
      el('reader-link').setAttribute('aria-current','page');
      renderPage(page);
      if (!previous) setToc(false);
    } else {
      readerOpen = false;
      homeView.hidden = false;
      readerView.hidden = true;
      document.body.classList.remove('reader-open');
      el('home-link').setAttribute('aria-current','page');
      el('reader-link').removeAttribute('aria-current');
      setToc(false);
      refreshStart();
      if (previous) window.scrollTo({top:0,behavior:'instant'});
    }
  }

  function go(page) {
    const valid = pageNumber(page);
    if (valid === null) { pageInput.value = String(currentPage); return; }
    if (valid !== currentPage || !readerOpen) location.hash = `#ler/${valid}`;
    else pageInput.value = String(currentPage);
  }

  el('prev-page').addEventListener('click',() => go(currentPage-1));
  el('next-page').addEventListener('click',() => go(currentPage+1));
  pageInput.addEventListener('change',() => go(pageInput.value));
  pageInput.addEventListener('keydown',e => { if (e.key === 'Enter') { e.preventDefault(); go(pageInput.value); pageInput.blur(); } });
  el('toggle-toc').addEventListener('click',() => setToc(!tocOpen));
  el('close-toc').addEventListener('click',() => {setToc(false);el('toggle-toc').focus();});
  search.addEventListener('input', () => {
    const term = normalize(search.value.trim());
    let visible = 0;
    const links = [...el('reader-contents').querySelectorAll('a')];
    for (const link of links) {
      const match = !term || link.dataset.search.includes(term);
      link.hidden = !match;
      if (match) visible++;
    }
    el('toc-empty').hidden = visible !== 0;
  });
  el('text-mode').addEventListener('click',() => {
    textMode = !textMode;
    writeStorage('convenhiblia.textMode',textMode);
    updatePreferences();
    readerScroll.scrollTop = 0;
  });
  el('theme-toggle').addEventListener('click',() => {
    dark = !dark;
    writeStorage('convenhiblia.darkReader',dark);
    updatePreferences();
  });
  pageImage.addEventListener('error', () => {
    if (pageImage.getAttribute('src') === assetPath(currentPage)) {
      pageImage.hidden = true;
      pageText.hidden = false;
      pageText.textContent = window.CONVENHIBLIA_PAGES?.[currentPage-1] || 'Página indisponível. Baixe a edição em PDF.';
    }
  });
  document.addEventListener('keydown',e => {
    if (!readerOpen || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || ['INPUT','TEXTAREA','BUTTON','SELECT'].includes(document.activeElement?.tagName)) return;
    if (e.key === 'ArrowRight') {e.preventDefault();go(currentPage+1);}
    if (e.key === 'ArrowLeft') {e.preventDefault();go(currentPage-1);}
    if (e.key === 'Escape' && tocOpen) {setToc(false);el('toggle-toc').focus();}
  });
  window.addEventListener('hashchange',syncRoute);
  createHomeContents();
  createToc();
  syncRoute();
})();
