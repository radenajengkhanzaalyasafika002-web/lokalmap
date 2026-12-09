import { useEffect, useMemo, useState } from "react";
import {
  registerWithUsername,
  restoreAuthSession,
  signInWithUsername,
  signOutFromServer,
  updateServerProfile,
} from "./auth.js";
import "./App.css";

const initialPlaces = [
  {
    id: 1,
    name: "Kopi Selasar",
    category: "Kafe",
    area: "Koridor Selatan",
    distance: "350 m",
    rating: 4.8,
    reviews: 28,
    accent: "cafe",
    symbol: "☕",
    hours: "08.00 – 22.00",
    address: "Jl. Taman Siswa No. 18",
    description:
      "Kafe kecil yang nyaman buat menyelesaikan tugas atau sekadar istirahat. Banyak tempat duduk dekat jendela dan tersedia Wi-Fi.",
    score: 95,
    temperature: "26,5°C",
    crowd: "Tenang",
    air: "Baik",
    suitable: ["Belajar", "Kerja / WFA", "Santai"],
    reviewsList: [
      { name: "Nadia P.", time: "2 hari lalu", stars: 5, text: "Tempatnya nyaman dan kopinya enak. Enak buat fokus nugas." },
      { name: "Raka A.", time: "1 minggu lalu", stars: 4, text: "Sore agak ramai, tapi suasananya tetap nyaman." },
    ],
  },
  {
    id: 2,
    name: "Taman Depan Lobi",
    category: "Taman",
    area: "Area Lobi Utama",
    distance: "120 m",
    rating: 4.6,
    reviews: 19,
    accent: "garden",
    symbol: "🌿",
    hours: "Buka 24 jam",
    address: "Halaman depan gedung utama",
    description:
      "Ruang terbuka yang rindang dengan bangku panjang. Pas untuk rehat sejenak, ngobrol santai, atau menikmati udara sore.",
    score: 91,
    temperature: "28°C",
    crowd: "Cukup sepi",
    air: "Segar",
    suitable: ["Santai", "Ngobrol", "Jalan sore"],
    reviewsList: [
      { name: "Dimas K.", time: "Kemarin", stars: 5, text: "Banyak pohon dan ada tempat duduknya. Adem banget pagi-pagi." },
      { name: "Salsa R.", time: "5 hari lalu", stars: 4, text: "Nyaman untuk duduk sebentar sebelum kelas." },
    ],
  },
  {
    id: 3,
    name: "Kantin Bu Rini",
    category: "Kantin",
    area: "Gedung Timur",
    distance: "500 m",
    rating: 4.5,
    reviews: 42,
    accent: "canteen",
    symbol: "🍜",
    hours: "07.00 – 16.00",
    address: "Lantai dasar, Gedung Timur",
    description:
      "Kantin dengan pilihan makanan rumahan dan harga ramah kantong. Biasanya ramai saat jam makan siang.",
    score: 82,
    temperature: "29°C",
    crowd: "Ramai saat siang",
    air: "Cukup baik",
    suitable: ["Makan siang", "Ngobrol"],
    reviewsList: [
      { name: "Fajar M.", time: "3 hari lalu", stars: 5, text: "Pilihan lauknya banyak, porsinya juga mantap." },
      { name: "Ayu T.", time: "2 minggu lalu", stars: 4, text: "Enak dan murah. Datang sebelum jam 12 biar nggak antre." },
    ],
  },
  {
    id: 4,
    name: "Masjid Al-Hikmah",
    category: "Masjid",
    area: "Kompleks Utama",
    distance: "270 m",
    rating: 4.9,
    reviews: 15,
    accent: "mosque",
    symbol: "☾",
    hours: "Buka setiap hari",
    address: "Jl. Kenanga, Kompleks Utama",
    description:
      "Tempat ibadah yang bersih dan tenang, dilengkapi area wudu serta ruang salat yang nyaman.",
    score: 97,
    temperature: "Sejuk",
    crowd: "Tenang",
    air: "Baik",
    suitable: ["Ibadah", "Menenangkan diri"],
    reviewsList: [
      { name: "Hana S.", time: "1 hari lalu", stars: 5, text: "Bersih, nyaman, dan tempat wudunya terawat." },
      { name: "Ilham R.", time: "6 hari lalu", stars: 5, text: "Suasananya teduh dan menenangkan." },
    ],
  },
  {
    id: 5,
    name: "Perpustakaan Kota",
    category: "Perpustakaan",
    area: "Pusat Kota",
    distance: "800 m",
    rating: 4.7,
    reviews: 31,
    accent: "library",
    symbol: "📚",
    hours: "09.00 – 20.00",
    address: "Jl. Merdeka No. 7",
    description:
      "Perpustakaan umum dengan ruang baca luas, koleksi buku beragam, dan area kerja bersama.",
    score: 93,
    temperature: "24°C",
    crowd: "Tenang",
    air: "Baik",
    suitable: ["Belajar", "Membaca", "Kerja / WFA"],
    reviewsList: [
      { name: "Putri N.", time: "4 hari lalu", stars: 5, text: "Koleksi bukunya lengkap dan ruang bacanya nyaman." },
      { name: "Bima W.", time: "2 minggu lalu", stars: 4, text: "Enak buat fokus, datang lebih pagi untuk pilih tempat." },
    ],
  },
];

const categories = ["Semua", "Kafe", "Kantin", "Taman", "Masjid", "Perpustakaan"];

function Icon({ name, size = 20 }) {
  const paths = {
    search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
    pin: <><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></>,
    arrow: <><path d="M7 17 17 7M7 7h10v10" /></>,
    back: <><path d="m15 18-6-6 6-6" /><path d="M9 12h12" /></>,
    heart: <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" />,
    star: <path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9L12 3Z" />,
    clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
    close: <><path d="m18 6-12 12M6 6l12 12" /></>,
    plus: <><path d="M12 5v14M5 12h14" /></>,
    user: <><circle cx="12" cy="8" r="4" /><path d="M5 21a7 7 0 0 1 14 0" /></>,
  };
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      {paths[name]}
    </svg>
  );
}

function PlaceArtwork({ place, large = false }) {
  return (
    <div className={`place-art place-art--${place.accent}${large ? " place-art--large" : ""}`}>
      <div className="art-sun" />
      <span className="art-symbol" aria-hidden="true">{place.symbol}</span>
      <span className="art-caption">{place.area}</span>
      <span className="art-hill art-hill--one" />
      <span className="art-hill art-hill--two" />
    </div>
  );
}

function MapIllustration({ selected, onSelect, placeList = initialPlaces }) {
  const pins = [
    { id: 1, x: "67%", y: "39%" },
    { id: 2, x: "40%", y: "57%" },
    { id: 3, x: "27%", y: "29%" },
    { id: 4, x: "79%", y: "69%" },
    { id: 5, x: "51%", y: "20%" },
  ];
  return (
    <div className="map-illustration" aria-label="Peta ilustrasi lokasi sekitar">
      <svg className="map-lines" viewBox="0 0 500 350" preserveAspectRatio="none" aria-hidden="true">
        <path d="M-20 72 130 102 240 52 365 86 520 45M-10 268 110 226 218 272 330 221 515 276M72-20 108 98 72 180 130 370M238-20 220 65 270 146 228 229 267 370M414-20 366 82 405 170 354 245 392 370" />
        <path className="map-road map-road--wide" d="M-30 184 130 169 245 194 375 159 520 182" />
        <path className="map-road" d="M165-20 180 89 161 164 187 245 160 370M-20 126 116 142 267 120 400 139 520 118" />
      </svg>
      <div className="map-park map-park--one" />
      <div className="map-park map-park--two" />
      <div className="map-water" />
      {placeList.map((place, index) => {
        const pin = pins[index] || {
          x: `${15 + ((index * 31) % 70)}%`,
          y: `${17 + ((index * 43) % 65)}%`,
        };
        return (
          <button
            className={`map-pin${selected === place.id ? " is-active" : ""}`}
            style={{ left: pin.x, top: pin.y }}
            key={place.id}
            onClick={() => onSelect(place)}
            aria-label={`Lihat ${place.name}`}
          >
            <span>{place.symbol}</span>
          </button>
        );
      })}
      <div className="map-label map-label--one">Taman Kota</div>
      <div className="map-label map-label--two">Jl. Kenanga</div>
      <div className="map-you"><span /> Kamu di sini</div>
      <div className="map-credit">Peta area sekitar · Ilustrasi</div>
    </div>
  );
}

function PlaceCard({ place, onOpen, isSaved, onSave }) {
  return (
    <article className="place-card">
      <button className="place-card-main" onClick={() => onOpen(place)} aria-label={`Lihat detail ${place.name}`}>
        <PlaceArtwork place={place} />
        <div className="place-card-copy">
          <span className="place-category">{place.category} <span>·</span> {place.distance}</span>
          <h3>{place.name}</h3>
          <p>{place.area}</p>
          <div className="place-rating"><Icon name="star" size={14} /><strong>{place.rating}</strong><span>({place.reviews} ulasan)</span></div>
        </div>
      </button>
      <button
        className={`save-button${isSaved ? " is-saved" : ""}`}
        onClick={() => onSave(place.id)}
        aria-label={isSaved ? `Hapus ${place.name} dari tersimpan` : `Simpan ${place.name}`}
        title={isSaved ? "Hapus dari tersimpan" : "Simpan tempat"}
      >
        <Icon name="heart" size={18} />
      </button>
    </article>
  );
}

function ReviewModal({ place, onClose, onSubmit }) {
  const [stars, setStars] = useState(5);
  const [text, setText] = useState("");
  if (!place) return null;
  return (
    <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="review-modal" role="dialog" aria-modal="true" aria-labelledby="review-title">
        <button className="icon-button modal-close" onClick={onClose} aria-label="Tutup"><Icon name="close" /></button>
        <span className="eyebrow">CERITAKAN PENGALAMANMU</span>
        <h2 id="review-title">Ulas {place.name}</h2>
        <p>Bantu orang lain menemukan tempat yang tepat.</p>
        <div className="star-picker" aria-label={`Rating ${stars} dari 5`}>
          {[1, 2, 3, 4, 5].map((star) => (
            <button key={star} onClick={() => setStars(star)} aria-label={`${star} bintang`} className={star <= stars ? "is-selected" : ""}>
              <Icon name="star" size={28} />
            </button>
          ))}
        </div>
        <label className="field-label" htmlFor="review-text">Ulasanmu</label>
        <textarea id="review-text" value={text} onChange={(event) => setText(event.target.value)} placeholder="Apa yang paling kamu suka dari tempat ini?" rows={4} />
        <button className="button button--primary button--full" disabled={!text.trim()} onClick={() => onSubmit({ stars, text: text.trim() })}>Kirim ulasan</button>
      </section>
    </div>
  );
}

export default function App() {
  const [activeCategory, setActiveCategory] = useState("Semua");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState("jelajah");
  const [selectedPlace, setSelectedPlace] = useState(null);
  const [placeList, setPlaceList] = useState(initialPlaces);
  const [saved, setSaved] = useState([]);
  const [reviewPlace, setReviewPlace] = useState(null);
  const [myReviews, setMyReviews] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [preferences, setPreferences] = useState({ emailUpdates: true, reviewNotifications: true, publicProfile: true });
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let active = true;
    restoreAuthSession()
      .then((session) => {
        if (active && session) setCurrentUser(session.user);
      })
      .catch((error) => {
        if (active) showNotice(error.message);
      });
    return () => {
      active = false;
    };
  }, []);

  const filteredPlaces = useMemo(() => placeList.filter((place) => {
    const matchesCategory = activeCategory === "Semua" || place.category === activeCategory;
    const query = search.trim().toLowerCase();
    const matchesSearch = !query || `${place.name} ${place.category} ${place.area}`.toLowerCase().includes(query);
    return matchesCategory && matchesSearch;
  }), [activeCategory, placeList, search]);

  function showNotice(message) {
    setNotice(message);
    window.setTimeout(() => setNotice(""), 2600);
  }

  function toggleSaved(id) {
    const wasSaved = saved.includes(id);
    setSaved((current) => wasSaved ? current.filter((savedId) => savedId !== id) : [...current, id]);
    showNotice(wasSaved ? "Tempat dihapus dari tersimpan" : "Tempat disimpan");
  }

  function submitReview(review) {
    setMyReviews((current) => [{ ...review, place: reviewPlace, time: "Baru saja" }, ...current]);
    setReviewPlace(null);
    showNotice("Ulasanmu berhasil ditambahkan");
  }

  function navigate(nextPage) {
    setPage(nextPage);
    setSelectedPlace(null);
  }

  function openReview(place) {
    setReviewPlace(place);
    if (!currentUser) {
      setPage("login");
      showNotice("Masuk dulu untuk mengirim ulasan");
    }
  }

  async function signIn(username, password, isRegistering) {
    const session = isRegistering
      ? await registerWithUsername(username, password)
      : await signInWithUsername(username, password);
    setCurrentUser(session.user);
    setPage("jelajah");
    showNotice(isRegistering ? "Akun server berhasil dibuat" : "Berhasil masuk");
  }

  async function signOut() {
    try {
      await signOutFromServer();
    } catch (error) {
      showNotice(error.message);
      return;
    }
    setCurrentUser(null);
    navigate("jelajah");
    showNotice("Kamu sudah keluar");
  }

  function savePlace(place) {
    setPlaceList((current) => current.some((item) => item.id === place.id)
      ? current.map((item) => item.id === place.id ? place : item)
      : [...current, place]);
    setSelectedPlace(null);
    setPage("admin");
    showNotice("Perubahan tempat tersimpan di prototipe ini");
  }

  return (
    <div className="app-shell">
      <header className="site-header">
        <button className="brand" onClick={() => navigate("jelajah")} aria-label="LokalMap beranda">
          <span className="brand-mark"><Icon name="pin" size={19} /></span>
          <span>Lokal<span className="brand-light">Map</span></span>
        </button>
        <label className="search-box">
          <Icon name="search" size={18} />
          <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Cari tempat di sekitarmu..." aria-label="Cari tempat" />
          <kbd>⌘ K</kbd>
        </label>
        <nav className="main-nav" aria-label="Navigasi utama">
          <button className={page === "jelajah" ? "nav-link is-current" : "nav-link"} onClick={() => navigate("jelajah")}>Jelajah</button>
          <button className={page === "tempat" ? "nav-link is-current" : "nav-link"} onClick={() => { setActiveCategory("Semua"); navigate("tempat"); }}>Tempat umum</button>
        </nav>
        <button className={`profile-trigger${["profil", "settings", "admin"].includes(page) ? " is-current" : ""}`} onClick={() => navigate(currentUser ? "profil" : "login")} aria-label={currentUser ? "Buka profil pengguna" : "Masuk atau buat akun"}>
          {currentUser ? currentUser.name.slice(0, 1).toUpperCase() : <Icon name="user" size={19} />}
        </button>
      </header>

      <main>
        {selectedPlace ? (
          <PlaceDetail
            place={selectedPlace}
            isSaved={saved.includes(selectedPlace.id)}
            onSave={() => toggleSaved(selectedPlace.id)}
            onBack={() => setSelectedPlace(null)}
            onReview={() => openReview(selectedPlace)}
            onOpen={(place) => setSelectedPlace(place)}
            placeList={placeList}
          />
        ) : page === "login" ? (
          <LoginPage onLogin={signIn} />
        ) : page === "settings" && currentUser ? (
          <SettingsPage
            user={currentUser}
            preferences={preferences}
            onPreferencesChange={setPreferences}
            onBack={() => navigate("profil")}
            onSaveName={(name) => {
              updateServerProfile(name)
                .then((session) => {
                  setCurrentUser(session.user);
                  showNotice("Pengaturan akun diperbarui");
                })
                .catch((error) => showNotice(error.message));
            }}
          />
        ) : page === "admin" && currentUser?.role === "developer" ? (
          <AdminPage places={placeList} onSave={savePlace} onBack={() => navigate("profil")} />
        ) : page === "profil" || page === "admin" || page === "settings" ? currentUser ? (
          <ProfilePage
            user={currentUser}
            savedPlaces={placeList.filter((place) => saved.includes(place.id))}
            reviews={myReviews}
            onOpen={(place) => setSelectedPlace(place)}
            onSave={toggleSaved}
            onNavigate={navigate}
            onSignOut={signOut}
          />
        ) : (
          <LoginPage onLogin={signIn} />
        ) : (
          <>
            <section className="intro-section">
              <div>
                <span className="eyebrow"><span className="eyebrow-dot" /> RUANG DI SEKITARMU, CERITA DARI KITA</span>
                <h1>Temukan tempat yang <em>pas</em> untuk harimu.</h1>
                <p>Dari sudut tenang untuk fokus sampai tempat seru untuk berkumpul. Temukan ruang favoritmu di sekitar.</p>
                <div className="location-pill"><span className="location-icon"><Icon name="pin" size={15} /></span> Area kampus & sekitarnya <span className="location-chevron">⌄</span></div>
              </div>
              <div className="intro-aside">
                <div className="intro-aside-orbit orbit-one" /><div className="intro-aside-orbit orbit-two" />
                <span className="intro-leaf">✳</span>
                <span className="intro-aside-number">05</span>
                <span className="intro-aside-caption">ruang pilihan<br />di dekatmu</span>
                <span className="intro-aside-spark">✦</span>
              </div>
            </section>

            <section className="discovery" aria-label="Daftar tempat umum">
              <div className="discovery-heading">
                <div>
                  <span className="eyebrow">DIREKOMENDASIKAN UNTUKMU</span>
                  <h2>{page === "tempat" ? "Tempat umum" : "Jelajahi sekitar"}</h2>
                </div>
                <button className="text-button" onClick={() => navigate(page === "tempat" ? "jelajah" : "tempat")}>
                  {page === "tempat" ? "Kembali ke jelajah" : "Lihat semua tempat"} <Icon name="arrow" size={16} />
                </button>
              </div>
              <div className="category-row" role="group" aria-label="Filter kategori tempat">
                {categories.map((category) => (
                  <button key={category} className={`category-chip${activeCategory === category ? " is-active" : ""}`} onClick={() => setActiveCategory(category)}>
                    {category === "Semua" && <span className="category-all-icon">✳</span>}{category}
                  </button>
                ))}
                <span className="results-count">{filteredPlaces.length} tempat</span>
              </div>
              <div className="discovery-grid">
                <div className="places-column">
                  {filteredPlaces.length ? filteredPlaces.map((place) => (
                    <PlaceCard key={place.id} place={place} onOpen={setSelectedPlace} isSaved={saved.includes(place.id)} onSave={toggleSaved} />
                  )) : (
                    <div className="empty-state"><span>⌕</span><h3>Belum ada tempat yang cocok</h3><p>Coba kata kunci atau kategori yang berbeda.</p><button className="button button--outline" onClick={() => { setSearch(""); setActiveCategory("Semua"); }}>Hapus filter</button></div>
                  )}
                  <div className="community-note"><span className="community-note-icon">✳</span><span><strong>Tempat yang berarti ditemukan bersama.</strong><br />Ulasanmu bisa membantu orang lain memilih ruang favoritnya.</span><button onClick={() => openReview(placeList[0])}>Tulis ulasan <Icon name="arrow" size={15} /></button></div>
                </div>
                <aside className="map-panel">
                  <div className="map-panel-heading"><div><span className="eyebrow">PETA AREA</span><h3>Tempat di dekatmu</h3></div><button className="map-expand" aria-label="Perbesar peta">↗</button></div>
                  <MapIllustration selected={selectedPlace?.id} onSelect={setSelectedPlace} placeList={placeList} />
                  <div className="map-legend"><span><i className="legend-dot legend-dot--green" /> Tempat favorit</span><span><i className="legend-dot legend-dot--sage" /> Area hijau</span></div>
                  <button className="map-location-button"><Icon name="pin" size={15} /> Area kampus <span>⌄</span></button>
                </aside>
              </div>
            </section>
          </>
        )}
      </main>
      <footer className="site-footer"><span>© 2025 LokalMap</span><span>Dibuat untuk menemukan ruang yang terasa dekat <b>✳</b></span><button onClick={() => showNotice("Fitur bantuan akan segera hadir")}>Bantuan</button></footer>
      {notice && <div className="toast" role="status"><span>✓</span>{notice}</div>}
      <ReviewModal place={currentUser ? reviewPlace : null} onClose={() => setReviewPlace(null)} onSubmit={submitReview} />
    </div>
  );
}

function LoginPage({ onLogin }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [isRegistering, setIsRegistering] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  async function submit(event) {
    event.preventDefault();
    setError("");
    setIsLoading(true);
    try {
      await onLogin(username, password, isRegistering);
    } catch (loginError) {
      setError(loginError.message);
    } finally {
      setIsLoading(false);
    }
  }

  function toggleRegistering() {
    setError("");
    setIsRegistering((value) => !value);
  }

  return (
    <section className="auth-page">
      <div className="auth-art">
        <div className="auth-art-shape auth-art-shape--one" />
        <div className="auth-art-shape auth-art-shape--two" />
        <div className="auth-art-pin"><Icon name="pin" size={34} /></div>
        <span className="auth-art-star">✳</span>
        <div className="auth-art-copy"><span>RUANG YANG DEKAT</span><h2>Temukan tempat untuk merasa nyaman.</h2><p>Jelajahi sudut lokal, simpan favorit, dan bagikan ceritamu.</p></div>
        <div className="auth-art-footer">LokalMap <span>·</span> Jelajah lokal, lebih bermakna</div>
      </div>
      <div className="auth-form-wrap">
        <div className="auth-form">
          <span className="eyebrow">SELAMAT DATANG DI LOKALMAP</span>
          <h1>{isRegistering ? "Buat akun baru" : "Masuk ke akunmu"}</h1>
          <p className="auth-subtitle">Masuk untuk menyimpan tempat favorit dan membagikan pengalamanmu.</p>
          <form onSubmit={submit}>
            <label className="form-field"><span>Username</span><input required minLength={3} maxLength={20} value={username} onChange={(event) => setUsername(event.target.value)} placeholder="contoh: lokalmap_user" autoComplete="username" /><small>3–20 karakter: huruf, angka, titik, _ atau -.</small></label>
            <label className="form-field"><span>Kata sandi</span><input required minLength={8} type="password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Minimal 8 karakter" autoComplete={isRegistering ? "new-password" : "current-password"} /></label>
            <button className="button button--primary button--full auth-submit" type="submit" disabled={isLoading}>{isLoading ? "Menghubungkan..." : isRegistering ? "Buat akun" : "Masuk"} <Icon name="arrow" size={16} /></button>
          </form>
          <p className="auth-switch">{isRegistering ? "Sudah punya akun?" : "Belum punya akun?"} <button onClick={toggleRegistering} disabled={isLoading}>{isRegistering ? "Masuk" : "Daftar"}</button></p>
          {error && <div className="auth-error" role="alert">{error}</div>}
          <div className="prototype-notice"><span>i</span> Akun disimpan oleh server. Kata sandi di-hash dan tidak disimpan sebagai teks biasa.</div>
        </div>
      </div>
    </section>
  );
}

function SettingsPage({ user, preferences, onPreferencesChange, onBack, onSaveName }) {
  const [name, setName] = useState(user.name);
  const toggles = [
    { key: "emailUpdates", title: "Kabar LokalMap", description: "Info terbaru tentang tempat dan fitur baru." },
    { key: "reviewNotifications", title: "Aktivitas ulasan", description: "Pemberitahuan saat ada interaksi dengan ulasanmu." },
    { key: "publicProfile", title: "Profil publik", description: "Tampilkan nama profilmu pada ulasan yang dibagikan." },
  ];
  return (
    <section className="settings-page">
      <button className="back-link" onClick={onBack}><Icon name="back" size={18} /> Kembali ke profil</button>
      <div className="settings-heading"><span className="eyebrow">PREFERENSI PERSONAL</span><h1>Pengaturan</h1><p>Atur informasi akun dan preferensi LokalMap-mu.</p></div>
      <div className="settings-layout">
        <aside className="settings-nav"><a className="is-active" href="#account-settings"><Icon name="user" size={17} /> Akun & profil</a><a href="#notification-settings"><Icon name="clock" size={17} /> Notifikasi</a><div className="settings-nav-note">Kelola bagaimana kamu menggunakan LokalMap.</div></aside>
        <div className="settings-content">
          <section className="settings-card" id="account-settings">
            <span className="eyebrow">INFORMASI AKUN</span><h2>Detail profil</h2><p>Informasi dasar yang ditampilkan di akunmu.</p>
            <label className="form-field"><span>Nama tampilan</span><input value={name} onChange={(event) => setName(event.target.value)} /></label>
            <label className="form-field"><span>Username</span><input value={user.username} readOnly /><small>Username demo tersimpan hanya di browser ini.</small></label>
            <div className="settings-account-meta"><span>Metode masuk</span><strong>{user.authProvider || "Akun server"}</strong></div>
            <button className="button button--primary" disabled={!name.trim() || name === user.name} onClick={() => onSaveName(name.trim())}>Simpan perubahan</button>
          </section>
          <section className="settings-card" id="notification-settings">
            <span className="eyebrow">PREFERENSI</span><h2>Notifikasi & privasi</h2><p>Pilih informasi yang ingin kamu terima.</p>
            <div className="settings-toggles">{toggles.map((item) => <label className="settings-toggle" key={item.key}><span><strong>{item.title}</strong><small>{item.description}</small></span><input type="checkbox" checked={preferences[item.key]} onChange={(event) => onPreferencesChange((current) => ({ ...current, [item.key]: event.target.checked }))} /><i /></label>)}</div>
          </section>
          <div className="settings-demo-note">Pengaturan tersimpan sementara di sesi prototipe ini.</div>
        </div>
      </div>
    </section>
  );
}

function AdminPage({ places: placeList, onSave, onBack }) {
  const emptyForm = { name: "", category: "Kafe", area: "", address: "", description: "", hours: "" };
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);

  function editPlace(place) {
    setEditingId(place.id);
    setForm({ name: place.name, category: place.category, area: place.area, address: place.address, description: place.description, hours: place.hours });
  }

  function submit(event) {
    event.preventDefault();
    const accentByCategory = { Kafe: "cafe", Kantin: "canteen", Taman: "garden", Masjid: "mosque", Perpustakaan: "library" };
    const symbolByCategory = { Kafe: "☕", Kantin: "🍜", Taman: "🌿", Masjid: "☾", Perpustakaan: "📚" };
    const existing = placeList.find((place) => place.id === editingId);
    const place = {
      ...(existing || {
        id: Math.max(0, ...placeList.map((item) => item.id)) + 1,
        distance: "—",
        rating: 0,
        reviews: 0,
        score: 80,
        temperature: "Belum ada data",
        crowd: "Belum ada data",
        air: "Belum ada data",
        suitable: ["Umum"],
        reviewsList: [],
      }),
      ...form,
      accent: accentByCategory[form.category],
      symbol: symbolByCategory[form.category],
    };
    onSave(place);
    setEditingId(null);
    setForm(emptyForm);
  }

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  return (
    <section className="admin-page">
      <button className="back-link" onClick={onBack}><Icon name="back" size={18} /> Kembali ke profil</button>
      <div className="admin-header"><div><span className="eyebrow"><span className="eyebrow-dot" /> AREA PENGELOLA</span><h1>Kelola tempat</h1><p>Tambah tempat baru atau perbarui informasi yang tersedia.</p></div><span className="admin-badge">Akses pengelola</span></div>
      <div className="admin-layout">
        <form className="admin-form settings-card" onSubmit={submit}>
          <span className="eyebrow">{editingId ? "PERBARUI INFORMASI" : "TEMPAT BARU"}</span><h2>{editingId ? "Edit tempat" : "Tambah tempat"}</h2><p>Lengkapi rincian agar pengunjung mudah menemukan tempat ini.</p>
          <label className="form-field"><span>Nama tempat</span><input required name="name" value={form.name} onChange={updateField} placeholder="Contoh: Taman depan lobi" /></label>
          <label className="form-field"><span>Kategori</span><select name="category" value={form.category} onChange={updateField}>{categories.filter((category) => category !== "Semua").map((category) => <option key={category}>{category}</option>)}</select></label>
          <label className="form-field"><span>Area / lokasi</span><input required name="area" value={form.area} onChange={updateField} placeholder="Contoh: Lobi utama" /></label>
          <label className="form-field"><span>Alamat</span><input required name="address" value={form.address} onChange={updateField} placeholder="Alamat atau petunjuk lokasi" /></label>
          <label className="form-field"><span>Jam buka</span><input required name="hours" value={form.hours} onChange={updateField} placeholder="Contoh: 08.00 – 20.00" /></label>
          <label className="form-field"><span>Deskripsi</span><textarea required name="description" rows={4} value={form.description} onChange={updateField} placeholder="Jelaskan suasana dan fasilitas tempat..." /></label>
          <div className="admin-form-actions">          {editingId && <button type="button" className="button button--outline" onClick={() => { setEditingId(null); setForm(emptyForm); }}>Batal</button>}<button type="submit" className="button button--primary"><Icon name={editingId ? "star" : "plus"} size={16} /> {editingId ? "Simpan perubahan" : "Tambah tempat"}</button></div>
        </form>
        <div className="admin-list settings-card"><span className="eyebrow">DAFTAR LOKASI</span><h2>Tempat tersedia <span>{placeList.length}</span></h2><p>Informasi tempat di LokalMap.</p>
          <div className="admin-place-list">{placeList.map((place) => <article className="admin-place-row" key={place.id}><PlaceArtwork place={place} /><div className="admin-place-info"><span className="place-category">{place.category} · {place.area}</span><strong>{place.name}</strong><small>{place.address}</small></div><button className="button button--outline" onClick={() => editPlace(place)}>Edit</button></article>)}</div>
        </div>
      </div>
      <div className="admin-demo-warning"><span>i</span> Prototipe lokal: data tidak tersimpan ke server dan peran pengelola belum diamankan.</div>
    </section>
  );
}

function PlaceDetail({ place, isSaved, onSave, onBack, onReview, onOpen, placeList }) {
  return (
    <section className="detail-page">
      <button className="back-link" onClick={onBack}><Icon name="back" size={18} /> Kembali ke jelajah</button>
      <div className="detail-layout">
        <div className="detail-main">
          <PlaceArtwork place={place} large />
          <div className="detail-title-row">
            <div><span className="place-category">{place.category} <span>·</span> {place.distance} dari sini</span><h1>{place.name}</h1></div>
            <div className="detail-actions">
              <button className={`button button--outline${isSaved ? " is-saved" : ""}`} onClick={onSave}><Icon name="heart" size={17} /> {isSaved ? "Tersimpan" : "Simpan"}</button>
              <button className="button button--primary" onClick={onReview}><Icon name="plus" size={17} /> Tulis ulasan</button>
            </div>
          </div>
          <div className="detail-meta"><span><Icon name="star" size={16} /> <strong>{place.rating}</strong> ({place.reviews} ulasan)</span><span><Icon name="clock" size={16} /> {place.hours}</span><span><Icon name="pin" size={16} /> {place.address}</span></div>
          <div className="detail-description"><h2>Tentang tempat ini</h2><p>{place.description}</p></div>
          <div className="detail-mini-map"><MapIllustration selected={place.id} onSelect={onOpen} placeList={placeList} /><div className="mini-map-label"><strong>{place.name}</strong><span>{place.address}</span><button>Petunjuk arah <Icon name="arrow" size={14} /></button></div></div>
          <section className="reviews-section">
            <div className="reviews-heading"><div><span className="eyebrow">CERITA PENGUNJUNG</span><h2>Ulasan <span>({place.reviews})</span></h2></div><button className="text-button" onClick={onReview}>Tulis ulasan <Icon name="arrow" size={16} /></button></div>
            {place.reviewsList.map((review) => <ReviewRow key={review.name} review={review} />)}
          </section>
        </div>
        <aside className="detail-aside">
          <div className="score-card">
            <span className="score-card-label"><span className="live-dot" /> SUASANA SAAT INI</span>
            <div className="score-card-title"><div><h3>Nyaman untuk</h3><strong>{place.suitable[0]}</strong></div><span className="score-value">{place.score}<small>/100</small></span></div>
            <div className="score-progress"><span style={{ width: `${place.score}%` }} /></div>
            <div className="score-note">Skor berdasarkan informasi komunitas</div>
            <div className="conditions-grid">
              <div><span>Suhu</span><strong>{place.temperature}</strong><small>Terasa nyaman</small></div>
              <div><span>Suasana</span><strong>{place.crowd}</strong><small>Saat ini</small></div>
              <div><span>Kualitas udara</span><strong>{place.air}</strong><small>Informasi komunitas</small></div>
              <div><span>Jam buka</span><strong>{place.hours}</strong><small>Jadwal tempat</small></div>
            </div>
            <div className="suitable-list"><h4>Cocok untuk</h4>{place.suitable.map((item) => <span key={item}>{item}<b>✓</b></span>)}</div>
            <p className="score-disclaimer">Informasi suasana merupakan kontribusi komunitas dan bisa berubah sewaktu-waktu.</p>
          </div>
          <div className="nearby-card"><span className="eyebrow">JELAJAHI JUGA</span><h3>Tempat serupa</h3>{placeList.filter((item) => item.id !== place.id).slice(0, 3).map((item) => <button key={item.id} className="nearby-item" onClick={() => onOpen(item)}><span className={`nearby-icon nearby-icon--${item.accent}`}>{item.symbol}</span><span><strong>{item.name}</strong><small>{item.category} · {item.distance}</small></span><Icon name="arrow" size={15} /></button>)}</div>
        </aside>
      </div>
    </section>
  );
}

function ReviewRow({ review }) {
  return <article className="review-row"><div className="review-avatar">{review.name.slice(0, 1)}</div><div className="review-content"><div className="review-topline"><strong>{review.name}</strong><span>{review.time}</span></div><div className="review-stars">{Array.from({ length: 5 }, (_, i) => <span key={i} className={i < review.stars ? "filled" : ""}>★</span>)}</div><p>{review.text}</p></div><button className="review-more" aria-label="Pilihan ulasan">···</button></article>;
}

function ProfilePage({ user, savedPlaces, reviews, onOpen, onSave, onNavigate, onSignOut }) {
  const [tab, setTab] = useState("Ulasan saya");
  return (
    <section className="profile-page">
      <div className="profile-sidebar">
        <div className="profile-avatar-large">{user.name.slice(0, 1).toUpperCase()}</div><h1>{user.name}</h1><p>@{user.username}</p>
        <div className="profile-stats"><div><strong>{reviews.length}</strong><span>Ulasan</span></div><i /><div><strong>{savedPlaces.length}</strong><span>Tersimpan</span></div></div>
        <div className="profile-actions">
          <button className="button button--outline button--full" onClick={() => onNavigate("settings")}><Icon name="user" size={16} /> Pengaturan akun</button>
          {user.role === "developer" && <button className="button button--developer button--full" onClick={() => onNavigate("admin")}><Icon name="star" size={16} /> Akses pengelola</button>}
          <button className="button button--quiet button--full" onClick={() => onNavigate("jelajah")}>Jelajahi tempat</button>
          <button className="profile-logout" onClick={onSignOut}>Keluar dari akun</button>
        </div>
        <div className="profile-note"><span>✳</span> Setiap ulasan membantu ruang lokal jadi lebih dikenal.</div>
      </div>
      <div className="profile-content">
        <span className="eyebrow">RUANG PERSONALMU</span><h2>Profil saya</h2>
        <div className="profile-tabs">{["Ulasan saya", "Tempat tersimpan"].map((item) => <button key={item} className={tab === item ? "is-active" : ""} onClick={() => setTab(item)}>{item}{item === "Tempat tersimpan" && savedPlaces.length > 0 && <span>{savedPlaces.length}</span>}</button>)}</div>
        {tab === "Ulasan saya" ? (
          reviews.length ? reviews.map((review, index) => <article className="my-review-card" key={`${review.place.id}-${index}`}><PlaceArtwork place={review.place} /><div><span className="place-category">{review.place.category} · {review.time}</span><h3>{review.place.name}</h3><div className="review-stars">{Array.from({ length: 5 }, (_, i) => <span key={i} className={i < review.stars ? "filled" : ""}>★</span>)}</div><p>{review.text}</p></div><button className="text-button" onClick={() => onOpen(review.place)}>Lihat tempat <Icon name="arrow" size={14} /></button></article>) : <div className="profile-empty"><span>✳</span><h3>Ulasanmu akan muncul di sini</h3><p>Sudah mengunjungi tempat menarik? Bagikan ceritamu.</p><button className="button button--primary" onClick={() => onNavigate("jelajah")}>Temukan tempat</button></div>
        ) : savedPlaces.length ? savedPlaces.map((place) => <PlaceCard key={place.id} place={place} onOpen={onOpen} isSaved onSave={onSave} />) : <div className="profile-empty"><span>♡</span><h3>Belum ada tempat tersimpan</h3><p>Simpan tempat yang ingin kamu kunjungi nanti.</p><button className="button button--primary" onClick={() => onNavigate("jelajah")}>Jelajahi tempat</button></div>}
      </div>
    </section>
  );
}
