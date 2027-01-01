'use strict';
// 견적에서 읽는 값은 부가세 별도 판매가입니다.
const installationPrices = (() => {
  const baseKey = 'clemensound.installation.sales:' + new URL('product.html', location.href).pathname;
  const key = baseKey + '.v3';
  function load() {
    if (location.protocol === 'file:') {
      try {
        const saved = JSON.parse(localStorage.getItem(key));
        if (saved && typeof saved === 'object' && !Array.isArray(saved)) return saved;
      } catch {}
    }
    return typeof productRatesAreFinal !== 'undefined' && productRatesAreFinal ? productRates : {};
  }
  return {baseKey, key, load};
})();
