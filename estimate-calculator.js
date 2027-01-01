// 견적 계산 전용. 화면 요소나 네트워크에 접근하지 않습니다.
(() => {
  function dailyCost(labor, crew = {}) {
    return Object.entries(crew).reduce((sum, [role, n]) => sum + labor.daily[role] * n, 0);
  }

  function serviceChoices(config) {
    return Object.values(config.services).map(service => service.priceFromCrew
      ? { ...service, price: dailyCost(config.labor, service.crew) }
      : service);
  }

  function optionChoices(options) {
    return options.flatMap(option => option.types
      ? option.types.map(type => ({ ...option, name: option.name + " " + type, sharedStock: option.stock }))
      : [option]);
  }

  function quantity(service, option, requested, otherCount = 0) {
    const { stock, max } = option;
    const base = (service.equipment || []).reduce((n, entry) => {
      if (!Array.isArray(entry) || !Number.isInteger(entry[3])) return n;
      const match = stock === "main"
        ? ["prxone", "prx915"].includes(entry[2])
        : stock && entry[2] === stock;
      return match ? n + entry[3] : n;
    }, 0);
    const available = stock ? Math.max(0, (max ?? 0) - base - otherCount) : Infinity;
    const count = Math.min(available, Math.max(0, Math.trunc(requested)));
    return { base, available, count, total: base + otherCount + count };
  }

  function travel(policy, meters, outbound = null) {
    if (!Number.isSafeInteger(meters) || meters < 0) throw RangeError("Invalid trip distance");
    const excess = Math.max(0, meters - policy.freeKm * 1000);
    return { km: meters / 1000, outbound, fee: Math.round(excess * policy.perKm / 1000) };
  }

  function shiftCost(shift, hours, minutes, valid, daily, hoursPerDay) {
    const duration = hours * 60 + minutes;
    if (duration > shift.maxHours * 60) return { error: "limit" };
    if (!valid || !Number.isInteger(hours) || !Number.isInteger(minutes) ||
        hours < 0 || minutes < 0 || minutes > 59 || duration <= 0) return { error: "duration" };
    if (!(hoursPerDay > 0) || !Number.isFinite(daily) || daily <= 0) return { error: "labor" };
    return { amount: Math.round(daily * duration * shift.rate / (hoursPerDay * 60 * 100)) };
  }

  // 출장비를 제외한 견적을 보관해 문의 페이지에서 주소가 바뀌어도 다시 계산합니다.
  function calculate(config, service, selections, venue, shifts, power) {
    const items = [{ name: service.name, amount: service.price }];
    const pending = [];
    let daily = dailyCost(config.labor, service.crew);
    const allocated = new Map();
    for (const option of selections) {
      // 2단계를 생략해도 4단계의 별도 상담 항목은 유지합니다.
      if (service.skipOptions && (option.price || option.consult)) continue;
      const used = allocated.get(option.sharedStock) || 0;
      const { count } = quantity(service, option, option.count, used);
      if (option.sharedStock) allocated.set(option.sharedStock, used + count);
      if (!count) continue;
      if (!option.price) {
        pending.push(option.consult ? option.name + " 추가 " + count + option.unit + " (별도 상담)" : option.name);
        continue;
      }
      const amount = option.price * count;
      if (option.role) daily += amount;
      items.push({ name: option.name, unit: option.unit, count, amount });
    }
    if (power?.consult && !pending.includes(power.consult)) pending.push(power.consult);
    if (venue) {
      if (venue.actualCost) pending.push(venue.name + " (" + venue.actualCost + " 별도 정산)");
      else if (venue.rate) items.push({
        name: venue.name, rate: venue.rate, minimum: venue.minimum,
        amount: Math.round(service.price * venue.rate / 100)
      });
    }
    const work = shifts.map(({ shift, checked, hours, minutes, valid }) => {
      if (!checked) return null;
      const result = shiftCost(shift, hours, minutes, valid, daily, config.labor.hoursPerDay);
      const time = [hours && hours + "시간", minutes && minutes + "분"].filter(Boolean).join(" ");
      const name = shift.name + " +" + shift.rate + "%";
      if (result.error) pending.push(name + (result.error === "labor" ? " · " + time + " 별도 산정" : " 시간 확인 필요"));
      else items.push({ name: name + " · " + time, amount: result.amount });
      return { ...result, time };
    });
    if (service.excluded && !pending.includes(service.excluded)) pending.push(service.excluded);
    return { items, pending, work };
  }

  function totals(quote, trip) {
    const subtotal = quote.items.reduce((sum, item) => sum + item.amount, 0) + (trip?.fee || 0);
    const vat = Math.round(subtotal / 10);
    return { subtotal, vat, total: subtotal + vat };
  }
  window.estimateCalculator = { serviceChoices, optionChoices, quantity, travel, calculate, totals };
})();
