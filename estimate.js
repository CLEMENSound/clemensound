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
  if (!window.equipmentStock) {
    panel.textContent = "장비 보유 수량을 불러올 수 없습니다. 새로고침 후 다시 시도해 주세요.";
    return;
  }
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
      if (s.group !== key) return;
      const option = new Option(s.name + " · " + (s.stockNotice || priceLabel(s)), i);
      option.disabled = Boolean(s.stockNotice);
      list.append(option);
    });
    select.append(list);
  }
  const controls = [];
  const current = () => services[select.value];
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
  const categoryMenu = byId("option-category");
  const itemMenu = byId("option-item");
  const optionGroups = new Map();
  const optionRows = [];
  function showOptionRows() {
    let showTime = false;
    for (const { row, control, key } of optionRows) {
      const active = key === itemMenu.value;
      row.hidden = !active && !control.count();
      row.classList.toggle("option-active", active);
      if (!row.hidden && control.stock === "overtime") showTime = true;
    }
    byId("estimate-base-time").hidden = !showTime;
  }
  function showCategory() {
    const entries = optionGroups.get(categoryMenu.value) || [];
    byId("option-item-field").hidden = !entries.length;
    itemMenu.replaceChildren(new Option("항목 선택", ""), ...entries.map(({ title, key }) => new Option(title, key)));
    if (entries.length === 1 && !optionRows[entries[0].key].control.apply) itemMenu.selectedIndex = 1;
    showOptionRows();
  }
  categoryMenu.onchange = showCategory;
  itemMenu.onchange = () => {
    const selected = optionRows[itemMenu.value];
    if (selected?.control.apply) {
      selected.control.apply();
      itemMenu.value = "";
      update();
      if (selected.control.guideToTravel) {
        byId("trip-search").focus({ preventScroll: true });
        byId("estimate-travel").scrollIntoView({ block: "center" });
      }
    } else showOptionRows();
  };
  function addOption({ name, price, unit, stock, max, description, role, consult, category, sharedStock, applyOnSelect, guideToTravel }) {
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
        const otherCount = sharedStock ? controls.reduce((sum, item) =>
          item.sharedStock === sharedStock && item.name !== name ? sum + item.count() : sum, 0) : 0;
        const { base, count, available, total } = calc.quantity(current(), { name, stock, max, consult }, value, otherCount);
        qty = count;
        row.querySelector("output").value = qty + unit;
        minus.disabled = qty === 0;
        plus.disabled = qty >= available;
        if (stock || consult) {
          const countUnit = unit === "채널" ? "대" : unit;
          const prefix = Number.isInteger(max) ? `최대 ${max}${countUnit} · ` : "";
          if (sharedStock) {
            const remaining = max - total;
            const status = remaining > 0 ? "추가 가능 " + remaining + "대" : "추가 불가";
            limit.textContent = "핸드·핀 합산 최대 " + max + "대 · 기본 " + base + "대 + 추가 " +
              (qty + otherCount) + "대 = 총 " + total + "대 · " + status;
          } else limit.textContent = prefix + `기본 ${base}${countUnit} + 추가 ${qty}${countUnit} = 총 ${total}${countUnit}`;
        }
      }
      minus.onclick = () => { setQty(qty - 1); update(); };
      plus.onclick = () => { setQty(qty + 1); update(); };
      controls.push({ name, price, unit, stock, max, consult, sharedStock, count: () => qty, sync: () => setQty(qty), reset: () => setQty(0) });
    } else if (applyOnSelect || guideToTravel) {
      row.className = "estimate-row";
      const title = document.createElement("span");
      title.textContent = name + (guideToTravel ? " · 출장비 기준" : " · +" + won(price));
      if (description) {
        const hint = document.createElement("small");
        hint.textContent = description;
        title.append(hint);
      }
      row.append(title);
      controls.push({ name, price, guideToTravel, count: () => qty, apply: () => { qty = 1; }, reset: () => { qty = 0; } });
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
    if (!price && !consult && !guideToTravel) {
      byId("estimate-extras").append(row);
      return;
    }
    const group = category?.trim() || "기타 옵션";
    if (!optionGroups.has(group)) {
      optionGroups.set(group, []);
      categoryMenu.add(new Option(group, group));
    }
    const key = String(optionRows.length);
    const title = name + " · " + (guideToTravel ? "출장비 계산" : consult ? "별도 상담" : won(price) + (unit ? "/" + unit : ""));
    optionGroups.get(group).push({ title, key });
    const control = controls[controls.length - 1];
    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "option-remove";
    remove.textContent = "삭제";
    remove.setAttribute("aria-label", name + " 삭제");
    remove.onclick = () => {
      control.reset();
      if (itemMenu.value === key) itemMenu.value = "";
      update();
      (byId("option-item-field").hidden ? categoryMenu : itemMenu).focus({ preventScroll: true });
    };
    (row.querySelector(".estimate-counter") || row).append(remove);
    optionRows.push({ key, row, control });
    byId("estimate-options").append(row);
  }
  calc.optionChoices(config.options).forEach(option => {
    const { name, description, role } = option;
    const price = role ? config.labor.daily[role] : option.price;
    if (!name?.trim()) return;
    if (Number.isSafeInteger(price) && price > 0) addOption({ ...option, price });
    else if (option.guideToTravel || (option.consult && option.unit)) addOption(option);
    else addOption({ name, description });
  });
  const venueSelect = byId("estimate-venues");
  const powerSelect = byId("estimate-power");
  const shiftSelect = byId("estimate-shift");
  const floorSelect = byId("venue-floor");
  const liftSelect = byId("venue-lift");
  const outdoorSelect = byId("venue-type");
  config.outdoor.forEach((entry, i) => outdoorSelect.add(new Option(entry.name + " · " + venueFee(entry), i)));
  function resetVenueDetails() {
    floorSelect.value = liftSelect.value = outdoorSelect.value = "";
  }
  venueSelect.onchange = () => { resetVenueDetails(); update(); };
  floorSelect.onchange = () => { liftSelect.value = ""; update(); };
  function selectedVenue() {
    const indoor = venueSelect.value === "indoor";
    const outdoor = venueSelect.value === "outdoor";
    const floor = floorSelect.value;
    const needsLift = indoor && (floor === "upper" || floor === "basement");
    byId("venue-indoor").hidden = !indoor;
    byId("venue-lift-field").hidden = !needsLift;
    byId("venue-outdoor").hidden = !outdoor;
    if (outdoor) return config.outdoor[outdoorSelect.value];
    if (!indoor || !floor) return;
    const entry = config.indoor[needsLift ? liftSelect.value : "ground"];
    if (!entry) return;
    const level = needsLift ? floorSelect.selectedOptions[0].text + " · " : "";
    return { ...entry, name: "실내 · " + level + entry.name };
  }
  function venueFee(venue) {
    return venue.actualCost || venue.badge || ("+" + venue.rate + "%" + (venue.minimum ? " 이상" : ""));
  }
  const powerSource = byId("power-source");
  powerSelect.onchange = () => {
    powerSource.value = "";
    update();
  };
  shiftSelect.add(new Option("해당 없음", "none"));
  config.shifts.forEach((shift, i) => {
    shiftSelect.add(new Option(shift.name + " · 인건비 +" + shift.rate + "%", i));
  });
  shiftSelect.add(new Option("조조·심야 모두 해당", "all"));
  for (const menu of [liftSelect, outdoorSelect, powerSource, shiftSelect]) menu.onchange = update;
  const shifts = config.shifts.map(shift => {
    const row = document.createElement("div");
    row.innerHTML = `
      <div class="estimate-labor" hidden>
        <div class="estimate-duration">
          <label><input type="number" min="0" step="1" inputmode="numeric" placeholder="0">시간</label>
          <label><input type="number" min="0" max="59" step="1" inputmode="numeric" placeholder="0">분</label>
        </div>
        <small aria-live="polite"></small>
      </div>`;
    const field = row.querySelector(".estimate-labor");
    const title = document.createElement("b");
    title.textContent = shift.name + " · " + shift.detail + " · +" + shift.rate + "%";
    field.prepend(title);
    const [hours, minutes] = field.querySelectorAll("input");
    hours.max = shift.maxHours;
    hours.setAttribute("aria-label", shift.name + " 시간");
    minutes.setAttribute("aria-label", shift.name + " 분");
    const hint = field.querySelector("small");
    field.oninput = update;
    byId("estimate-shifts").append(row);
    return { shift, field, hours, minutes, hint };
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
  const micPanel = byId("included-mics");
  const hand = byId("mic-hand");
  const pin = byId("mic-pin");
  const handCounts = new Map();
  const wirelessStocks = new Set(config.options.filter(o => o.types && o.stock).map(o => o.stock));
  function showIncludedMics(service, equipment) {
    const entry = equipment.find(e => Array.isArray(e) && wirelessStocks.has(e[2]) && e[3] > 0);
    micPanel.hidden = !entry;
    if (!entry) return;
    const total = entry[3];
    byId("mic-title").textContent = "기본 무선 마이크 구성 · " + total + "대";
    const wireless = config.options.find(option => option.stock === entry[2] && option.types);
    byId("mic-capacity").textContent = wireless.name + " 마이크는 기본 제공분과 추가분을 포함해 핸드와 핀을 합산하여 최대 " + wireless.max + "대까지 동시에 사용할 수 있습니다.";
    for (const menu of [hand, pin]) {
      menu.replaceChildren(...Array.from({length: total + 1}, (_, n) => new Option(n + "대", n)));
    }
    const setHand = n => {
      hand.value = String(n);
      pin.value = String(total - n);
      handCounts.set(service, n);
    };
    setHand(handCounts.get(service) ?? total);
    hand.onchange = () => { setHand(Number(hand.value)); update(); };
    pin.onchange = () => { setHand(total - Number(pin.value)); update(); };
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
    showIncludedMics(info, equipment);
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
    byId("estimate-crew").textContent = s.crewLabel || names.join(" + ") + " 엔지니어 " + people + "인";
    byId("estimate-labor-basis").textContent = "1일 " + config.labor.hoursPerDay + "시간 기준으로 해당 시간의 인건비에만 할증이 적용됩니다.";
    byId("estimate-travel").hidden = Boolean(s.onRequest);
    const activeTrip = trip?.address === address.value.trim() ? trip : null;
    const survey = !s.skipOptions && !s.onRequest && controls.some(control => control.guideToTravel && control.count());
    const guide = byId("survey-guide");
    guide.hidden = !survey;
    guide.textContent = !survey ? "" : activeTrip
      ? "사전 현장 답사 신청 · 아래 출장비가 견적에 반영되었습니다."
      : "사전 현장 답사 신청 · 행사장 주소를 검색한 뒤 이동거리를 계산해 주세요. 별도 답사비 없이 출장비만 적용됩니다.";
    byId("trip-print").textContent = s.onRequest ? "" : tripText(address.value.trim(), activeTrip);
    const venue = selectedVenue();
    const available = powerSelect.value === "available";
    byId("power-source-field").hidden = !available;
    const power = config.power[available && powerSource.value ? powerSource.value : powerSelect.value];
    const venuePolicy = byId("venue-policy");
    venuePolicy.textContent = venueSelect.value === "outdoor" ? "야외 할증은 기본 서비스 요금에만 적용됩니다. 추가 옵션과 출장비는 제외됩니다." : "";
    byId("power-policy").textContent = power.detail || "필요한 전력과 연결 조건은 상담 시 확인합니다.";
    controls.forEach(control => control.sync?.());
    // 패키지 변경으로 한쪽 수량이 줄어들면 다른 쪽의 한도와 합계도 갱신합니다.
    controls.filter(control => control.sharedStock).forEach(control => control.sync());
    showOptionRows();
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
    const result = calc.calculate(config, s,
      controls.filter(control => !control.guideToTravel).map(control => ({ ...control, count: control.count() })),
      venue,
      shifts.map(({ shift, hours, minutes }, i) => ({
        shift, checked: shiftSelect.value === "all" || shiftSelect.value === String(i),
        hours: Number(hours.value), minutes: Number(minutes.value),
        valid: hours.validity.valid && minutes.validity.valid
      })), power);
    renderShifts(result.work);
    const surcharge = result.items.find(item => item.rate && item.name === venue?.name);
    if (venue) {
      const amount = surcharge ? "할증액 +" + won(surcharge.amount) + (surcharge.minimum ? " 이상" : "") + " (부가세 별도)" : "";
      const fee = surcharge ? "기본요금 " + won(s.price) + " × " + surcharge.rate + "%" : venueFee(venue) + (venue.actualCost ? " 별도 정산" : "");
      venuePolicy.textContent = [venue.detail || venue.name, fee, amount].filter(Boolean).join(" · ");
    }
    const venueNote = !venue ? "현장 조건 미선택" : venue.badge ? venue.name + " · " + venue.badge : "";
    const micNote = micPanel.hidden ? "" : "기본 무선 마이크 · 핸드 " + hand.value + "대 / 핀 " + pin.value + "대";
    const conditions = [micNote, survey && "사전 현장 답사 신청 · 출장비 기준", [venueNote, power?.name].filter(Boolean).join(" · ")].filter(Boolean).join("\n");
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
  byId("estimate-reset").onclick = () => {
    address.value = "";
    clearTrip();
    byId("trip-manual").open = false;
    handCounts.clear();
    displayed = null;
    select.selectedIndex = Array.from(select.options).findIndex(option => !option.disabled);
    resetVenueDetails();
    venueSelect.selectedIndex = shiftSelect.selectedIndex = 0;
    powerSelect.value = "unknown";
    powerSource.value = "";
    shifts.forEach(({hours, minutes}) => {
      hours.value = "";
      minutes.value = "";
    });
    controls.forEach(item => item.reset());
    categoryMenu.value = "";
    showCategory();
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
