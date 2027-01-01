'use strict';
(() => {
if (location.protocol === 'file:' && location.hash === '#price-editor') {
  const script = document.createElement('script');
  script.src = '[local]product-local.js';
  script.onerror = () => alert('관리용 [local]product-local.js 파일을 찾을 수 없습니다.');
  document.head.append(script);
  return;
}
const data=catalogProducts;
const $=id=>document.getElementById(id),src=i=>'assets/images/product/'+i;
const bag=new Map();
let visible=[],current;
data.forEach((e,id)=>e.id=id);
const label=id=>bag.has(id)?'✓ 담김 '+bag.get(id):'＋ 담기';
function draw(items){
 visible=items;
 $('cards').innerHTML=visible.map(e=>'<article class="'+(bag.has(e.id)?'chosen':'')+'"><button class="view" data-id="'+e.id+'" aria-label="'+e.m+' 상세 사양"><span class="photo"><img loading="lazy" alt="" src="'+src(e.a)+'"><svg width="18" height="18" viewBox="0 0 20 20" stroke="currentColor" fill="none" stroke-width="1.6"><circle cx="8" cy="8" r="6"/><path d="M13 13l5 5M5 8h6M8 5v6"/></svg></span><span class="kind">'+e.k+'</span><strong>'+e.m+'</strong><small>'+e.h+'</small></button><div class="bottom"><small>'+won(price(e.id))+'</small><button class="add" id="add'+e.id+'" data-id="'+e.id+'" aria-label="'+e.m+' '+label(e.id)+'">'+label(e.id)+'</button></div></article>').join('')||'<div class="empty">조건에 맞는 제품이 없습니다.<button class="btn" id="reset">검색 조건 초기화</button></div>'
}

$('cards').onclick=ev=>{const b=ev.target.closest('button');if(!b)return;if(b.id==='reset')return filters.reset();const id=+b.dataset.id;b.classList.contains('add')?put(id):detail(id)};
function detail(id){
 current=id;const e=data[id];$('model').textContent=e.m;
 $('spec').innerHTML='<img class="detailImg" src="'+src(e.a)+'" alt="'+e.m+'"><h3>'+e.k+'</h3><p>'+e.h+'</p>'+(e.b?'<img class="spec" alt="'+e.m+' 원본 사양표" src="'+src(e.b)+'">':'<p>카탈로그에 별도 사양표가 없는 제품입니다.</p>');
 $('prev').disabled=$('next').disabled=visible.length<2;$('put').textContent=bag.has(id)?'수량 변경':'＋ 견적에 담기';
 if(!$('detail').open)$('detail').showModal();$('detail').scrollTop=0
}
function move(n){detail(visible[(visible.indexOf(data[current])+n+visible.length)%visible.length].id)}
$('prev').onclick=()=>move(-1);$('next').onclick=()=>move(1);$('put').onclick=()=>put(current);
$('detail').onkeydown=e=>{if(e.key==='ArrowLeft')move(-1);if(e.key==='ArrowRight')move(1)};
document.querySelectorAll('.close').forEach(b=>b.onclick=()=>b.closest('dialog').close());
const preview = location.protocol === 'file:' && location.hash.startsWith('#preview=');
let rates = installationPrices.load();
if (preview) {
  const banner = document.createElement('div');
  banner.className = 'preview-note';
  banner.textContent = '단가 미리보기 · 저장 전 입력값이 적용된 견적입니다.';
  document.querySelector('header').append(banner);
  try {
    rates = JSON.parse(decodeURIComponent(location.hash.slice(9))) || {};
  } catch { rates = {}; }
}
const won = n => n == null ? '별도 상담' : n.toLocaleString('ko-KR') + '원';
function price(id) {
  const value = rates[data[id].m];
  return Number.isInteger(value) && value >= 0 && value <= 1199999999
    ? value
    : null;
}
function calculate() {
  const items = Array.from(bag, ([id, n]) => {
    const unit = price(id);
    return {id, e:data[id], n, unit, amount:unit == null ? null : unit * n};
  });
  const known = items.filter(item => item.amount != null);
  const pending = items.length - known.length;
  const supply = known.reduce((sum, item) => sum + item.amount, 0);
  const vat = Math.round(supply / 10);
  const totals = [
    ['공급가액', known.length ? won(supply) : '별도 상담'],
    ['부가세 10%', known.length ? won(vat) : '별도 상담'],
    [pending ? '단가 입력 제품 합계' : '예상 제품 합계', known.length ? won(supply + vat) : '별도 상담']
  ];
  const note = (pending ? '별도 상담 ' + pending + '종은 합계에서 제외됩니다. ' : '') +
    '설치·배선·운송 비용은 현장 확인 후 별도로 안내합니다.';
  return {items, totals, note};
}
function update(id,n) {
  if(n) bag.set(id,n); else bag.delete(id);
  $('count').textContent=bag.size;
  const button=$('add'+id);
  if(button) {
    button.textContent=label(id);
    button.setAttribute('aria-label',data[id].m+' '+label(id));
    button.closest('article').classList.toggle('chosen',bag.has(id));
  }
  $('copy').textContent='견적 복사';
}
let picking;
const limit = n => Math.min(9999, Math.max(1, Math.floor(n) || 1));
function pickAmount() {
  const n = $('pickQty').valueAsNumber;
  $('less').disabled = n <= 1;
  $('more').disabled = n >= 9999;
  $('pickAmount').textContent = !$('pickQty').validity.valid ? '1~9,999개 입력' :
    won(price(picking) == null ? null : price(picking) * n);
}
function put(id) {
  picking=id;
  const e=data[id];
  $('pickProduct').innerHTML = `<img alt="" src="${src(e.a)}"><div><strong>${e.m}</strong>
    <p class="muted">${e.k}</p><p>단가 <span id="currentPrice">${won(price(id))}</span> · 부가세 별도</p></div>`;
  $('pickQty').value=bag.get(id) || 1;
  $('confirmQty').textContent=bag.has(id) ? '수량 변경' : '견적에 담기';
  pickAmount();
  $('picker').showModal();
  $('pickQty').select();
}
$('pickQty').oninput=pickAmount;
function step(by) {
  $('pickQty').value=limit(Number($('pickQty').value)+by);
  pickAmount();
}
$('less').onclick=()=>step(-1);
$('more').onclick=()=>step(1);
$('pickForm').onsubmit=event=>{
  event.preventDefault();
  update(picking,limit($('pickQty').value));
  $('picker').close();
  if ($('detail').open) $('put').textContent='수량 변경';
};
function summary(quote) {
  $('summary').innerHTML = quote.items.length ? quote.totals.map(([key,value]) =>
    `<div><span>${key}</span><b>${value}</b></div>`).join('') + '<p class="muted">'+quote.note+'</p>' : '';
}
function rows() {
  const quote=calculate();
  $('rows').innerHTML=quote.items.map(({id,e,n,unit,amount})=>`
    <div class="line" data-id="${id}">
      <img alt="" src="${src(e.a)}">
      <div class="name"><strong>${e.m}</strong><br><small>${e.k}</small></div>
      <div class="unit"><small>단가</small>${won(unit)}</div>
      <div class="qty"><button aria-label="${e.m} 수량 감소">−</button>
        <input type="number" inputmode="numeric" min="1" step="1" max="9999" aria-label="${e.m} 수량" value="${n}">
        <button aria-label="${e.m} 수량 증가">＋</button></div>
      <div class="amount"><small>공급가액</small><b>${won(amount)}</b></div>
      <button class="del" aria-label="${e.m} 삭제">삭제</button>
    </div>`).join('') || '<p>선택한 제품이 없습니다.</p>';
  summary(quote);
  $('copy').disabled=$('print').disabled=!bag.size;
}
$('openList').onclick=()=>{rows();$('list').showModal()};
function qty(row,n) {
  const id=+row.dataset.id;
  n=limit(n);
  update(id,n);
  row.querySelector('input').value=n;
  row.querySelector('.amount b').textContent=won(price(id)==null ? null : price(id)*n);
  summary(calculate());
}
$('rows').onchange=e=>qty(e.target.closest('.line'),+e.target.value);
$('rows').oninput=e=>{
  if(e.target.value && e.target.validity.valid) qty(e.target.closest('.line'),+e.target.value);
};
$('rows').onclick=e=>{
  const button=e.target.closest('button');
  if(!button)return;
  const row=button.closest('.line'), id=+row.dataset.id;
  if(button.className==='del'){update(id,0);rows()}
  else qty(row,bag.get(id)+(button.textContent==='＋'?1:-1));
};
$('memo').oninput=()=>$('copy').textContent='견적 복사';
const title=(preview?'[단가 미리보기] ':'')+'CLEMENSound · 음향 설비 설치 견적';
$('copy').onclick=async()=>{
  const {items,totals,note}=calculate();
  const text=[title,'케이투웨이브 2026',...items.map(({e,n,unit,amount})=>
    e.m+' / '+e.k+' / '+(unit==null?'수량 '+n+' · 별도 상담':won(unit)+' × '+n+' = '+won(amount))),
    '', ...totals.map(pair=>pair.join('  ')),note,$('memo').value].join('\n');
  try{await navigator.clipboard.writeText(text)}catch{
    const t=document.createElement('textarea');
    $('rows').append(t);t.value=text;t.select();
    if(!document.execCommand('copy')){$('copy').textContent='직접 복사해 주세요';return}
    t.remove();
  }
  $('copy').textContent='복사 완료';
};
$('print').onclick=()=>{
  const {items,totals,note}=calculate();
  $('printout').innerHTML=`<h2>${title}</h2>케이투웨이브 2026 · 상담 참고용
    <table><thead><tr><th>제품</th><th>모델명</th><th>단가</th><th>수량</th><th>공급가액</th></tr></thead>
    <tbody>${items.map(({e,n,unit,amount})=>`<tr><td><img src="${src(e.a)}" alt=""></td>
    <td>${e.m}<br>${e.k}</td><td>${won(unit)}</td><td>${n}</td><td>${won(amount)}</td></tr>`).join('')}</tbody></table>
    <section>${totals.map(pair=>'<p>'+pair.join('　')+'</p>').join('')}<p>${note}</p></section><p id="printMemo"></p>`;
  $('printMemo').textContent=$('memo').value;
  $('list').close();window.print();$('list').showModal();
};
const filters=setupProductFilters(draw);
function syncPrices() {
  const next = installationPrices.load();
  if (JSON.stringify(next) === JSON.stringify(rates)) return;
  rates = next;
  filters.refresh();
  if ($('picker').open) {
    $('currentPrice').textContent = won(price(picking));
    pickAmount();
  }
  if ($('list').open) rows();
  $('copy').textContent = '견적 복사';
}
if (!preview) {
  if (location.protocol === 'file:') {
    try {
      if (!localStorage.getItem(installationPrices.key) && localStorage.getItem(installationPrices.baseKey + '.private')) {
        const migration = document.createElement('script');
        migration.src = '[local]product-local.js';
        migration.onload = syncPrices;
        document.head.append(migration);
      }
    } catch {}
  }
  window.addEventListener('storage', event => {
    if (!event.key || event.key === installationPrices.key) syncPrices();
  });
  window.addEventListener('focus', syncPrices);
  window.addEventListener('pageshow', syncPrices);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) syncPrices();
  });
}
})();
