/**
 * auth_script.js - Perbaikan Validasi Form Login & Autentikasi
 */
document.addEventListener("DOMContentLoaded", function () {
  const loginForm = document.getElementById("loginForm");

  // Master list 50 Mahasantri (Disimpan jika belum ada)
  const LIST_MAHASANTRI = [
    "Abdirahman Mustakim",
    "Abdur Rahman Hafiz",
    "Aby Zein Ahmad Al-Ghazy",
    "Achmad Ramdani",
    "Adit Aufa",
    "Adli Fathi Rayhan",
    "Adwamussyukur",
    "Dzulqornain Syaiful Haq",
    "Fadlu Rizal Haula Rosul",
    "Faiq Altafazqiilah",
    "Falaq Ibadur Rahman",
    "Farras Dahyal Afkar",
    "Farrel Syafiq Aidawan",
    "Fatir Ziada Ramadhan",
    "Gibran Farid Afif",
    "Hamid Hasbullah",
    "Hardi Firmansyah",
    "Hummam Abdul Rosyiid",
    "Ibnu Azka Hilal Arsyad",
    "Igor Rayhan Zufri",
    "Ilham Mukharifin Al-Zen",
    "Kurniawan",
    "M. Fathir Rizki",
    "Maulana Firzaki Ichwan",
    "Mochamad Rafif Saputra",
    "Muhamad Pandan Huza",
    "Muhammad Abyan Ali",
    "Muhammad Al Ayyubi Zami Ramadhan",
    "Muhammad Al Fazari",
    "Muhammad Alfatih Rianta",
    "Muhammad Axras Sulaiman",
    "Muhammad Dani Hayyatullah",
    "Muhammad Haikal Razzan",
    "Muhammad Hasan Firmawan",
    "Muhammad Ibrahim Annagiib",
    "Muhammad Iqbal Abdullah",
    "Muhammad Iqbal Jauhar Multazam",
    "Muhammad Maula Hafizh",
    "Muhammad Rasya Afkhar",
    "Muhammad Ridwan Hidayatullah",
    "Muhammad Rizqi Shalahuddin",
    "Muhammad Syafa'at Alfarij",
    "Muhammad Zakiyy Nurhidayat",
    "Rasya Rahman",
    "Ridho Budiman",
    "Rizky Ramadhan Al Faruqi",
    "Sabiq",
    "Salman Al Farisy",
    "Salman Alfarisy",
    "Sulthan Malikussaleh",
  ];

  if (!localStorage.getItem("simantri_mahasantri")) {
    const formattedList = LIST_MAHASANTRI.map((nama, idx) => ({
      id: (idx + 1).toString(),
      nama,
    }));
    localStorage.setItem("simantri_mahasantri", JSON.stringify(formattedList));
  }

  // Account database configuration
  const ACCOUNTS = {
    ibadah: {
      password: "ibadah123",
      role: "divisi_ibadah",
      name: "Divisi Ibadah",
    },
    mahasantri: {
      password: "santri123",
      role: "mahasantri",
      name: "Mahasantri",
    },
    pengasuhan: {
      password: "pengasuhan123",
      role: "pengasuhan",
      name: "Pengasuhan",
    },
  };

  // Handle Login Form Submission
  if (loginForm) {
    const usernameInputEl = document.getElementById("username");
    const passwordInputEl = document.getElementById("password");
    const usernameErr = document.getElementById("usernameErr");
    const passwordErr = document.getElementById("passwordErr");
    const togglePassword = document.getElementById("toggle-password");

    if (togglePassword) {
      togglePassword.addEventListener("click", function () {
        const isPassword = passwordInputEl.type === "password";
        passwordInputEl.type = isPassword ? "text" : "password";
        togglePassword.setAttribute(
          "aria-label",
          isPassword ? "Hide password" : "Show password",
        );
        const icon = togglePassword.querySelector("i");
        if (icon) {
          icon.classList.toggle("bi-eye", !isPassword);
          icon.classList.toggle("bi-eye-slash", isPassword);
        }
      });
    }

    usernameInputEl.addEventListener("input", function () {
      if (usernameInputEl.value.trim() !== "") {
        usernameInputEl.classList.remove("is-invalid");
        usernameErr.textContent = "";
      }
    });

    passwordInputEl.addEventListener("input", function () {
      if (passwordInputEl.value !== "") {
        passwordInputEl.classList.remove("is-invalid");
        passwordErr.textContent = "";
      }
    });

    loginForm.addEventListener("submit", function (e) {
      e.preventDefault();

      // Reset pesan error & kelas invalid sebelumnya
      usernameErr.textContent = "";
      passwordErr.textContent = "";
      usernameInputEl.classList.remove("is-invalid");
      passwordInputEl.classList.remove("is-invalid");

      const usernameValue = usernameInputEl.value.trim().toLowerCase();
      const passwordValue = passwordInputEl.value;

      let isValid = true;

      // 1. Validasi jika field kosong
      if (usernameValue === "") {
        usernameErr.textContent = "Maaf, username tidak boleh kosong";
        usernameInputEl.classList.add("is-invalid");
        isValid = false;
      }

      if (passwordValue === "") {
        passwordErr.textContent = "Maaf, password tidak boleh kosong";
        passwordInputEl.classList.add("is-invalid");
        isValid = false;
      }

      if (!isValid) return; // Hentikan eksekusi jika ada yang kosong

      // 2. Validasi kecocokan Username & Password dengan database (ACCOUNTS)
      const userAcc = ACCOUNTS[usernameValue];

      if (!userAcc || userAcc.password !== passwordValue) {
        usernameErr.textContent = "Username tidak terdaftar!";
        usernameInputEl.classList.add("is-invalid");
        passwordErr.textContent = "Password tidak sesuai!";
        passwordInputEl.classList.add("is-invalid");
        return;
      }

      // Jika Berhasil: Simpan sesi dan arahkan ke dashboard
      localStorage.setItem("simantri_role", userAcc.role);
      localStorage.setItem("simantri_user", userAcc.name);
      window.location.href = "Dashboard.html";
    });
  }

  // Initialize Page Protection & Role-based UI Filtering
  checkSessionAndPermissions();
});

/**
 * Logout System (Clear Storage and redirect)
 */
function logoutSimantri() {
  localStorage.removeItem("simantri_role");
  localStorage.removeItem("simantri_user");
  window.location.href = "Login.html";
}

/**
 * Check Login Session & Restrict Sidebar Menu by User Role
 */
function checkSessionAndPermissions() {
  const currentPath = window.location.pathname;
  const isLoginPage =
    currentPath.includes("Login") || currentPath.includes("Login.html");
  const role = localStorage.getItem("simantri_role");

  if (!isLoginPage && !role) {
    window.location.href = "Login.html";
    return;
  }

  const logoutBtns = document.querySelectorAll("a[href*='Login']");
  logoutBtns.forEach((btn) => {
    btn.addEventListener("click", function (e) {
      e.preventDefault();
      logoutSimantri();
    });
  });

  if (role && !isLoginPage) {
    const menuItems = document.querySelectorAll(".sidebar-menu-item");
    menuItems.forEach((item) => {
      const link = item.querySelector("a");
      if (!link) return;
      const href = link.getAttribute("href") || "";

      if (role === "pengasuhan") {
        if (
          href.includes("PoinWajib") ||
          href.includes("PoinSunnah") ||
          href.includes("TotalInput")
        ) {
          item.style.display = "none";
        }
      } else if (role === "mahasantri") {
        if (href.includes("PoinWajib") || href.includes("TotalInput")) {
          item.style.display = "none";
        }
      } else if (role === "divisi_ibadah") {
        if (href.includes("PoinSunnah")) {
          item.style.display = "none";
        }
      }
    });
  }
}
