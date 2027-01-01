(() => {
  const tables = new Map(Array.from(document.querySelectorAll("[data-equipment]"),
    table => [table.dataset.equipment, table]));
  function cell(value, tag = "span") {
    const node = document.createElement(tag);
    String(value ?? "").split("\n").forEach((line, i) => {
      if (i) node.append(document.createElement("br"));
      node.append(line);
    });
    return node;
  }
  for (const item of window.equipmentData) {
    const table = tables.get(item.category);
    if (item.hidden || !table) continue;
    const row = document.createElement("article");
    row.className = "equipment-row";
    const photo = document.createElement(item.image ? "button" : "div");
    if (item.image) {
      photo.className = "equipment-photo";
      photo.type = "button";
      const image = new Image();
      image.alt = item.alt || [item.brand, item.model].filter(Boolean).join(" ");
      image.src = "assets/images/equipment/" + item.image;
      photo.append(image);
    } else {
      photo.className = "equipment-photo equipment-photo-empty";
      photo.append(cell("사진 준비 중"));
    }
    const code = item.shared || item.stock;
    const quantity = item.shared ? window.equipmentStock[code] ?? 0 : item.quantity;
    const specs = ["sennheiser", "wattspro"].includes(code)
      ? item.specs + "\n핸드·핀 동시 사용은 합산 최대 " + window.equipmentStock[code] + "대"
      : item.specs;
    row.append(photo, cell(item.brand || "—"), cell(item.model), cell(item.usage),
      cell(specs || "—"), cell(String(quantity) + (item.unit ?? "대"), "strong"));
    table.append(row);
  }
})();
