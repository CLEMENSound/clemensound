'use strict';
function setupProductFilters(draw) {
  const $ = id => document.getElementById(id);
  const categories = ['전체', '라인어레이', '스피커', '앰프', '프로세서', '전원분배기', '마이크', '브라켓', '케이블', '커넥터']
    .filter(name => name === '전체' || catalogProducts.some(item => item.c === name));
  const prefix = item => item.m.split('-')[0].trim().toUpperCase();
  const clean = value => value.toLowerCase().replace(/[\s-]/g, '');
  const series = $('series');
  let category = '전체', selected = '';
  const ordered = [...catalogProducts].sort((a, b) => categories.indexOf(a.c) - categories.indexOf(b.c));
  const group = () => ordered.filter(item =>
    (category === '전체' || category === item.c) && (!selected || prefix(item) === selected));

  function refresh() {
    const key = clean($('query').value);
    const type = $('type').value;
    const items = group().filter(item =>
      (!type || item.k.split(' · ')[0] === type) &&
      clean([item.m, item.c, item.k, item.h].join(' ')).includes(key));
    const title = selected ? selected + ' 시리즈' : category === '전체' ? '전체 제품' : category;
    $('heading').textContent = title;
    const count = document.createElement('b');
    count.textContent = items.length;
    $('heading').append(count);
    draw(items);
  }
  function selectSeries(name) {
    selected = name;
    for (const b of series.children) b.setAttribute('aria-pressed', b.dataset.series === name);
    $('query').value = '';
    const types = new Set(group().map(item => item.k.split(' · ')[0]));
    $('type').replaceChildren(new Option('전체 유형', ''), ...Array.from(types, t => new Option(t, t)));
    refresh();
  }
  function choose(i) {
    category = categories[i];
    selected = '';
    tabs.forEach((tab, j) => {
      tab.setAttribute('aria-selected', i === j);
      tab.tabIndex = i === j ? 0 : -1;
    });
    $('panel').setAttribute('aria-labelledby', 'tab' + i);
    series.replaceChildren();
    series.hidden = !['스피커', '라인어레이'].includes(category);
    if (!series.hidden) {
      series.setAttribute('aria-label', category + ' 시리즈');
      for (const name of ['', ...new Set(group().map(prefix))]) {
        const b = document.createElement('button');
        b.type = 'button';
        b.textContent = name ? name + ' 시리즈' : '전체 시리즈';
        b.dataset.series = name;
        b.onclick = () => selectSeries(name);
        series.append(b);
      }
    }
    selectSeries('');
  }
  const tabs = categories.map((name, i) => {
    const tab = document.createElement('button');
    tab.id = 'tab' + i;
    tab.textContent = name;
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', 'panel');
    tab.onclick = () => choose(i);
    tab.onkeydown = event => {
      const n = categories.length;
      const next = {ArrowLeft:(i+n-1)%n, ArrowRight:(i+1)%n, Home:0, End:n-1}[event.key];
      if (!Number.isInteger(next)) return;
      event.preventDefault();
      choose(next);
      tabs[next].focus();
    };
    $('tabs').append(tab);
    return tab;
  });
  $('query').oninput = $('type').onchange = refresh;
  choose(0);
  return {refresh, reset: () => selectSeries(selected)};
}
