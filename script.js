const formTugas = document.getElementById('form-tugas');
const inputTugas = document.getElementById('input-tugas');
const daftarTugasEl = document.getElementById('daftar-tugas');
const sisaTugasEl = document.getElementById('sisa-tugas');
const btnHapusSelesai = document.getElementById('btn-hapus-selesai');
const filterBtns = document.querySelectorAll('.filter-btn');
const tanggalEl = document.getElementById('tanggal-hari-ini');

// Tampilkan tanggal hari ini
const opsiTanggal = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
tanggalEl.textContent = new Date().toLocaleDateString('id-ID', opsiTanggal);

// Ambil data dari localStorage jika ada
let daftarTugas = JSON.parse(localStorage.getItem('tugasSaya')) || [];
let filterAktif = 'semua';

function simpanKeStorage() {
    localStorage.setItem('tugasSaya', JSON.stringify(daftarTugas));
}

function renderTugas() {
    daftarTugasEl.innerHTML = '';

    // Filter tugas sesuai tab yang dipilih
    const tugasTersaring = daftarTugas.filter(tugas => {
        if (filterAktif === 'belum') return !tugas.selesai;
        if (filterAktif === 'selesai') return tugas.selesai;
        return true;
    });

    tugasTersaring.forEach(tugas => {
        const li = document.createElement('li');
        li.className = `item-tugas ${tugas.selesai ? 'selesai' : ''}`;

        li.innerHTML = `
            <label class="item-kiri">
                <input type="checkbox" class="checkbox-tugas" ${tugas.selesai ? 'checked' : ''}>
                <span class="teks-tugas">${tugas.teks}</span>
            </label>
            <button class="btn-hapus">Hapus</button>
        `;

        // Event centang selesai
        const checkbox = li.querySelector('.checkbox-tugas');
        checkbox.addEventListener('change', () => {
            tugas.selesai = checkbox.checked;
            simpanKeStorage();
            renderTugas();
        });

        // Event hapus satuan
        const btnHapus = li.querySelector('.btn-hapus');
        btnHapus.addEventListener('click', () => {
            daftarTugas = daftarTugas.filter(item => item.id !== tugas.id);
            simpanKeStorage();
            renderTugas();
        });

        daftarTugasEl.appendChild(li);
    });

    // Hitung sisa tugas yang belum selesai
    const jumlahBelum = daftarTugas.filter(t => !t.selesai).length;
    sisaTugasEl.textContent = `${jumlahBelum} tugas tersisa`;
}

// Tambah tugas baru
formTugas.addEventListener('submit', (e) => {
    e.preventDefault();
    const teks = inputTugas.value.trim();
    if (teks === '') return;

    daftarTugas.unshift({
        id: Date.now(),
        teks: teks,
        selesai: false
    });

    inputTugas.value = '';
    simpanKeStorage();
    renderTugas();
});

// Hapus semua tugas yang sudah selesai
btnHapusSelesai.addEventListener('click', () => {
    daftarTugas = daftarTugas.filter(t => !t.selesai);
    simpanKeStorage();
    renderTugas();
});

// Ganti tab filter
filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        filterAktif = btn.dataset.filter;
        renderTugas();
    });
});

// Tampilkan data saat pertama kali dibuka
renderTugas();