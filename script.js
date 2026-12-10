import { initializeApp } from "https://gstatic.com";
import { 
    getAuth, 
    createUserWithEmailAndPassword, 
    signInWithEmailAndPassword, 
    onAuthStateChanged, 
    signOut 
} from "https://gstatic.com";
import { 
    getFirestore, 
    collection, 
    addDoc, 
    onSnapshot, 
    doc, 
    updateDoc, 
    deleteDoc, 
    query, 
    where, 
    orderBy 
} from "https://gstatic.com";

// ==========================================
// TEMPELKAN KODE firebaseConfig ANDA DI SINI
// ==========================================
const firebaseConfig = {
    apiKey: "ISI_API_KEY_ANDA",
    authDomain: "ISI_AUTH_DOMAIN_ANDA",
    projectId: "ISI_PROJECT_ID_ANDA",
    storageBucket: "ISI_STORAGE_BUCKET_ANDA",
    messagingSenderId: "ISI_MESSAGING_SENDER_ID_ANDA",
    appId: "ISI_APP_ID_ANDA"
};

// Inisialisasi Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// Elemen DOM Auth
const authContainer = document.getElementById('auth-container');
const appContainer = document.getElementById('app-container');
const authForm = document.getElementById('auth-form');
const authTitle = document.getElementById('auth-title');
const btnAuth = document.getElementById('btn-auth');
const authError = document.getElementById('auth-error');
const switchText = document.getElementById('switch-text');
const btnSwitchMode = document.getElementById('btn-switch-mode');
const btnLogout = document.getElementById('btn-logout');
const userEmailDisplay = document.getElementById('user-email-display');

// Elemen DOM Aplikasi
const formTugas = document.getElementById('form-tugas');
const inputTugas = document.getElementById('input-tugas');
const inputKategori = document.getElementById('input-kategori');
const inputDeadline = document.getElementById('input-deadline');
const daftarTugasEl = document.getElementById('daftar-tugas');
const sisaTugasEl = document.getElementById('sisa-tugas');
const btnHapusSelesai = document.getElementById('btn-hapus-selesai');
const filterBtns = document.querySelectorAll('.filter-btn');

let isRegisterMode = false;
let currentUser = null;
let daftarTugas = [];
let filterAktif = 'semua';
let unsubscribeSnapshot = null;

// Set default tanggal deadline hari ini
inputDeadline.valueAsDate = new Date();

// Ganti Mode Login <-> Daftar
btnSwitchMode.addEventListener('click', (e) => {
    e.preventDefault();
    isRegisterMode = !isRegisterMode;
    authError.textContent = '';
    if (isRegisterMode) {
        authTitle.textContent = 'Daftar Akun Baru';
        btnAuth.textContent = 'Daftar';
        switchText.textContent = 'Sudah punya akun?';
        btnSwitchMode.textContent = 'Masuk di sini';
    } else {
        authTitle.textContent = 'Masuk ke Daftar Tugas';
        btnAuth.textContent = 'Masuk';
        switchText.textContent = 'Belum punya akun?';
        btnSwitchMode.textContent = 'Daftar sekarang';
    }
});

// Proses Submit Login / Register
authForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    authError.textContent = '';

    try {
        if (isRegisterMode) {
            await createUserWithEmailAndPassword(auth, email, password);
        } else {
            await signInWithEmailAndPassword(auth, email, password);
        }
        authForm.reset();
    } catch (error) {
        authError.textContent = 'Gagal: ' + error.message;
    }
});

// Logout
btnLogout.addEventListener('click', () => {
    signOut(auth);
});

// Pantau Status Login User
onAuthStateChanged(auth, (user) => {
    if (user) {
        currentUser = user;
        authContainer.style.display = 'none';
        appContainer.style.display = 'block';
        userEmailDisplay.textContent = user.email;
        muatTugasRealtime(user.uid);
    } else {
        currentUser = null;
        authContainer.style.display = 'block';
        appContainer.style.display = 'none';
        if (unsubscribeSnapshot) unsubscribeSnapshot();
    }
});

// Ambil Data Realtime dari Firestore (Sinkron otomatis HP & Laptop)
function muatTugasRealtime(uid) {
    const q = query(
        collection(db, "tugas"),
        where("uid", "==", uid)
    );

    unsubscribeSnapshot = onSnapshot(q, (snapshot) => {
        daftarTugas = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));
        // Urutkan berdasarkan deadline terdekat
        daftarTugas.sort((a, b) => a.deadline.localeCompare(b.deadline));
        renderTugas();
    });
}

// Render Daftar Tugas ke Layar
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
        
        const isTerlambat = !tugas.selesai && tugas.deadline < hariIni;

        li.innerHTML = `
            <label class="item-kiri">
                <input type="checkbox" class="checkbox-tugas" ${tugas.selesai ? 'checked' : ''}>
                <div class="detail-tugas">
                    <span class="teks-tugas">${tugas.teks}</span>
                    <div class="badge-group">
                        <span class="badge-kategori">${tugas.kategori}</span>
                        <span class="badge-deadline ${isTerlambat ? 'terlambat' : ''}">
                            📅 ${tugas.deadline} ${isTerlambat ? '(Terlewat)' : ''}
                        </span>
                    </div>
                </div>
            </label>
            <button class="btn-hapus">Hapus</button>
        `;

        // Update centang ke Firestore
        li.querySelector('.checkbox-tugas').addEventListener('change', async (e) => {
            await updateDoc(doc(db, "tugas", tugas.id), {
                selesai: e.target.checked
            });
        });

        // Hapus tugas dari Firestore
        li.querySelector('.btn-hapus').addEventListener('click', async () => {
            await deleteDoc(doc(db, "tugas", tugas.id));
        });

        daftarTugasEl.appendChild(li);
    });

    const jumlahBelum = daftarTugas.filter(t => !t.selesai).length;
    sisaTugasEl.textContent = `${jumlahBelum} tugas tersisa`;
}

// Tambah Tugas Baru ke Firestore
formTugas.addEventListener('submit', async (e) => {
    e.preventDefault();
    const teks = inputTugas.value.trim();
    if (!teks || !currentUser) return;

    await addDoc(collection(db, "tugas"), {
        uid: currentUser.uid,
        teks: teks,
        kategori: inputKategori.value,
        deadline: inputDeadline.value,
        selesai: false,
        createdAt: Date.now()
    });

    inputTugas.value = '';
});

// Hapus Semua Tugas yang Selesai
btnHapusSelesai.addEventListener('click', async () => {
    const tugasSelesai = daftarTugas.filter(t => t.selesai);
    for (const tugas of tugasSelesai) {
        await deleteDoc(doc(db, "tugas", tugas.id));
    }
});

// Filter Tab
filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        filterAktif = btn.dataset.filter;
        renderTugas();
    });
});
