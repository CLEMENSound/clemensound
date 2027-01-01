'use strict';
(() => {
const data=catalogProducts;
const $=id=>document.getElementById(id),src=i=>'assets/product/'+i;
const cats=['전체','스피커','라인어레이','앰프','프로세서','마이크','브라켓','케이블','커넥터'],bag=new Map();
let category=0,visible=[],current;
data.forEach((e,id)=>e.id=id);
const tabs=cats.map((name,i)=>{
 const el=document.createElement('button');el.id='tab'+i;el.setAttribute('role','tab');el.setAttribute('aria-controls','panel');el.textContent=name;el.onclick=()=>choose(i);
 el.onkeydown=e=>{if(['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){e.preventDefault();const n=e.key==='Home'?0:e.key==='End'?cats.length-1:(i+(e.key==='ArrowLeft'?-1:1)+cats.length)%cats.length;choose(n);tabs[n].focus()}};
 $('tabs').append(el);return el
});
function filtered(){return data.filter(e=>!category||e.c===cats[category])}
function choose(i){
 category=i;tabs.forEach((t,n)=>{t.setAttribute('aria-selected',n===i);t.tabIndex=n===i?0:-1});
 $('panel').setAttribute('aria-labelledby','tab'+i);$('query').value='';
 $('type').replaceChildren(new Option('전체 유형',''),...[...new Set(filtered().map(e=>e.k.split(' · ')[0]))].map(t=>new Option(t,t)));draw()
}
const clean=s=>s.toLowerCase().replace(/[\s-]/g,'');
const label=id=>bag.has(id)?'✓ 담김 '+bag.get(id):'＋ 담기';
function draw(){
 const key=clean($('query').value);
 visible=filtered().filter(e=>(!$('type').value||e.k.split(' · ')[0]===$('type').value)&&clean([e.m,e.c,e.k,e.h].join(' ')).includes(key));
 $('heading').innerHTML=(category?cats[category]:'전체 제품')+'<b>'+visible.length+'</b>';
 $('cards').innerHTML=visible.map(e=>'<article class="'+(bag.has(e.id)?'chosen':'')+'"><button class="view" data-id="'+e.id+'" aria-label="'+e.m+' 상세 사양"><span class="photo"><img loading="lazy" alt="" src="'+src(e.a)+'"><svg width="18" height="18" viewBox="0 0 20 20" stroke="currentColor" fill="none" stroke-width="1.6"><circle cx="8" cy="8" r="6"/><path d="M13 13l5 5M5 8h6M8 5v6"/></svg></span><span class="kind">'+e.k+'</span><strong>'+e.m+'</strong><small>'+e.h+'</small></button><div class="bottom"><small>PDF '+e.p+'쪽</small><button class="add" id="add'+e.id+'" data-id="'+e.id+'" aria-label="'+e.m+' '+label(e.id)+'">'+label(e.id)+'</button></div></article>').join('')||'<div class="empty">조건에 맞는 제품이 없습니다.<button class="btn" id="reset">검색 조건 초기화</button></div>'
}
$('query').oninput=draw;$('type').onchange=draw;
$('cards').onclick=ev=>{const b=ev.target.closest('button');if(!b)return;if(b.id==='reset')return choose(category);const id=+b.dataset.id;b.classList.contains('add')?put(id):detail(id)};
function detail(id){
 current=id;const e=data[id];$('model').textContent=e.m;
 $('spec').innerHTML='<img class="detailImg" src="'+src(e.a)+'" alt="'+e.m+'"><h3>'+e.k+'</h3><p>'+e.h+'</p><p class="muted">케이투웨이브 2026 · PDF '+e.p+'쪽</p>'+(e.b?'<img class="spec" alt="'+e.m+' 원본 사양표" src="'+src(e.b)+'">':'<p>카탈로그에 별도 사양표가 없는 제품입니다.</p>');
 $('prev').disabled=$('next').disabled=visible.length<2;$('put').textContent=bag.has(id)?'선택 목록 보기':'＋ 목록에 담기';
 if(!$('detail').open)$('detail').showModal();$('detail').scrollTop=0
}
function move(n){detail(visible[(visible.indexOf(data[current])+n+visible.length)%visible.length].id)}
$('prev').onclick=()=>move(-1);$('next').onclick=()=>move(1);$('put').onclick=()=>put(current);
$('detail').onkeydown=e=>{if(e.key==='ArrowLeft')move(-1);if(e.key==='ArrowRight')move(1)};
document.querySelectorAll('.close').forEach(b=>b.onclick=()=>b.closest('dialog').close());
function update(id,n){
 if(n)bag.set(id,n);else bag.delete(id);
 $('count').textContent=bag.size;const b=$('add'+id);
 if(b){b.textContent=label(id);b.setAttribute('aria-label',data[id].m+' '+label(id));b.closest('article').classList.toggle('chosen',bag.has(id))}
 $('copy').textContent='목록 복사'
}
function put(id){
 if(bag.has(id)){if($('detail').open)$('detail').close();openList();return}
 update(id,1);if($('detail').open)$('put').textContent='선택 목록 보기'
}
function rows(){
 $('rows').innerHTML=Array.from(bag,([id,n])=>{
 const e=data[id];return '<div class="line" data-id="'+id+'"><img alt="" src="'+src(e.a)+'"><div><strong>'+e.m+'</strong><br><small>'+e.k+' · PDF '+e.p+'쪽</small></div><div class="qty"><button aria-label="'+e.m+' 수량 감소">−</button><input type="number" min="1" step="1" max="9999" aria-label="'+e.m+' 수량" value="'+n+'"><button aria-label="'+e.m+' 수량 증가">＋</button></div><button class="del" aria-label="'+e.m+' 삭제">삭제</button></div>'}).join('')||'<p>선택한 제품이 없습니다.</p>';
 $('copy').disabled=$('print').disabled=!bag.size
}
function openList(){rows();$('list').showModal()}
$('openList').onclick=openList;
function qty(row,n){const id=+row.dataset.id;n=Math.min(9999,Math.max(1,Math.floor(n)||1));update(id,n);row.querySelector('input').value=n}
$('rows').onchange=e=>qty(e.target.closest('.line'),+e.target.value);
$('rows').onclick=e=>{const b=e.target.closest('button');if(!b)return;const r=b.closest('.line'),id=+r.dataset.id;if(b.className==='del'){update(id,0);rows()}else qty(r,bag.get(id)+(b.textContent==='＋'?1:-1))};
$('memo').oninput=()=>$('copy').textContent='목록 복사';
const title='CLEMENSound · 설치용 음향 제품 선택 목록';
$('copy').onclick=async()=>{
 const text=[title,'케이투웨이브 2026',...Array.from(bag,([id,n])=>[data[id].m,data[id].k,'수량 '+n,'PDF '+data[id].p+'쪽'].join(' / ')),$('memo').value].join('\n');
 try{await navigator.clipboard.writeText(text)}catch{
 const t=document.createElement('textarea');$('rows').append(t);t.value=text;t.select();if(!document.execCommand('copy')){$('copy').textContent='직접 복사해 주세요';return}t.remove()
 }$('copy').textContent='복사 완료'
};
$('print').onclick=()=>{
 $('printout').innerHTML='<h2>'+title+'</h2>케이투웨이브 2026 · 상담 참고용<table><thead><tr><th>제품</th><th>모델명</th><th>유형</th><th>수량</th><th>PDF</th></tr></thead><tbody>'+Array.from(bag,([id,n])=>{const e=data[id];return '<tr><td><img src="'+src(e.a)+'" alt=""></td><td>'+e.m+'</td><td>'+e.k+'</td><td>'+n+'</td><td>'+e.p+'쪽</td></tr>'}).join('')+'</tbody></table><p></p>';
 $('printout').querySelector('p').textContent=$('memo').value;$('list').close();window.print();$('list').showModal()
};
choose(0);

})();
