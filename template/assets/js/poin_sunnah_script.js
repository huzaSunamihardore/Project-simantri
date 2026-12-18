const programSunnahItems = [
  { id: "sholatTahajud", label: "Sholat Tahajud", max: 7, bobot: 20 },
  { id: "sholatDhuha", label: "Sholat Dhuha", max: 7, bobot: 15 },
  { id: "sholatSyuruq", label: "Sholat Syuruq", max: 7, bobot: 10 },
  { id: "sholatRawatib", label: "Sholat Sunnah Rawatib", max: 63, bobot: 5 },
  { id: "kajianMalam", label: "Kajian Malam", max: 3, bobot: 10 },
  { id: "kerjaBakti", label: "Kerja Bakti", max: 1, bobot: 10 },
  { id: "mentoring", label: "Mentoring", max: 1, bobot: 10 },
  { id: "puasaSunnah", label: "Puasa Sunnah", max: 2, bobot: 25 },
];

document.addEventListener("DOMContentLoaded", () => {
  populateMahasantriDropdown();
  renderSunnahInputs();

  const form = document.getElementById("formInputSunnah");
  if (form) {
    form.addEventListener("submit", saveSunnahPoints);
  }
});

function populateMahasantriDropdown() {
  const select = document.getElementById("namaMahasantri");
  if (!select) return;

  const mahasantri = JSON.parse(
    localStorage.getItem("simantri_mahasantri") || "[]",
  );
  select.innerHTML =
    '<option value="" selected disabled>-- Pilih Nama Mahasantri --</option>';

  if (!Array.isArray(mahasantri)) {
    console.error("Data mahasantri di LocalStorage tidak valid.");
    return;
  }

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

function renderSunnahInputs() {
  const container = document.getElementById("sunnahListContainer");
  if (!container) return;

  container.replaceChildren();
  programSunnahItems.forEach((item) => {
    const row = document.createElement("div");
    row.className = "sunnah-item";
    row.innerHTML = `
      <span class="fw-semibold text-dark">${item.label}</span>
      <div class="input-limit-box">
        <input
          type="number"
          id="${item.id}"
          min="0"
          max="${item.max}"
          step="1"
          value="0"
          class="sunnah-input"
          data-bobot="${item.bobot}"
        >
        <span class="limit-text">/ ${item.max}</span>
      </div>
    `;
    container.appendChild(row);
  });

  document.querySelectorAll(".sunnah-input").forEach((input) => {
    input.addEventListener("input", updateSunnahTotal);
  });

  const fillButton = document.getElementById("btnIsiPenuh");
  if (fillButton) {
    fillButton.addEventListener("click", () => {
      document.querySelectorAll(".sunnah-input").forEach((input) => {
        input.value = input.max;
      });
      updateSunnahTotal();
    });
  }
}

function updateSunnahTotal() {
  const total = [...document.querySelectorAll(".sunnah-input")].reduce(
    (sum, input) => {
      const max = Number(input.max);
      const value = Number(input.value);
      const boundedValue = Math.min(
        Number.isFinite(value) ? Math.max(Math.trunc(value), 0) : 0,
        max,
      );
      input.value = String(boundedValue);
      return sum + boundedValue * Number(input.dataset.bobot);
    },
    0,
  );

  const totalElement = document.getElementById("totalPoin");
  if (totalElement) {
    totalElement.textContent = `${total} Poin`;
  }
  return total;
}

function saveSunnahPoints(event) {
  event.preventDefault();

  const select = document.getElementById("namaMahasantri");
  const mhsId = select?.value;
  if (!mhsId) {
    return;
  }

  const totalPoin = updateSunnahTotal();
  const records = JSON.parse(localStorage.getItem("simantri_records") || "{}");
  const currentRecord = records[mhsId] || {};
  records[mhsId] = {
    ...currentRecord,
    poinWajib: Number(currentRecord.poinWajib) || 0,
    poinSunnah: totalPoin,
    pelanggaran: Array.isArray(currentRecord.pelanggaran)
      ? currentRecord.pelanggaran
      : [],
  };
  localStorage.setItem("simantri_records", JSON.stringify(records));

  window.location.href = "Dashboard.html";
}
