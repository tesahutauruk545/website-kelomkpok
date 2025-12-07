// Global variables
let currentUser = null;

// Utility functions
function showPage(pageId) {
  document.querySelectorAll('.page').forEach(page => page.classList.add('hidden'));
  document.getElementById(pageId).classList.remove('hidden');
}

function updateNavActive(target) {
  document.querySelectorAll('.nav-link').forEach(link => link.classList.remove('active'));
  document.querySelector(`[data-target="${target}"]`).classList.add('active');
}

// Check login status on load
window.addEventListener('load', () => {
  // Hide splash after a short delay
  setTimeout(() => {
    const splash = document.getElementById('splash');
    splash.style.opacity = 0;
    setTimeout(() => splash.style.display = 'none', 400);
  }, 1000);

  // Always show home page since no login required
  showPage('home');
  updateNavActive('home');

  // Navigation
  document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const target = link.getAttribute('data-target');
      if (target) {
        showPage(target);
        updateNavActive(target);
      }
    });
  });

  // Profile save
  document.getElementById('saveProfile').addEventListener('click', () => {
    const name = document.getElementById('profileName').value.trim();
    const height = document.getElementById('profileHeight').value;
    const desiredWeight = document.getElementById('profileDesiredWeight').value;
    const email = document.getElementById('profileEmail').value.trim();
    if (currentUser) {
      currentUser.name = name;
      currentUser.height = height;
      currentUser.desiredWeight = desiredWeight;
      currentUser.email = email;
      localStorage.setItem('wmass_user', JSON.stringify(currentUser));
      document.getElementById('successModal').style.display = 'flex';
      document.getElementById('successTitle').textContent = 'Profil Disimpan';
      document.getElementById('successMessage').textContent = 'Data profil Anda telah berhasil disimpan.';
    }
  });

  // Close success modal
  document.getElementById('successOkBtn').addEventListener('click', () => {
    document.getElementById('successModal').style.display = 'none';
  });

  // Load profile data
  if (currentUser) {
    document.getElementById('profileName').value = currentUser.name || '';
    document.getElementById('profileHeight').value = currentUser.height || '';
    document.getElementById('profileDesiredWeight').value = currentUser.desiredWeight || '';
    document.getElementById('profileEmail').value = currentUser.email || '';
  }

  // Weight tracking functionality
  let users = JSON.parse(localStorage.getItem("users") || "[]");
  let currentUserId = null;

  // REGISTER USER
  document.getElementById('registerUserBtn').addEventListener('click', () => {
    const name = document.getElementById("name").value;
    const height = document.getElementById("height").value;
    const target = document.getElementById("target").value;

    if (!name || !height || !target) {
      alert("Lengkapi semua data!");
      return;
    }

    const newUser = {
      id: Date.now(),
      name,
      height: parseFloat(height),
      target: parseFloat(target),
      dailyData: []
    };

    users.push(newUser);
    localStorage.setItem("users", JSON.stringify(users));

    alert("User terdaftar!");
    loadUsers();
  });

  // LOAD USER
  function loadUsers() {
    const select = document.getElementById("userSelect");
    select.innerHTML = "";

    users.forEach(u => {
      const opt = document.createElement("option");
      opt.value = u.id;
      opt.textContent = u.name;
      select.appendChild(opt);
    });

    if (users.length > 0) {
      currentUserId = users[0].id;
      select.value = currentUserId;
      showData();
    }
  }

  // SWITCH USER
  window.switchUser = function() {
    currentUserId = document.getElementById("userSelect").value;
    showData();
  };

  // TAMBAH DATA BERAT
  document.getElementById('addDailyWeightBtn').addEventListener('click', () => {
    const w = parseFloat(document.getElementById("dailyWeight").value);
    const want = parseFloat(document.getElementById("desiredWeight").value);
    const d = document.getElementById("date").value;

    if (!w || !d || !want) {
      alert("Lengkapi data!");
      return;
    }

    const user = users.find(u => u.id == currentUserId);
    user.dailyData.push({ weight: w, desired: want, date: d });

    localStorage.setItem("users", JSON.stringify(users));

    alert("Berat harian ditambahkan!");
    showData();
  });

  // TAMPILKAN SEMUA DATA
  function showData() {
    const user = users.find(u => u.id == currentUserId);

    const list = document.getElementById("dailyList");
    if (user.dailyData.length === 0) {
      list.innerHTML = "Belum ada data.";
    } else {
      list.innerHTML = user.dailyData
        .map(i => `<p>${i.date} — <b>${i.weight} kg</b> (Target mingguan: ${i.desired} kg)</p>`)
        .join("");
    }

    showStats(user);
  }

  // STATISTIK BMI + TURUN BERAT
  function showStats(user) {
    if (user.dailyData.length === 0) {
      document.getElementById("statsContent").innerHTML = "Belum ada data.";
      return;
    }

    const sorted = [...user.dailyData].sort((a,b)=> new Date(a.date) - new Date(b.date));

    const firstWeight = sorted[0].weight;
    const latestWeight = sorted[sorted.length - 1].weight;

    const lost = (firstWeight - latestWeight).toFixed(2);

    const heightMeters = user.height / 100;
    const bmi = (latestWeight / (heightMeters * heightMeters)).toFixed(1);

    let status = "";
    if (bmi < 18.5) status = "Kurus (Underweight)";
    else if (bmi < 25) status = "Ideal (Normal)";
    else if (bmi < 30) status = "Berlebih (Overweight)";
    else status = "Obesitas";

    document.getElementById("statsContent").innerHTML = `
      <p>Berat pertama: <b>${firstWeight} kg</b></p>
      <p>Berat sekarang: <b>${latestWeight} kg</b></p>
      <p><b>Total turun: ${lost} kg</b></p>
      <hr>
      <p>BMI sekarang: <b>${bmi}</b></p>
      <p>Status berat badan: <b>${status}</b></p>
    `;
  }

  // START
  loadUsers();
});