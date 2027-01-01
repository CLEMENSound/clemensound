'use strict';
(() => {
  const $ = id => document.getElementById(id);
  const storageKey = 'clemensound.installation.priceDraft.v1';
  const won = n => n.toLocaleString('ko-KR');
  const rates = {...productRates};
  const status = text => { $('notice').textContent = text; };
  let dirty = false;
  const count = () => {
    const priced = catalogProducts.filter(e => Number.isInteger(rates[e.m])).length;
    $('progress').textContent = '단가 입력 ' + priced + ' / ' + catalogProducts.length + '종';
  };
  const filters = setupProductFilters(items => {
    $('cards').innerHTML = items.map(e => `
      <label class="rate">
        <img loading="lazy" src="assets/images/product/${e.a}" alt="">
        <span><strong>${e.m}</strong><small>${e.k}</small></span>
        <span class="price-field"><input type="text" inputmode="numeric" autocomplete="off"
          aria-label="${e.m} 공급가" placeholder="별도 상담" data-model="${e.m}"
          value="${rates[e.m] == null ? '' : won(rates[e.m])}">원</span>
      </label>`).join('') || '<p>조건에 맞는 제품이 없습니다.</p>';
  });
  function changed() {
    count();
    dirty = true;
    try {
      localStorage.setItem(storageKey, JSON.stringify(rates));
      status('이 브라우저에 임시 저장했습니다. 견적에 적용하려면 단가표를 저장하세요.');
    } catch {
      status('브라우저 임시 저장을 사용할 수 없습니다. 창을 닫기 전에 단가표를 저장하세요.');
    }
  }
  $('cards').oninput = event => {
    const field = event.target;
    const model = field.dataset.model;
    const raw = field.value.replace(/[,\s원]/g, '');
    if (!/^\d{0,9}$/.test(raw)) {
      field.value = rates[model] ?? '';
      status('한 제품의 공급가는 9자리 이내의 정수로 입력하세요.');
      return;
    }
    if (!raw) delete rates[model];
    else rates[model] = Number(raw);
    changed();
  };
  $('cards').onfocusin = event => {
    const input = event.target;
    input.value = input.value.replaceAll(',', '');
    input.select();
  };
  $('cards').onfocusout = event => {
    const input = event.target;
    if (input.value) input.value = won(Number(input.value));
  };
  try {
    const draft = JSON.parse(localStorage.getItem(storageKey));
    if (draft && JSON.stringify(draft) !== JSON.stringify(rates)) {
      $('restore').hidden = false;
      $('restore').onclick = () => {
        if (dirty && !confirm('현재 입력을 이전 임시 입력값으로 교체할까요?')) return;
        for (const {m} of catalogProducts) {
          if (Number.isInteger(draft[m]) && draft[m] >= 0 && draft[m] <= 999999999) rates[m] = draft[m];
          else delete rates[m];
        }
        $('restore').hidden = true;
        filters.refresh();
        changed();
      };
    }
  } catch {}
  count();
  $('preview').onclick = () => {
    const url = new URL('product.html', location.href);
    url.hash = 'preview=' + encodeURIComponent(JSON.stringify(rates));
    window.open(url.href, '_blank', 'noopener');
  };
  $('save').onclick = async () => {
    const fileName = 'product-rates.js';
    const text = '// 판매 공급가 (원) · product-price.html에서 편집\nconst productRates = ' +
      JSON.stringify(rates, null, 2) + ';\n';
    if (window.showSaveFilePicker) {
      try {
        const file = await window.showSaveFilePicker({suggestedName: fileName});
        if (file.name !== fileName) {
          status('다른 파일은 변경하지 않았습니다. product-rates.js 파일을 선택하세요.');
          return;
        }
        const stream = await file.createWritable();
        await stream.write(text);
        await stream.close();
        dirty = false;
        $('restore').hidden = true;
        status('단가표를 저장했습니다. 같은 폴더의 product.html을 새로고침하세요.');
        return;
      } catch (error) {
        if (error.name === 'AbortError') return;
      }
    }
    const link = document.createElement('a');
    link.download = fileName;
    link.href = URL.createObjectURL(new Blob([text], {type:'text/javascript'}));
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 30000);
    status('다운로드한 파일로 홈페이지 폴더의 product-rates.js를 교체하세요.');
  };
})();
