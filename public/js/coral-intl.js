// Enhance existing localized menu anchors and photos. They stay usable without JS.
(() => {
  const field = document.getElementById('sbg-query');
  if (field) {
    const count = document.getElementById('sbg-count');
    const empty = document.getElementById('sbg-empty');
    const normalize = (s) => s.normalize('NFKD').replace(/[\u0300-\u036f\s]/g, '').toLowerCase();
    const groups = [...document.querySelectorAll('.sbg .grp')].map((el) => ({
      el,
      label: el.querySelector('small'),
      link: document.querySelector('.sbg .anchor-row [href="#' + el.id + '"]'),
      cards: [...el.querySelectorAll('[data-terms]')].map((card) => [card, normalize(card.dataset.terms)]),
    }));
    const filter = () => {
      const q = normalize(field.value);
      let total = 0;
      for (const { el, cards, link, label } of groups) {
        let found = 0;
        for (const [card, terms] of cards) {
          card.hidden = !terms.includes(q);
          if (!card.hidden) found++;
        }
        label.textContent = String(found);
        el.hidden = link.hidden = found === 0;
        total += found;
      }
      count.textContent = String(total);
      empty.hidden = total > 0;
    };
    field.addEventListener('input', filter);
    window.addEventListener('pageshow', filter);
    filter();
    field.closest('.sbg-tools').hidden = false;
  }
  const dock = document.querySelector('.sbg-switch');
  if (dock) {
    const photos = dock.parentNode.querySelectorAll(':scope > img');
    const buttons = dock.querySelectorAll('button');
    const select = (index) => {
      photos.forEach((el, i) => { el.hidden = index !== i; });
      buttons.forEach((el, i) => el.setAttribute('aria-pressed', String(index === i)));
    };
    buttons.forEach((el, i) => el.addEventListener('click', () => select(i)));
    select(0);
    dock.hidden = false;
  }
})();
