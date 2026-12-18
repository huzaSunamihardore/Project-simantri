/**
 * poin_wajib.js - Input Poin Wajib & Pelanggaran (Divisi Ibadah)
 */
document.addEventListener("DOMContentLoaded", function () {
    const selectMhs = document.getElementById("namaMahasantri");
    const form = document.getElementById("formInputWajib");
    const checkboxes = document.querySelectorAll(".poin");
    const totalPoinText = document.getElementById("totalPoin");

    // Populate Select Dropdown
    if (selectMhs) {
        const list = JSON.parse(localStorage.getItem("simantri_mahasantri")) || [];
        selectMhs.innerHTML = '<option value="" selected disabled>-- Pilih nama --</option>';
        list.forEach((mhs) => {
            const opt = document.createElement("option");
            opt.value = mhs.id;
            opt.textContent = mhs.nama;
            selectMhs.appendChild(opt);
        });
    }

    // Live Total Calculation
    checkboxes.forEach((cb) => {
        cb.addEventListener("change", () => {
            let total = 0;
            checkboxes.forEach((c) => {
                if (c.checked) {
                    total += parseInt(c.getAttribute("data-poin") || 0);
                }
            });
            if (totalPoinText) totalPoinText.innerText = total;
        });
    });

    // Form Submit Handler
    if (form) {
        form.addEventListener("submit", function (e) {
            e.preventDefault();

            const mhsId = selectMhs ? selectMhs.value : "";
            if (!mhsId) {
                return;
            }

            let totalPoinWajib = 0;
            let daftarPelanggaran = [];

            const itemWajibMap = [
                { id: "salatSubuh", nama: "Tidak Shalat Subuh Berjamaah", waktu: "Subuh", poin: 20 },
                { id: "salatDzuhur", nama: "Tidak Shalat Dzuhur Berjamaah", waktu: "Dzuhur", poin: 10 },
                { id: "salatAshar", nama: "Tidak Shalat Ashar Berjamaah", waktu: "Ashar", poin: 10 },
                { id: "salatMaghrib", nama: "Tidak Shalat Maghrib Berjamaah", waktu: "Maghrib", poin: 10 },
                { id: "salatIsya", nama: "Tidak Shalat Isya Berjamaah", waktu: "Isya", poin: 10 },
                { id: "dzikirPagi", nama: "Tidak Dzikir Pagi", waktu: "Dzikir Pagi", poin: 10 },
                { id: "dzikirPetang", nama: "Tidak Dzikir Petang", waktu: "Dzikir Petang", poin: 10 }
            ];
            itemWajibMap.forEach((item) => {
                const el = document.getElementById(item.id);
                if (el && el.checked) {
                    totalPoinWajib += item.poin;
                } else {
                    // Unchecked obligatory worship is recorded as violation
                    daftarPelanggaran.push({
                        item: item.nama,
                        waktu: item.waktu,
                        hari: new Date().toLocaleDateString('id-ID', { weekday: 'long' })
                    });
                }
            });

            // Save to LocalStorage
            const records = JSON.parse(localStorage.getItem("simantri_records")) || {};
            if (!records[mhsId]) {
                records[mhsId] = { poinWajib: 0, poinSunnah: 0, pelanggaran: [] };
            }

            records[mhsId].poinWajib = totalPoinWajib;
            records[mhsId].pelanggaran = daftarPelanggaran;

            localStorage.setItem("simantri_records", JSON.stringify(records));

            // Redirect back to Dashboard
            window.location.href = "Dashboard.html";
        });
    }
});