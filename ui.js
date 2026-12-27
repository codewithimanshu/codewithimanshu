(() => {
  'use strict';
  const $ = (selector) => document.querySelector(selector);
  const drawer = $('#drawer'),
    panel = $('#panel'),
    back = $('#back');
  const projects = window.PROJECTS;
  const number = (i) => String(i).padStart(2, '0');
  const liveSlug = 'coding-agent-cookbook';
  const local =
    location.protocol === 'file:' || ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
  const demo = (slug) =>
    local ? '../' + slug + '/index.html' : 'https://codewithimanshu.github.io/' + slug + '/';
  const cookbook = demo(liveSlug);
  const contacts = [
    ['GitHub', 'https://github.com/codewithimanshu'],
    ['LinkedIn', 'https://www.linkedin.com/in/codewithimanshu'],
    ['Instagram', 'https://instagram.com/codewithimanshu'],
    ['X', 'https://x.com/codewithimanshu'],
  ];
  const spots = {
    laptop: liveSlug,
    monitor: 'ui-motion-playground',
    board: 'awesome-first-contributions',
  };
  const arrow = '<svg aria-hidden="true"><use href="#next"/></svg>';
  const external = '<svg aria-hidden="true"><use href="#ne"/></svg>';
  const date = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
  });
  const time = () => {
    $('#time').textContent = date.format(new Date());
  };
  time();
  setInterval(time, 15000);
  $('#count').textContent = number(projects.length);
  $('[data-cookbook]').href = cookbook;

  function projectRow(p) {
    return (
      '<button class="project-row" data-open="' +
      p.slug +
      '">' +
      '<span class="ordinal">' +
      number(projects.indexOf(p) + 1) +
      '</span>' +
      '<span>' +
      p.title +
      '<small>' +
      p.category +
      '</small></span>' +
      arrow +
      '</button>'
    );
  }

  function show(section) {
    const selected = projects.find((p) => p.slug === section);
    back.hidden = !selected;
    $('#label').hidden = !!selected;
    if (section === 'contact') {
      $('#label').textContent = 'Himanshu Kumar';
      panel.innerHTML =
        '<h2 id="panelTitle">Connect<span>.</span></h2>' +
        '<p>Have a bug worth turning into a lesson? Send me a short example.</p>' +
        contacts
          .map(
            ([title, url]) =>
              '<a class="connect-link" href="' +
              url +
              '" target="_blank" rel="noopener">' +
              title +
              '<small>@codewithimanshu</small>' +
              external +
              '</a>',
          )
          .join('');
    } else if (section === 'index') {
      $('#label').textContent = 'The Build Room';
      panel.innerHTML =
        '<h2 id="panelTitle">Projects<span>.</span></h2>' +
        '<h3>Try now</h3>' +
        projects
          .filter((p) => p.status === 'live')
          .map(projectRow)
          .join('') +
        (projects.some((p) => p.status === 'planned') ? '<h3>On the roadmap</h3>' : '') +
        projects
          .filter((p) => p.status === 'planned')
          .map(projectRow)
          .join('');
    } else if (selected) {
      const ready = selected.status === 'live';
      panel.innerHTML =
        '<div class="meta">' +
        number(projects.indexOf(selected) + 1) +
        ' / ' +
        selected.category +
        ' / ' +
        (ready ? 'Live' : 'Planned') +
        '</div>' +
        '<h2 id="panelTitle">' +
        selected.title +
        '<span>.</span></h2><p>' +
        selected.description +
        '</p>' +
        '<h3>' +
        (ready ? 'Try this' : 'In the plan') +
        '</h3>' +
        '<ol>' +
        selected.details.map((s) => '<li>' + s + '</li>').join('') +
        '</ol>' +
        (ready
          ? `<a class="primary" href="${demo(selected.slug)}">${selected.slug === liveSlug ? 'Launch the lesson' : 'Open demo'}${arrow}</a>
        <a class="connect-link" href="https://github.com/codewithimanshu/${selected.slug}" target="_blank" rel="noopener">View source on GitHub${external}</a>`
          : '');
    } else return;
    if (!drawer.open) drawer.showModal();
    drawer.scrollTop = 0;
    const heading = $('#panelTitle');
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
  }

  document.addEventListener('click', (event) => {
    const item = event.target.closest('[data-open], [data-spot]');
    if (item) show(item.dataset.open || spots[item.dataset.spot]);
  });
  back.addEventListener('click', () => show('index'));
  $('#close').addEventListener('click', () => drawer.close());
  drawer.addEventListener('click', (event) => {
    if (event.target === drawer && event.clientX < drawer.getBoundingClientRect().left) drawer.close();
  });
  // Support shared links into a specific lesson or the roadmap.
  function openFromHash() {
    const route = location.hash.slice(1);
    if (route) show(route);
    else if (drawer.open) drawer.close();
  }
  window.addEventListener('hashchange', openFromHash);
  openFromHash();
})();
