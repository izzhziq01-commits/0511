/* LIFTOFF (Balloons), 2026: object selection. Credits and asset licensing: CREDITS.md */
(() => {
  const grid = document.getElementById('choice-grid');
  const cards = [];
  const groups = new Map();
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  // The same balloon the canvas draws, tied on in SVG. The yellow one is the button.
  const balloon = (x, y, r, light, mid, dark, id) => `
    <radialGradient id="${id}" cx=".32" cy=".28" r=".85"><stop stop-color="${light}"/><stop offset=".6" stop-color="${mid}"/><stop offset="1" stop-color="${dark}"/></radialGradient>
    <path d="M${x} ${y + r * .93}l${-r * .1} ${r * .18}h${r * .2}z" fill="${dark}"/>
    <ellipse cx="${x}" cy="${y}" rx="${r * .86}" ry="${r}" fill="url(#${id})"/>
    <ellipse cx="${x - r * .32}" cy="${y - r * .42}" rx="${r * .1}" ry="${r * .22}" fill="#fff" fill-opacity=".5" transform="rotate(24 ${x - r * .32} ${y - r * .42})"/>`;
  const bouquet = card => `<svg viewBox="0 0 200 200" aria-hidden="true">
    <path d="M34 108L100 200M166 108L100 200M52 62L100 200M150 60L100 200M100 126L100 200" stroke="#fff" stroke-opacity=".6" stroke-width="1.3"/>
    ${balloon(50, 34, 30, '#8fb4ff', '#3d63d8', '#1f358c', `c${card}b1`)}${balloon(152, 32, 30, '#ff9db8', '#e0406f', '#96204a', `c${card}b2`)}
    ${balloon(30, 82, 28, '#ffb27d', '#e2682c', '#97401a', `c${card}b3`)}${balloon(170, 82, 28, '#c79bff', '#7f3fd0', '#4c2186', `c${card}b4`)}
    <g class="press">${balloon(100, 66, 62, '#fff2b0', '#ffe16a', '#f0bd3a', `c${card}b5`)}<text x="100" y="64">Lift</text><text x="100" y="88">off</text></g></svg>`;

  function select(index, scroll = false) {
    cards.forEach((card, i) => {
      const active = i === index;
      card.element.dataset.selected = String(active);
      card.button.setAttribute('aria-pressed', String(active));
      card.play.tabIndex = active ? 0 : -1;
    });
    if (scroll) cards[index].element.scrollIntoView({ behavior: reducedMotion.matches ? 'instant' : 'smooth', block: 'nearest', inline: 'center' });
  }

  Object.entries(window.balloonMissions).sort((a, b) => a[1].liftOrder - b[1].liftOrder).forEach(([id, mission], index) => {
    if (!groups.has(mission.difficulty)) {
      const section = document.createElement('section');
      section.className = 'difficulty-group';
      section.dataset.difficulty = mission.difficulty;
      const title = document.createElement('h2');
      title.className = 'difficulty-heading';
      title.id = `heading-${mission.difficulty}`;
      title.textContent = window.balloonModes[mission.difficulty].name;
      section.setAttribute('aria-labelledby', title.id);
      const row = document.createElement('div');
      row.className = 'difficulty-cards';
      section.append(row, title);
      grid.appendChild(section);
      groups.set(mission.difficulty, row);
    }
    const element = document.createElement('article');
    element.className = 'choice-card';
    element.dataset.difficulty = mission.difficulty;
    Object.entries({ size: mission.lineupSize, ratio: mission.ratio, foot: mission.footInset, attach: mission.attachY })
      .forEach(([key, value]) => element.style.setProperty(`--${key}`, value));
    const button = document.createElement('button');
    button.className = 'card-select';
    button.type = 'button';
    // Five balloons per successful release, as in the game itself.
    const load = `${mission.goal * 5} balloons`;
    button.setAttribute('aria-label', `Select ${mission.name}, ${load}`);
    button.innerHTML = `<span class="card-art"><img src="${mission.image}" alt="${mission.alt}" width="1000" height="${Math.round(mission.ratio * 1000)}"></span><span class="card-caption"><span class="choice-name">${mission.name}</span><span class="choice-load">${load}</span></span>`;
    const play = document.createElement('a');
    play.className = 'card-play';
    play.href = `play.html?item=${encodeURIComponent(id)}&mode=${mission.difficulty}`;
    play.setAttribute('aria-label', `Lift off with ${mission.name}`);
    play.innerHTML = bouquet(index);
    element.append(button, play);
    groups.get(mission.difficulty).appendChild(element);
    cards.push({ element, button, play, name: mission.name, difficulty: window.balloonModes[mission.difficulty].name });
    button.addEventListener('click', () => select(index, true));
    button.addEventListener('keydown', event => {
      let next = index;
      if (event.key === 'ArrowRight') next = (index + 1) % cards.length;
      else if (event.key === 'ArrowLeft') next = (index + cards.length - 1) % cards.length;
      else if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = cards.length - 1;
      else return;
      event.preventDefault();
      select(next, true);
      cards[next].button.focus({ preventScroll: true });
    });
  });
  const suggested = new URLSearchParams(location.search).get('suggest');
  const orderedMissions = Object.values(window.balloonMissions).sort((a, b) => a.liftOrder - b.liftOrder);
  const suggestedIndex = orderedMissions.findIndex(mission => mission.difficulty === suggested);
  select(suggestedIndex >= 0 ? suggestedIndex : 0, suggestedIndex >= 0);
})();
