document.addEventListener("DOMContentLoaded", () => {
  const mahasantri = JSON.parse(
    localStorage.getItem("simantri_mahasantri") || "[]",
  );
  const records = JSON.parse(localStorage.getItem("simantri_records") || "{}");

  migrateLegacyRecords(records, mahasantri);
  renderPrayerViolations(records, mahasantri);

  const select = document.getElementById("selectMahasantri");
  if (select) {
    populateMahasantri(select, mahasantri);
    displayMahasantriTotals(records, "");
    select.addEventListener("change", () => {
      displayMahasantriTotals(records, select.value);
    });
    return;
  }

  const totals = Object.values(records).reduce(
    (result, record) => {
      result.poinWajib += toPointValue(record?.poinWajib);
      result.poinSunnah += toPointValue(record?.poinSunnah);
      return result;
    },
    { poinWajib: 0, poinSunnah: 0 },
  );
  const totalPoin = totals.poinWajib + totals.poinSunnah;

  displayTotal("totalPoin", totalPoin);
  displayTotal("poinWajib", totals.poinWajib);
  displayTotal("poinSunnah", totals.poinSunnah);
});

function toPointValue(value) {
  const points = Number(value);
  return Number.isFinite(points) ? points : 0;
}

function displayTotal(elementId, value) {
  const element = document.getElementById(elementId);
  if (element) {
    element.textContent = new Intl.NumberFormat("id-ID").format(value);
  }
}

function populateMahasantri(select, mahasantri) {
  select.innerHTML =
    '<option value="" selected disabled>-- Pilih Mahasantri --</option>';

  mahasantri
    .filter((mhs) => mhs && mhs.id != null && typeof mhs.nama === "string")
    .sort((a, b) => a.nama.localeCompare(b.nama))
    .forEach((mhs) => {
      const option = document.createElement("option");
      option.value = String(mhs.id);
      option.textContent = mhs.nama;
      select.appendChild(option);
    });
}

function displayMahasantriTotals(records, mhsId) {
  const record = records[mhsId] || {};
  const poinWajib = toPointValue(record.poinWajib);
  const poinSunnah = toPointValue(record.poinSunnah);

  displayTotal("totalPoin", poinWajib + poinSunnah);
  displayTotal("poinWajib", poinWajib);
  displayTotal("poinSunnah", poinSunnah);
}

function renderPrayerViolations(records, mahasantri) {
  const tbody = document.getElementById("daftarPelanggaran");
  if (!tbody) return;

  const namesById = new Map(
    mahasantri
      .filter((mhs) => mhs && mhs.id != null && typeof mhs.nama === "string")
      .map((mhs) => [String(mhs.id), mhs.nama]),
  );
  const violationsByMahasantri = new Map();
  Object.entries(records).forEach(([mhsId, record]) => {
    const name = namesById.get(String(mhsId));
    if (!name || !Array.isArray(record?.pelanggaran)) return;

    const violations = record.pelanggaran
      .filter(
        (violation) =>
          typeof violation?.item === "string" &&
          violation.item.startsWith("Tidak Shalat "),
      )
      .map((violation) => violation.item);

    if (violations.length > 0) {
      violationsByMahasantri.set(name, violations);
    }
  });

  const violations = [...violationsByMahasantri.entries()].sort(([nameA], [nameB]) =>
    nameA.localeCompare(nameB),
  );
  tbody.replaceChildren();

  if (violations.length === 0) {
    const row = document.createElement("tr");
    const cell = document.createElement("td");
    cell.colSpan = 3;
    cell.className = "text-center text-muted";
    cell.textContent = "Belum ada data pelanggaran shalat berjamaah.";
    row.appendChild(cell);
    tbody.appendChild(row);
    return;
  }

  violations.forEach(([name, items], index) => {
    const row = document.createElement("tr");
    [String(index + 1), name, items.join(", ")].forEach((value) => {
      const cell = document.createElement("td");
      cell.textContent = value;
      row.appendChild(cell);
    });
    tbody.appendChild(row);
  });
}

function migrateLegacyRecords(records, mahasantri) {
  let migrated = false;

  mahasantri.forEach((mhs) => {
    if (!mhs || mhs.id == null || typeof mhs.nama !== "string") return;
    const legacyRecord = records[mhs.nama];
    if (!legacyRecord || String(mhs.id) === mhs.nama) return;

    const id = String(mhs.id);
    const currentRecord = records[id] || {};
    records[id] = {
      ...legacyRecord,
      ...currentRecord,
      poinWajib:
        toPointValue(legacyRecord.poinWajib) +
        toPointValue(currentRecord.poinWajib),
      poinSunnah:
        toPointValue(legacyRecord.poinSunnah) +
        toPointValue(currentRecord.poinSunnah),
      pelanggaran: [
        ...(Array.isArray(legacyRecord.pelanggaran)
          ? legacyRecord.pelanggaran
          : []),
        ...(Array.isArray(currentRecord.pelanggaran)
          ? currentRecord.pelanggaran
          : []),
      ],
    };
    delete records[mhs.nama];
    migrated = true;
  });

  if (migrated) {
    localStorage.setItem("simantri_records", JSON.stringify(records));
  }
}
