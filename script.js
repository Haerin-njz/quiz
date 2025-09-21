/* script.js — updated for login handling and existing btn-beli behaviour */

function validateEmail(email) {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(String(email).toLowerCase());
}

function showToast(msg, duration = 1400) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = msg;
  toast.setAttribute('aria-hidden', 'false');
  toast.style.opacity = '1';
  toast.style.display = 'block';
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.setAttribute('aria-hidden', 'true');
    // small delay to allow fade (visual) then hide
    setTimeout(() => (toast.style.display = 'none'), 300);
  }, duration);
}

document.addEventListener('DOMContentLoaded', function () {
  // LOGIN form handling
  const loginForm = document.getElementById('loginForm');
  if (loginForm) {
    loginForm.addEventListener('submit', function (e) {
      e.preventDefault();
      const email = (document.getElementById('email').value || '').trim();
      const password = document.getElementById('password').value || '';
      const errDiv = document.getElementById('loginError');
      errDiv.innerHTML = '';
      errDiv.classList.remove('show');

      const errors = [];
      if (!email) errors.push('Email harus diisi.');
      else if (!validateEmail(email)) errors.push('Format email tidak valid.');

      if (!password) errors.push('Kata sandi harus diisi.');

      if (errors.length) {
        errDiv.innerHTML = errors.map((it) => `<p>${it}</p>`).join('');
        return;
      }

      // cek "users" di localStorage
      const users = JSON.parse(localStorage.getItem('users') || '[]');
      const matched = users.find(
        (u) => u.email && u.email.toLowerCase() === email.toLowerCase() && u.password === password
      );

      if (matched) {
        localStorage.setItem(
          'loggedInUser',
          JSON.stringify({ email: matched.email, name: matched.name || '' })
        );
        showToast('Login berhasil — mengarahkan ke Home');
        setTimeout(() => (window.location.href = 'index.html'), 800);
        return;
      }

      // fallback demo credential untuk uji cepat (jika belum ada signup)
      if (email.toLowerCase() === 'student@example.com' && password === 'Student123') {
        localStorage.setItem('loggedInUser', JSON.stringify({ email: email, name: 'Student' }));
        showToast('Login berhasil — mengarahkan ke Home');
        setTimeout(() => (window.location.href = 'index.html'), 800);
        return;
      }

      // jika tidak cocok
      errDiv.innerHTML = '<p>Alamat email atau kata sandi salah.</p>';
    });
  }
});

  // SIGNUP form handling
  const signupForm = document.getElementById('signupForm');
  if (signupForm) {
    signupForm.addEventListener('submit', function (e) {
      e.preventDefault();

      const name = (document.getElementById('name').value || '').trim();
      const phone = (document.getElementById('phone').value || '').trim();
      const email = (document.getElementById('email').value || '').trim();
      const password = document.getElementById('password').value || '';
      const confirmPassword = document.getElementById('confirmPassword').value || '';
      const errDiv = document.getElementById('signupError');
      errDiv.innerHTML = '';

      const errors = [];

      // nama
      if (!name) errors.push('Nama lengkap harus diisi.');
      else if (name.length < 3 || name.length > 32) errors.push('Nama lengkap harus 3–32 karakter.');
      else if (/\d/.test(name)) errors.push('Nama lengkap tidak boleh mengandung angka.');

      // hp
      if (!phone) errors.push('Nomor HP harus diisi.');
      else if (!/^08\d{8,14}$/.test(phone)) errors.push('Nomor HP harus dimulai 08, hanya angka, 10–16 digit.');

      // email
      if (!email) errors.push('Email harus diisi.');
      else if (!validateEmail(email)) errors.push('Format email tidak valid.');

      // password
      if (!password) errors.push('Kata sandi harus diisi.');
      else if (password.length < 8) errors.push('Kata sandi minimal 8 karakter.');

      if (confirmPassword !== password) errors.push('Konfirmasi kata sandi tidak sesuai.');

      if (errors.length) {
        errDiv.innerHTML = errors.map(e => `<p>${e}</p>`).join('');
        return;
      }

      // simpan ke localStorage
      const users = JSON.parse(localStorage.getItem('users') || '[]');
      if (users.find(u => u.email.toLowerCase() === email.toLowerCase())) {
        errDiv.innerHTML = '<p>Email sudah terdaftar.</p>';
        return;
      }

      users.push({ name, phone, email, password });
      localStorage.setItem('users', JSON.stringify(users));

      showToast('Pendaftaran berhasil, silakan login.');
      setTimeout(() => (window.location.href = 'login.html'), 1000);
    });
  }
  // FORM PEMBELIAN MOBIL
  const mobilForm = document.getElementById('mobilForm');
  if (mobilForm) {
    mobilForm.addEventListener('submit', function (e) {
      e.preventDefault();

      const merk = document.getElementById('merk').value.trim();
      const jenis = document.getElementById('jenis').value.trim();
      const tahun = parseInt(document.getElementById('tahun').value);
      const harga = parseFloat(document.getElementById('harga').value);
      const plat = document.getElementById('plat').value.trim();
      const mesin = document.getElementById('mesin').value.trim();
      const rangka = document.getElementById('rangka').value.trim();
      const pemilik = document.getElementById('pemilik').value.trim();
      const foto = document.getElementById('foto').files;

      const errDiv = document.getElementById('mobilError');
      errDiv.innerHTML = '';

      const errors = [];
      if (!merk || !jenis || !tahun || !harga || !plat || !mesin || !rangka || !pemilik || foto.length === 0) {
        errors.push('Semua field harus diisi.');
      }
      if (errors.length) {
        errDiv.innerHTML = errors.map(e => `<p>${e}</p>`).join('');
        return;
      }

      // hitung premi sesuai aturan
      const currentYear = new Date().getFullYear();
      const umur = currentYear - tahun;
      let premi = 0;

      if (umur <= 3) premi = 0.025 * harga;
      else if (umur > 3 && umur <= 5 && harga < 200_000_000) premi = 0.04 * harga;
      else if (umur > 3 && umur <= 5 && harga >= 200_000_000) premi = 0.03 * harga;
      else if (umur > 5) premi = 0.05 * harga;

      document.getElementById('premiMobil').textContent = 'Rp ' + premi.toLocaleString('id-ID');

      // simpan data sementara untuk checkout
      localStorage.setItem('checkoutData', JSON.stringify({
        produk: 'Asuransi Mobil',
        jenis: merk + ' ' + jenis,
        premi: premi,
        tanggal: new Date().toLocaleDateString('id-ID')
      }));

      showToast('Premi dihitung, lanjut ke checkout.');
      setTimeout(() => window.location.href = 'checkout.html', 1000);
    });
  }
  // CHECKOUT
  const btnBayar = document.getElementById('btnBayar');
  if (btnBayar) {
    // tampilkan data dari localStorage
    const checkoutData = JSON.parse(localStorage.getItem('checkoutData') || '{}');
    if (checkoutData) {
      document.getElementById('produk').textContent = checkoutData.produk || '-';
      document.getElementById('jenis').textContent = checkoutData.jenis || '-';
      document.getElementById('tanggal').textContent = checkoutData.tanggal || '-';
      document.getElementById('premi').textContent =
        checkoutData.premi ? 'Rp ' + checkoutData.premi.toLocaleString('id-ID') : 'Rp 0';
    }

    btnBayar.addEventListener('click', function () {
      const metode = document.getElementById('metode').value;
      const errDiv = document.getElementById('checkoutError');
      errDiv.innerHTML = '';

      if (!metode) {
        errDiv.innerHTML = '<p>Silakan pilih metode pembayaran.</p>';
        return;
      }

      // simpan ke histori pembelian
      const histori = JSON.parse(localStorage.getItem('histori') || '[]');
      histori.push({
        produk: checkoutData.produk,
        jenis: checkoutData.jenis,
        tanggal: checkoutData.tanggal,
        harga: checkoutData.premi,
        status: 'Lunas',
        metode: metode,
      });
      localStorage.setItem('histori', JSON.stringify(histori));

      showToast('Pembayaran berhasil!');
      setTimeout(() => (window.location.href = 'histori.html'), 1000);
    });
  }
    // HISTORI PEMBELIAN
  const historiBody = document.getElementById('historiBody');
  if (historiBody) {
    const histori = JSON.parse(localStorage.getItem('histori') || '[]');
    if (histori.length) {
      historiBody.innerHTML = histori
        .map(
          (h, i) => `
          <tr>
            <td>${h.produk}</td>
            <td>${h.jenis}</td>
            <td>${h.tanggal}</td>
            <td>Rp ${h.harga.toLocaleString('id-ID')}</td>
            <td>${h.status}</td>
            <td>${h.metode}</td>
            <td><button class="btn-hapus" data-index="${i}">Hapus</button></td>
          </tr>`
        )
        .join('');

      // hapus per baris
      document.querySelectorAll('.btn-hapus').forEach(btn => {
        btn.addEventListener('click', function () {
          const idx = this.getAttribute('data-index');
          if (confirm('Yakin ingin menghapus transaksi ini?')) {
            histori.splice(idx, 1);
            localStorage.setItem('histori', JSON.stringify(histori));
            location.reload();
          }
        });
      });
    }
  }

  // HAPUS SEMUA HISTORI
  const btnHapusHistori = document.getElementById('hapusHistori');
  if (btnHapusHistori) {
    btnHapusHistori.addEventListener('click', () => {
      if (confirm('Yakin ingin menghapus semua histori pembelian?')) {
        localStorage.removeItem('histori');
        location.reload();
      }
    });
  }

  // FORM PEMBELIAN KESEHATAN
  const kesehatanForm = document.getElementById('kesehatanForm');
  if (kesehatanForm) {
    kesehatanForm.addEventListener('submit', function (e) {
      e.preventDefault();

      const nama = document.getElementById('nama').value.trim();
      const lahir = document.getElementById('lahir').value;
      const pekerjaan = document.getElementById('pekerjaan').value.trim();
      const merokok = parseInt(document.getElementById('merokok').value);
      const hipertensi = parseInt(document.getElementById('hipertensi').value);
      const diabetes = parseInt(document.getElementById('diabetes').value);

      const errDiv = document.getElementById('kesehatanError');
      errDiv.innerHTML = '';

      if (!nama || !lahir || !pekerjaan || isNaN(merokok) || isNaN(hipertensi) || isNaN(diabetes)) {
        errDiv.innerHTML = '<p>Semua field wajib diisi.</p>';
        return;
      }

      // hitung umur
      const birthYear = new Date(lahir).getFullYear();
      const age = new Date().getFullYear() - birthYear;

      // Premi dasar
      const P = 2000000;
      let m = 0;
      if (age <= 20) m = 0.1;
      else if (age > 20 && age <= 35) m = 0.2;
      else if (age > 35 && age <= 50) m = 0.25;
      else if (age > 50) m = 0.4;

      const premi = P + (m * P) + (merokok * 0.5 * P) + (hipertensi * 0.4 * P) + (diabetes * 0.5 * P);

      document.getElementById('premiKesehatan').textContent = 'Rp ' + premi.toLocaleString('id-ID');

      // simpan data untuk checkout
      localStorage.setItem('checkoutData', JSON.stringify({
        produk: 'Asuransi Kesehatan',
        jenis: 'Polis Individu',
        premi: premi,
        tanggal: new Date().toLocaleDateString('id-ID')
      }));

      showToast('Premi dihitung, lanjut ke checkout.');
      setTimeout(() => window.location.href = 'checkout.html', 1000);
    });
  }
  // FORM PEMBELIAN JIWA
  const jiwaForm = document.getElementById('jiwaForm');
  if (jiwaForm) {
    jiwaForm.addEventListener('submit', function (e) {
      e.preventDefault();

      const nama = document.getElementById('nama').value.trim();
      const lahir = document.getElementById('lahir').value;
      const pertanggungan = parseInt(document.getElementById('pertanggungan').value);

      const errDiv = document.getElementById('jiwaError');
      errDiv.innerHTML = '';

      if (!nama || !lahir || !pertanggungan) {
        errDiv.innerHTML = '<p>Semua field wajib diisi.</p>';
        return;
      }

      // hitung umur
      const birthYear = new Date(lahir).getFullYear();
      const age = new Date().getFullYear() - birthYear;

      let m = 0;
      if (age <= 30) m = 0.002; // 0.2%
      else if (age > 30 && age <= 50) m = 0.004; // 0.4%
      else if (age > 50) m = 0.01; // 1%

      const premi = m * pertanggungan;

      document.getElementById('premiJiwa').textContent = 'Rp ' + premi.toLocaleString('id-ID');

      // simpan data untuk checkout
      localStorage.setItem('checkoutData', JSON.stringify({
        produk: 'Asuransi Jiwa',
        jenis: 'Pertanggungan Rp ' + pertanggungan.toLocaleString('id-ID'),
        premi: premi,
        tanggal: new Date().toLocaleDateString('id-ID')
      }));

      showToast('Premi dihitung, lanjut ke checkout.');
      setTimeout(() => window.location.href = 'checkout.html', 1000);
    });
  }
