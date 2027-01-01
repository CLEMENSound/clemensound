// 포트폴리오와 프로필의 탭, 사진 팝업을 초기화하기 전에 목록을 만듭니다.
(() => {
  const portfolio = Boolean(window.portfolioData);
  const folder = portfolio ? "portfolio" : "profile";
  const records = portfolio ? window.portfolioData : window.profileData;
  const eventTypes = new Map(Array.from(document.querySelectorAll("[data-event-tab]"),
    tab => [tab.textContent.trim(), tab.dataset.eventTab]));

  function element(tag, className, text = "") {
    const node = document.createElement(tag);
    if (className) node.className = className;
    String(text).split("\n").forEach((line, i) => {
      if (i) node.append(document.createElement("br"));
      node.append(line);
    });
    return node;
  }

  function gallery({ title, images }) {
    const photos = element("div", "record-photos");
    const more = element("div", "record-subphotos");
    more.setAttribute("aria-label", title + " 서브 사진");
    images.forEach((photo, i) => {
      const image = new Image();
      image.src = "assets/images/" + folder + "/" + (photo.file || photo);
      image.alt = photo.alt || (i ? title + " 사진 " + (i + 1) : title);
      const frame = i ? element("button", "record-subphoto") : element("div", "record-photo record-photo-main");
      if (i) frame.type = "button";
      frame.append(image);
      (i ? more : photos).append(frame);
    });
    if (more.childElementCount) photos.append(more);
    return photos;
  }

  function render(record) {
    const { title, work, date, location, link, images, type } = record;
    const hasPhotos = images?.length;
    const row = element("article", hasPhotos ? "record-item" : "performance-item");
    if (record.category === "설치 및 운영") row.dataset.eventType = eventTypes.get(type) || type || "other";
    const info = hasPhotos ? element("div", "record-info") : row;
    const description = element("p", portfolio ? "record-work" : "", work);
    const packageName = portfolio && record.package?.trim();
    if (packageName) {
      description.prepend(element("strong", "record-package", "[" + packageName + "]"), " ");
    }
    if (link && /^https?:\/\//i.test(link.url)) {
      const anchor = element("a", "record-link", link.label);
      anchor.href = link.url;
      anchor.target = "_blank";
      anchor.rel = "noopener noreferrer";
      anchor.style.color = "#007bff";
      description.append(element("br"), anchor);
    }
    info.append(element("h3", "", title), description);
    if (location) info.append(element("p", "record-location", location));
    if (date) info.append(element("p", "record-period", date));
    if (hasPhotos) row.append(gallery(record), info);
    return row;
  }

  const start = item => Number(String(item.date).slice(0, 6)) || 0;
  document.querySelectorAll("[data-records]").forEach(list => {
    const items = records.filter(item => !item.hidden && item.category === list.dataset.records);
    if (portfolio) items.sort((a, b) => start(b) - start(a));
    list.replaceChildren(...items.map(render));
  });
})();
