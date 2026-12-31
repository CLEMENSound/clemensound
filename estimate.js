(() => {
  const byId = id => document.getElementById(id);
  const storageKey = "clemensound.estimate";
  const panel = byId("estimate");
  const calc = window.estimateCalculator;
  const config = window.estimateConfig;
  const won = n => n.toLocaleString("ko-KR") + "원";
  function routeSummary(trip) {
    if (!trip) return "";
    return (trip.outbound == null ? "직접 입력 · " : "편도 " + trip.outbound / 1000 + "km · ") +
      "왕복 " + trip.km + "km · 출장비 " + won(trip.fee);
  }
  function tripText(destination, trip) {
    return [destination && "행사장 " + destination, routeSummary(trip)].filter(Boolean).join("\n");
  }
  function formatQuote(quote, destination, trip) {
    const { subtotal, vat, total } = calc.totals(quote, trip);
    const lines = quote.items.map(item => {
      let label = item.name;
      if (item.unit) label += " × " + item.count + item.unit;
      if (item.rate) label += " +" + item.rate + "%" + (item.minimum ? " 이상" : "");
      return [label, won(item.amount) + (item.minimum ? "부터" : "")];
    });
    const pending = [...quote.pending];
    if (trip) lines.push(["출장비 · 왕복 " + trip.km + "km", won(trip.fee)]);
    else pending.push("출장비 미계산");
    lines.push(["공급가액", won(subtotal)], ["부가세 10%", won(vat)], ["예상 합계", won(total) + "부터"]);
    const note = [quote.conditions, pending.length ? "합계 제외 · " + pending.join(", ") : ""]
      .filter(Boolean).join("\n");
    const text = ["[실시간 예상 견적]", tripText(destination, trip), ...lines.map(line => line.join("  ")), note].filter(Boolean).join("\n");
    return { lines, note, total, text };
  }
  async function lookupTrip(destination) {
    const abort = new AbortController();
    const timer = setTimeout(() => abort.abort(), 18000);
    try {
      const response = await fetch(config.travel.endpoint, {
        method:"POST", body:new URLSearchParams({ action:"estimateTrip", destination }),
        signal:abort.signal, credentials:"omit"
      });
      const data = await response.json();
      const { outbound, inbound } = data;
      if (!response.ok || data.result !== "route" ||
          ![outbound, inbound].every(n => Number.isSafeInteger(n) && n >= 0)) throw Error("거리 조회 실패");
      return { ...calc.travel(config.travel, outbound + inbound, outbound), address: destination };
    } finally {
      clearTimeout(timer);
    }
  }
  if (!panel) {
    if (location.hash !== "#estimate" || !byId("message")) return;
    let draft;
    try {
      draft = JSON.parse(sessionStorage.getItem(storageKey));
      sessionStorage.removeItem(storageKey);
    } catch { return; }
    if (!draft?.text) return;
    if (!byId("request_type").value) byId("request_type").value = draft.type;
    if (!draft.quote) {
      byId("message").value = draft.text;
      return;
    }
    const target = byId("contact-quote");
    const status = byId("contact-trip-status");
    const address = byId("address");
    byId("contact-estimate").hidden = false;
    byId("message").required = false;
    target.value = draft.text;
    address.value = draft.address || "";
    let revision = 0;
    address.addEventListener("venuechange", async event => {
      const destination = event.detail;
      const id = ++revision;
      // 새 주소를 선택하는 즉시 이전 출장비와 부가세를 제거합니다.
      target.value = formatQuote(draft.quote, destination, null).text;
      status.textContent = "새 주소의 출장비를 확인하고 있습니다.";
      try {
        const result = await lookupTrip(destination);
        if (id !== revision) return;
        target.value = formatQuote(draft.quote, destination, result).text;
        status.textContent = routeSummary(result);
      } catch {
        if (id === revision) status.textContent = "새 주소의 출장비는 예상 합계에서 제외했습니다. 상담 시 별도 안내합니다.";
      }
    });
    return;
  }

  if (!config?.services || !Array.isArray(config.options)) return;
  const services = calc.serviceChoices(config);
  if (!services.length || services.some(s => !s.onRequest && !(s.price > 0))) return;
  const mobile = document.createElement("a");
  mobile.className = "estimate-mobile";
  mobile.href = "#estimate-summary";
  panel.querySelector(".estimate-summary").id = "estimate-summary";
  panel.querySelector(".estimate-grid").before(mobile);
  const select = byId("estimate-service");
  const priceLabel = s => s.onRequest || won(s.price) + "부터";
  for (const [key, group] of Object.entries(config.groups)) {
    const list = document.createElement("optgroup");
    list.label = group.name;
    services.forEach((s, i) => {
      if (s.group === key) list.append(new Option(s.name + " · " + priceLabel(s), i));
    });
    select.append(list);
  }
  const controls = [];
  const staffing = byId("estimate-staffing");
  let activeService;
  function current() {
    const service = services[select.value];
    if (activeService !== service) {
      activeService = service;
      byId("estimate-staffing-field").hidden = !service.variants;
      staffing.replaceChildren(...(service.variants || []).map((v, i) =>
        new Option(v.name + " · " + priceLabel(v), i)));
    }
    return service.variants?.[staffing.value] || service;
  }
  const tablist = panel.querySelector('[role="tablist"]');
  const tabs = Array.from(tablist.querySelectorAll('[role="tab"]'));
  const back = byId("step-back");
  const next = byId("step-next");
  const summary = byId("estimate-summary");
  summary.tabIndex = -1;
  let step = 0;

  function availableSteps() {
    if (current().onRequest) return [0];
    return current().skipOptions ? [0, 2, 3] : [0, 1, 2, 3];
  }
  function showStep(index, navigate = false) {
    const steps = availableSteps();
    step = steps.includes(index) ? index : steps[0];
    tabs.forEach((tab, i) => {
      const active = i === step;
      tab.disabled = !steps.includes(i);
      tab.tabIndex = active ? 0 : -1;
      tab.setAttribute("aria-selected", String(active));
      byId(tab.getAttribute("aria-controls")).hidden = !active;
    });
    back.hidden = step === 0;
    next.textContent = step === steps.at(-1) ? "견적 내역 확인 ↓" :
      step === 0 && current().skipOptions ? "작업 시간 및 현장 조건 →" : "다음 단계 →";
    if (navigate) {
      tabs[step].focus({ preventScroll: true });
      tablist.scrollIntoView({block: "start", behavior: "instant"});
    }
  }
  tabs.forEach((tab, index) => {
    tab.onclick = () => showStep(index, true);
    tab.onkeydown = event => {
      const steps = availableSteps();
      const pos = steps.indexOf(index);
      const keys = {
        ArrowLeft: steps.at(pos - 1), ArrowRight: steps[(pos + 1) % steps.length],
        Home: steps[0], End: steps.at(-1)
      };
      if (!Object.hasOwn(keys, event.key)) return;
      event.preventDefault();
      showStep(keys[event.key], true);
    };
  });
  back.onclick = () => {
    const steps = availableSteps();
    showStep(steps[steps.indexOf(step) - 1], true);
  };
  next.onclick = () => {
    const following = availableSteps().find(index => index > step);
    if (following !== undefined) return showStep(following, true);
    summary.focus({preventScroll: true});
    summary.scrollTop = 0;
    summary.scrollIntoView({block: "nearest"});
  };
  function addOption({ name, price, unit, stock, max, description, role, consult }) {
    const row = document.createElement("div");
    let qty = 0;
    if (unit) {
      row.className = "estimate-row";
      const pricing = consult ? "단가 별도 상담" : `1${unit}당 ${won(price)}부터`;
      row.innerHTML = `<span>${name}<small>${pricing}</small></span>
        <div class="estimate-counter"><button type="button" aria-label="${name} 감소">−</button>
        <output aria-label="${name} 수량"></output><button type="button" aria-label="${name} 증가">+</button></div>`;
      const [minus, plus] = row.querySelectorAll("button");
      const limit = document.createElement("small");
      if (stock || consult) {
        row.classList.add("estimate-stock");
        limit.className = "estimate-limit";
        limit.id = "limit-" + controls.length;
        row.append(limit);
        plus.setAttribute("aria-describedby", limit.id);
        minus.setAttribute("aria-describedby", limit.id);
      }
      function setQty(value) {
        const { base, count, available, total } = calc.quantity(current(), { name, stock, max, consult }, value);
        qty = count;
        row.querySelector("output").value = qty + unit;
        minus.disabled = qty === 0;
        plus.disabled = qty >= available;
        if (stock || consult) {
          const countUnit = unit === "채널" ? "대" : unit;
          const prefix = stock ? `최대 ${max}${countUnit} · ` : "";
          limit.textContent = prefix + `기본 ${base}${countUnit} + 추가 ${qty}${countUnit} = 총 ${total}${countUnit}`;
        }
      }
      minus.onclick = () => { setQty(qty - 1); update(); };
      plus.onclick = () => { setQty(qty + 1); update(); };
      controls.push({ name, price, unit, stock, max, consult, count: () => qty, sync: () => setQty(qty), reset: () => setQty(0) });
    } else {
      const label = document.createElement("label");
      const box = document.createElement("input");
      box.type = "checkbox";
      const text = document.createElement("span");
      text.textContent = name;
      if (description?.trim()) {
        const hint = document.createElement("small");
        hint.textContent = description;
        text.append(hint);
      }
      label.append(box, text);
      if (price) {
        const amount = document.createElement("small");
        amount.textContent = "+" + won(price) + "부터";
        label.append(amount);
      }
      row.append(label);
      box.onchange = update;
      controls.push({ name, price, role, count: () => Number(box.checked), reset: () => { box.checked = false; } });
    }
    byId(price || consult ? "estimate-options" : "estimate-extras").append(row);
  }
  config.options.forEach(option => {
    const { name, description, role } = option;
    const price = role ? config.labor.daily[role] : option.price;
    if (!name?.trim()) return;
    if (Number.isSafeInteger(price) && price > 0) addOption({ ...option, price });
    else if (option.consult && option.unit) addOption(option);
    else addOption({ name, description });
  });
  const venues = config.outdoor.map((venue, i) => {
    const label = document.createElement("label");
    label.innerHTML = '<input type="radio" name="estimate-venue"><span></span><b></b>';
    const radio = label.querySelector("input");
    radio.checked = i === 0;
    radio.onchange = update;
    label.querySelector("span").textContent = venue.name;
    const detail = document.createElement("small");
    detail.textContent = venue.detail;
    label.querySelector("span").append(detail);
    label.querySelector("b").textContent = venue.actualCost || venue.badge || ("+" + venue.rate + "%" + (venue.minimum ? " 이상" : ""));
    byId("estimate-venues").append(label);
    const badge = label.querySelector("b");
    return { venue, radio, badge, original: badge.textContent };
  });
  const powerOptions = config.power || [
    { name: "전원 사용 여부 미확인" }, { name: "배전반 사용 가능" },
    { name: "벽면 콘센트 사용 가능" }, { name: "배전반과 벽면 콘센트 모두 사용 가능" },
    { name: "현장 전원 사용 불가", consult: "발전기" },
  ];
  const powerChoices = powerOptions.map((power, index) => {
    const label = document.createElement("label");
    const radio = document.createElement("input");
    radio.type = "radio";
    radio.name = "estimate-power";
    radio.checked = index === 0;
    radio.onchange = update;
    const title = document.createElement("span");
    title.textContent = power.name;
    if (power.detail) {
      const detail = document.createElement("small");
      detail.textContent = power.detail;
      title.append(detail);
    }
    label.append(radio, title);
    byId("estimate-power").append(label);
    return { power, radio };
  });
  const shifts = config.shifts.map(shift => {
    const row = document.createElement("div");
    row.innerHTML = `<label><input type="checkbox"><span></span><b>인건비 +${shift.rate}%</b></label>
      <div class="estimate-labor" hidden>
        <div class="estimate-duration">
          <label><input type="number" min="0" step="1" inputmode="numeric" placeholder="0">시간</label>
          <label><input type="number" min="0" max="59" step="1" inputmode="numeric" placeholder="0">분</label>
        </div>
        <small aria-live="polite"></small>
      </div>`;
    const title = row.querySelector("span");
    title.textContent = shift.name;
    const detail = document.createElement("small");
    detail.textContent = shift.detail;
    title.append(detail);
    const box = row.querySelector("input");
    const field = row.querySelector(".estimate-labor");
    const [hours, minutes] = field.querySelectorAll("input");
    hours.max = shift.maxHours;
    hours.setAttribute("aria-label", shift.name + " 작업 시간");
    minutes.setAttribute("aria-label", shift.name + " 작업 분");
    const hint = field.querySelector("small");
    box.onchange = update;
    field.oninput = update;
    byId("estimate-shifts").append(row);
    return { shift, box, field, hours, minutes, hint };
  });
  function renderShifts(results) {
    shifts.forEach(({ field, hint, shift }, i) => {
      const result = results[i];
      field.hidden = !result;
      if (!result) return;
      const errors = {
        limit: "해당 시간대는 하루 최대 " + shift.maxHours + "시간입니다.",
        duration: "작업 시간을 입력해 주세요. 분은 0~59 사이로 입력합니다.",
        labor: "입력한 시간에 대한 할증액은 상담 후 안내합니다."
      };
      hint.textContent = result.error ? errors[result.error] :
        result.time + " 할증액  +" + won(result.amount) + " (부가세 별도)";
    });
  }
  let displayed;
  function showService(info) {
    if (displayed === info) return;
    displayed = info;
    const group = config.groups[info.group];
    byId("estimate-category").textContent = group.name;
    byId("estimate-intro").textContent = group.intro || "";
    byId("estimate-intro").hidden = !group.intro;
    byId("estimate-name").textContent = info.name;
    byId("estimate-english").textContent = info.english + "  |  " + priceLabel(info);
    byId("estimate-heading").textContent = info.heading;
    byId("estimate-description").textContent = info.description;
    byId("estimate-note").textContent = info.note || "";
    byId("estimate-note").hidden = !info.note;
    function item(tag, text) {
      const el = document.createElement(tag);
      el.textContent = text;
      return el;
    }
    byId("estimate-tags").replaceChildren(...(info.tags || []).map(tag => item("span", tag)));
    const kit = byId("estimate-kit");
    const equipment = info.equipment || [];
    kit.hidden = !equipment.length;
    kit.querySelector("dl").replaceChildren(...equipment.map(entry => {
      const [label, value, stock, count] = Array.isArray(entry) ? entry : [entry, "포함"];
      const row = document.createElement("div");
      const detail = stock ? (value ? value + " × " + count : count + "대") : value;
      row.append(item("dt", label), item("dd", detail));
      return row;
    }));

    showPhotos(info);
  }

  function showPhotos(info) {
    const photo = byId("estimate-photo");
    const thumbs = byId("estimate-thumbs");
    photo.dispatchEvent(new Event("previewreset"));
    photo.replaceChildren();
    thumbs.replaceChildren();
    photo.hidden = thumbs.hidden = true;
    const entries = info.photos?.length ? info.photos : info.photo ? [info] : [];
    const slides = [];
    let index = 0;
    const gallery = {
      get count() { return slides.length; },
      get index() { return index; },
      move(delta) { selectPhoto(index + delta); }
    };
    photo.previewGallery = gallery;
    function selectPhoto(position) {
      if (photo.previewGallery !== gallery) return;
      thumbs.hidden = slides.length < 2;
      if (!slides.length) {
        photo.hidden = true;
        photo.replaceChildren();
        photo.dispatchEvent(new Event("previewreset"));
        return;
      }
      index = (position + slides.length) % slides.length;
      const { image, button } = slides[index];
      photo.replaceChildren(image.cloneNode());
      photo.setAttribute("aria-label", image.alt + " 크게 보기");
      photo.hidden = false;
      slides.forEach((slide, i) => slide.button.setAttribute("aria-pressed", String(i === index)));
      if (!thumbs.hidden) {
        thumbs.scrollLeft = button.offsetLeft - (thumbs.clientWidth - button.offsetWidth) / 2;
      }
      photo.dispatchEvent(new Event("previewchange"));
    }
    entries.forEach((entry, i) => {
      const { photo: file, alt } = typeof entry === "string" ? { photo: entry } : entry;
      if (!file?.trim()) return;
      const image = new Image();
      image.alt = alt || info.name + " 사진 " + (i + 1);
      const button = document.createElement("button");
      button.type = "button";
      button.setAttribute("aria-label", image.alt + " 선택");
      button.append(image);
      thumbs.append(button);
      const slide = { image, button };
      slides.push(slide);
      button.onclick = () => selectPhoto(slides.indexOf(slide));
      image.onerror = () => {
        if (photo.previewGallery !== gallery) return;
        const failed = slides.indexOf(slide);
        if (failed < 0) return;
        slides.splice(failed, 1);
        button.remove();
        selectPhoto(failed < index ? index - 1 : index);
      };
      image.src = "assets/images/estimate/" + file;
    });
    selectPhoto(0);
  }
  const address = byId("trip-address");
  const manual = byId("trip-km");
  const calculate = byId("trip-calc");
  const status = byId("trip-status");
  const policy = config.travel;
  let trip = null;
  let sequence = 0;
  byId("trip-rule").textContent = "서울 금천구 독산로22길 35-14 출발 · 왕복 " + policy.freeKm +
    "km 무료 · 초과 1km당 " + won(policy.perKm) + " (부가세 별도)";
  function clearTrip() {
    sequence++;
    trip = null;
    manual.value = "";
    status.textContent = "";
    calculate.disabled = false;
  }
  let quote = null;
  function setTrip(value) {
    trip = value;
    status.textContent = routeSummary(trip);
    update();
  }
  address.oninput = () => { clearTrip(); update(); };
  function openTripSearch() {
    if (!window.kakao?.Postcode) {
      status.textContent = "주소 검색을 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.";
      address.focus();
      return;
    }
    new window.kakao.Postcode({ oncomplete(data) {
      address.value = data.roadAddress || data.jibunAddress || data.address;
      address.oninput();
      calculate.focus();
    }}).open();
  }
  byId("trip-search").onclick = openTripSearch;
  address.onclick = openTripSearch;
  address.onkeydown = event => {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    if (!event.repeat) openTripSearch();
  };
  manual.oninput = () => {
    sequence++;
    calculate.disabled = false;
    trip = null;
    if (!manual.validity.valid || !Number.isSafeInteger(Math.round(manual.valueAsNumber * 1000))) {
      status.textContent = "왕복 거리를 km 단위로 입력해 주세요.";
      update();
      return;
    }
    setTrip({ ...calc.travel(policy, Math.round(manual.valueAsNumber * 1000)), address: address.value.trim() });
  };
  calculate.onclick = async () => {
    const destination = address.value.trim();
    if (!destination) {
      status.textContent = "자동 계산은 행사장 주소 검색 후 이용할 수 있습니다. " + routeSummary(trip);
      address.focus();
      return;
    }
    const id = ++sequence;
    calculate.disabled = true;
    status.textContent = "자동차 이동거리를 확인하고 있습니다.";
    try {
      const result = await lookupTrip(destination);
      if (sequence !== id || destination !== address.value.trim()) return;
      manual.value = "";
      setTrip(result);
      byId("trip-manual").open = false;
    } catch {
      if (sequence !== id) return;
      status.textContent = trip
        ? "조회 실패 · 기존 값을 유지합니다. " + routeSummary(trip)
        : "거리를 확인하지 못했습니다. 주소를 확인하거나 왕복 거리를 직접 입력해 주세요. 미입력 시 출장비는 별도 안내합니다.";
      byId("trip-manual").open = true;
    } finally {
      if (sequence === id) calculate.disabled = false;
    }
  };

  function update() {
    const s = current();
    showService(s);
    const crew = s.crew || {};
    const people = Object.values(crew).reduce((a,b) => a+b, 0);
    byId("estimate-base-time").textContent = "기본 작업 " + config.labor.hoursPerDay + "시간(공연 시간 제외, 휴게시간 포함)을 초과한 시간만 ‘시간 연장’에서 선택하세요.";
    const roles = { main: "음향", rf: "RF", assistant: "보조" };
    const names = Object.keys(roles).filter(key => crew[key] > 0).map(key => roles[key]);
    byId("estimate-crew").textContent = names.join(" + ") + " 엔지니어 " + people + "인";
    byId("estimate-labor-basis").textContent = "1일 " + config.labor.hoursPerDay + "시간 기준으로 해당 시간의 인건비에만 할증이 적용됩니다.";
    byId("estimate-travel").hidden = Boolean(s.onRequest);
    const activeTrip = trip?.address === address.value.trim() ? trip : null;
    byId("trip-print").textContent = s.onRequest ? "" : tripText(address.value.trim(), activeTrip);
    byId("venue-policy").textContent = s.outdoorPricing
      ? "야외 할증은 기본 패키지 금액에만 적용합니다. 특수 야외는 최소 30%로 계산합니다."
      : "이 서비스는 야외 할증을 자동으로 더하지 않습니다. 현장 조건에 따른 추가 비용은 상담 시 확인합니다.";
    for (const { venue, badge, original } of venues) {
      badge.textContent = venue.rate && !s.outdoorPricing ? "별도 확인" : original;
    }
    controls.forEach(control => control.sync?.());
    const byConsultation = Boolean(s.onRequest);
    showStep(step);
    byId("estimate-disclaimer").hidden = byConsultation;
    byId("estimate-contact").textContent = byConsultation ? "답사 및 상담 문의하기" : "이 견적으로 문의하기";
    if (byConsultation) {
      quote = null;
      mobile.textContent = s.onRequest + "　↓";
      const title = document.createElement("p");
      title.textContent = s.name;
      const status = document.createElement("strong");
      status.textContent = s.onRequest;
      const explanation = document.createElement("p");
      explanation.textContent = s.note;
      byId("estimate-result").replaceChildren(title, status, explanation);
      return [s.name, s.onRequest, "현장 답사 및 상담을 요청합니다."].join("\n");
    }
    const power = powerChoices.find(entry => entry.radio.checked)?.power;
    const venue = venues.find(entry => entry.radio.checked)?.venue;
    const result = calc.calculate(config, s,
      controls.map(control => ({ ...control, count: control.count() })),
      venue,
      shifts.map(({ shift, box, hours, minutes }) => ({
        shift, checked: box.checked, hours: Number(hours.value), minutes: Number(minutes.value),
        valid: hours.validity.valid && minutes.validity.valid
      })), power);
    renderShifts(result.work);
    const conditions = [venue?.badge && venue.name, power?.name].filter(Boolean).join(" · ");
    quote = { items: result.items, pending: result.pending, conditions };
    const { lines, note, total, text } = formatQuote(quote, address.value.trim(), activeTrip);
    mobile.textContent = "예상 합계　" + won(total) + "부터　↓";
    const rows = lines.map(([label, value]) => {
      const row = document.createElement("div");
      row.className = "estimate-row";
      const title = document.createElement("span");
      title.textContent = label;
      const price = document.createElement("b");
      price.textContent = value;
      row.append(title, price);
      return row;
    });
    if (note) {
      const paragraph = document.createElement("p");
      paragraph.textContent = note;
      rows.push(paragraph);
    }
    byId("estimate-result").replaceChildren(...rows);
    return text;
  }
  select.onchange = update;
  staffing.onchange = update;
  byId("estimate-reset").onclick = () => {
    address.value = "";
    clearTrip();
    byId("trip-manual").open = false;
    select.selectedIndex = 0;
    venues[0].radio.checked = true;
    if (powerChoices.length) powerChoices[0].radio.checked = true;
    shifts.forEach(({box, hours, minutes}) => {
      box.checked = false;
      hours.value = "";
      minutes.value = "";
    });
    controls.forEach(item => item.reset());
    step = 0;
    update();
    showStep(0, true);
  };
  byId("estimate-print").onclick = () => window.print();
  byId("estimate-contact").onclick = event => {
    const text = update();
    const type = current().requestType;
    try {
      sessionStorage.setItem(storageKey, JSON.stringify({ text, type, quote, address: current().onRequest ? "" : address.value.trim() }));
    } catch {
      if (window.prompt("자동 입력이 제한되어 있습니다. 견적을 복사해 문의 내용에 붙여 넣어 주세요.", text) === null) event.preventDefault();
    }
  };
  update();
  panel.hidden = false;
  window.addEventListener("pageshow", update);
})();
