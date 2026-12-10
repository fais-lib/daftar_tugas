const formTugas = document.getElementById('form-tugas');
const inputTugas = document.getElementById('input-tugas');
const inputKategori = document.getElementById('input-kategori');
const inputDeadline = document.getElementById('input-deadline');
const daftarTugasEl = document.getElementById('daftar-tugas');
const sisaTugasEl = document.getElementById('sisa-tugas');
const btnHapusSelesai = document.getElementById('btn-hapus-selesai');
const filterBtns = document.querySelectorAll('.filter-btn');
const tanggalEl = document.getElementById('tanggal-hari-ini');

// Tampilkan tanggal hari ini & set default tanggal deadline
const opsiTanggal = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
tanggalEl.textContent = new Date().toLocaleDateString('id-ID', opsiTanggal);
inputDeadline.valueAsDate = new Date();

// Ambil data dari localStorage
let daftarTugas = JSON.parse(localStorage.getItem('tugasSaya')) || [];
let filterAktif = 'semua';

function simpanKeStorage() {
    localStorage.setItem('tugasSaya', JSON.stringify(daftarTugas));
}

function renderTugas() {
    daftarTugasEl.innerHTML = '';
    const hariIni = new Date().toISOString().split('T')[0];

    const tugasTersaring = daftarTugas.filter(tugas => {
        if (filterAktif === 'belum') return !tugas.selesai;
        if (filterAktif === 'selesai') return tugas.selesai;
        return true;
    });

    tugasTersaring.forEach(tugas => {
        const li = document.createElement('li');
        li.className = `item-tugas ${tugas.selesai ? 'selesai' : ''}`;

        const kategori = tugas.kategori || 'Umum';
        const deadline = tugas.deadline || '';
        const isTerlambat = !tugas.selesai && deadline && deadline < hariIni;

        li.innerHTML = `
            <label class="item-kiri">
                <input type="checkbox" class="checkbox-tugas" ${tugas.selesai ? 'checked' : ''}>
                <div class="detail-tugas">
                    <span class="teks-tugas">${tugas.teks}</span>
                    <div class="badge-group">
                        <span class="badge-kategori">${kategori}</span>
                        ${deadline ? `<span class="badge-deadline ${isTerlambat ? 'terlambat' : ''}">📅 ${deadline} ${isTerlambat ? '(Terlewat)' : ''}</span>` : ''}
                    </div>
                </div>
            </label>
            <button class="btn-hapus">Hapus</button>
        `;

        li.querySelector('.checkbox-tugas').addEventListener('change', (e) => {
            tugas.selesai = e.target.checked;
            simpanKeStorage();
            renderTugas();
        });

        li.querySelector('.btn-hapus').addEventListener('click', () => {
            daftarTugas = daftarTugas.filter(item => item.id !== tugas.id);
            simpanKeStorage();
            renderTugas();
        });

        daftarTugasEl.appendChild(li);
    });

    const jumlahBelum = daftarTugas.filter(t => !t.selesai).length;
    sisaTugasEl.textContent = `${jumlahBelum} tugas tersisa`;
}

formTugas.addEventListener('submit', (e) => {
    e.preventDefault();
    const teks = inputTugas.value.trim();
    if (teks === '') return;

    daftarTugas.unshift({
        id: Date.now(),
        teks: teks,
        kategori: inputKategori.value,
        deadline: inputDeadline.value,
        selesai: false
    });

    inputTugas.value = '';
    simpanKeStorage();
    renderTugas();
});

btnHapusSelesai.addEventListener('click', () => {
    daftarTugas = daftarTugas.filter(t => !t.selesai);
    simpanKeStorage();
    renderTugas();
});

filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        filterAktif = btn.dataset.filter;
        renderTugas();
    });
});

renderTugas();