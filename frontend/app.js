// Güvenlik: Tüm /api/ isteklerine otomatik Bearer token ekle
const _origFetch = window.fetch.bind(window);
window.fetch = (input, init = {}) => {
  const url = typeof input === "string" ? input : (input && input.url) || "";
  const tok = localStorage.getItem("sb_token");
  if (url.startsWith("/api/") && tok) {
    const headers = new Headers(init.headers || {});
    if (!headers.has("Authorization")) headers.set("Authorization", `Bearer ${tok}`);
    init = { ...init, headers };
  }
  return _origFetch(input, init);
};

// XSS Koruması: Kullanıcıdan gelen her metni HTML enjeksiyonuna karşı temizle
function esc(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
// ===================== TAM TR / EN DİL SÖZLÜĞÜ =====================
const I18N = {
  tr: {
    heroEyebrow: "38 ARAÇLIK SINIRSIZ PRODÜKSİYON AĞI",
    heroTitle: "Tunebat sadece başlangıçtı. Bütün stüdyo burada.",
    heroSub: "Günlük yükleme sınırı, reklam ve ücretli duvar yok. Analiz et, akorları MIDI'ye dök, video/ses hızlandır, mastering yap ve arkadaşlarınla DM'leş.",
    cmpTitle: "TUNEBAT VE DİĞERLERİNDEN FARKI", cmpFullTitle: "SONICBAT VS. TUNEBAT, LALAL.AI & MOISES",
    cmpBadge: "100% LİMİTSİZ", cmpFeat: "Özellik", cmpNone: "Yok", cmpUnlim: "✓ Sınırsız",
    cmpOneClick: "✓ Tek Tık", cmpBuiltIn: "✓ Dahili", cmpLive: "✓ Canlı", cmpPaid: "Ücretli / Kısıtlı",
    cmpPaidOnly: "Ücretli", cmpAds: "Kısıtlı / Reklamlı", cmpQuota: "Kotalı", cmpLimited: "Sadece Loop",
    cmpBatchOk: "✓ Sınırsız + CSV", cmpLimit: "Günlük Yükleme & Reklam",
    cmp1: "Toplu Analiz & Oto-İsimlendirme", cmp2: "Akor, Yapı Algılama & MIDI (.mid)",
    cmp3: "Auto-Master, Video 0.25x–4x & Kesici", cmp4: "Canlı Tuner, Arkadaşlık & DM",
    cmpCut: "A-B Loop, Sample Kesici & Video→WAV", cmpMaster: "Auto-Master, EQ, 8D & Reverse",
    aboutIntro: "SonicBat, tek tek şarkı yükleyip beklenen reklamlı analiz sitelerinin ötesine geçmek için geliştirilmiş gerçek zamanlı ses ve video prodüksiyon ortamıdır.",
    welcomeBack: "Stüdyoya Dön", createAccount: "Prodüktör Hesabı Aç",
    authSubLogin: "Hesabınla giriş yap ve projelerine devam et.",
    authSubRegister: "Ücretsiz hesabını oluştur, analiz geçmişin ve arkadaşların kaydolsun.",
    login: "Giriş Yap", register: "Kayıt Ol", username: "Kullanıcı Adı", userPlaceholder: "ornek_prod", password: "Şifre",
    role: "Rol", other: "Diğer", roleProducer: "Prodüktör", roleVocalist: "Vokalist",
    menuTitle: "STÜDYO MENÜSÜ", account: "HESAP & PROFİL", changePhoto: "Fotoğraf Değiştir", logout: "Çıkış",
    language: "DİL / LANGUAGE", metronome: "METRONOM & SENKRON GECİKME", start: "Başlat", stop: "Durdur",
    history: "SON ANALİZLER", navAnalyze: "Analiz", navStudio: "Stüdyo & FX", navLab: "Araçlar & Lab", navAbout: "vs Tunebat",
    step1: "Şarkı veya sample bırak", step2: "BPM, Ton, Akor & MIDI al", step3: "Video/ses hızlandır veya DM at",
    noFile: "Dosya yüklenmedi", dropHint: "MP3, WAV, FLAC sürükleyip bırak veya seç",
    dropCta: "Ses dosyasını buraya sürükle veya tıkla", play: "Oynat", pause: "Duraklat",
    tapTempo: "Ritim Tut", exportCard: "Kart PNG", selectFile: "Dosya Seç",
    lblTempo: "TEMPO", lblKey: "TON (KEY)", lblLoudness: "SES ŞİDDETİ", scaleNotes: "Gam notaları",
    waveform: "DALGA FORMU & BÖLÜMLER", ready: "Hazır",
    subOverview: "Özet & Miks", subChords: "Akor & MIDI", subWheel: "Spektrum & Gam", subSlicer: "Kesici & Loop",
    subMaster: "Mastering & EQ", subChanger: "Ton & Hız (Slowed)", subStems: "Kanal Ayırıcı", subBatch: "Toplu Analiz", subVideo: "Video & Hız (0.25x–4x)",
    subTuner: "Canlı Tuner & Kayıt", subChordGen: "Akor Üretici", sub808: "808 & Sub Test", subMashup: "Mashup Lab",
    videoTitle: "VİDEO HIZLANDIRICI (0.25x – 4.0x) & SES ÇIKARICI", selectVideo: "Video Seç (MP4/WebM)",
    videoDrop: "Video dosyasını seç (MP4, WebM, MOV)", customSpeed: "Hassas Hız", keepPitch: "Ses Tonunu Koru (Pitch)",
    exportVideo: "Hızlandırılmış MP4 İndir", extractWav: "Sesi WAV Çıkar", sendToAnalyzer: "Analizöre Gönder",
    moodProfile: "MÜZİKAL PROFİL", mEnergy: "Enerji", mDance: "Dans", mValence: "Pozitiflik", mBright: "Parlaklık",
    mixBalance: "4-BANT MİKS & YAYIN CEZASI",
    loopCut: "A-B LOOP & SAMPLE KESİCİ", startSec: "Başlangıç (sn)", endSec: "Bitiş (sn)",
    loopOff: "Loop: Kapalı", loopOn: "Loop: Açık", cutDownload: "Kes & WAV İndir",
    chordTimeline: "TESPİT EDİLEN AKORLAR (Tıklayarak o saniyeye git)",
    midiHint: "İndirdiğin .mid dosyasını doğrudan FL Studio veya Ableton Piano Roll ekranına sürükleyebilirsin.",
    exportMidi: "MIDI (.mid) İndir", freqSpectrum: "FREKANS SPEKTRUMU", camelotWheel: "CAMELOT ARMONİ ÇARKI",
    scaleKeyboard: "GAM KLAVİYESİ (Tıklayarak çal)",
    masterTitle: "OTOMATİK MASTERING, FX & FORMAT DÖNÜŞTÜRÜCÜ", masterPreset: "Mastering Profili",
    optVocal: "Vokal Netliği (85Hz HP + Tiz)", optWarm: "Sıcak Analog (+Bas)", optCustom: "Özel (Sadece EQ)",
    outFormat: "Çıktı Formatı", eqBass: "Bas EQ (dB)", eqHigh: "Tiz EQ (dB)",
    fxTrim: "Sessizlikleri Kırp", fxRev: "Ters Çevir (Reverse)", applyMaster: "Master & FX Uygula", download: "İndir",
    changerTitle: "TON & TEMPO İŞLEMCİSİ", reset: "Sıfırla",
    pitchShift: "Ton Kaydırma (Yarım Ses)", tempoSpeed: "Tempo / Hız", addReverb: "Salon Yankısı (Reverb) Ekle",
    processPreview: "İşle ve Önizle", downloadWav: "WAV İndir",
    stemTitle: "4 KANALLI YAPAY ZEKA KANAL AYIRICI (DEMUCS)", splitStems: "Kanalları Ayır",
    stemsDesc: "Yüklü parçayı Vokal, Davul, Bas ve Diğerleri olarak 4 ayrı kanala böler.",
    chordGenTitle: "AKOR DİZİLİMİ ÜRETİCİ & MIDI", playProg: "Dinle", playArp: "Arpej",
    tunerTitle: "CANLI YIN AKORT CİHAZI (TUNER)", startMic: "Mikrofonu Aç", stopMic: "Durdur", defaultMic: "Varsayılan Mikrofon",
    recTitle: "MELODİ / FİKİR KAYDEDİCİ (WAV)", startRec: "Kayıt Başlat", stopRec: "Kaydı Bitir",
    recDesc: "Mikrofona melodi mırıldan veya enstrüman çal; gerçek WAV olarak kaydet ve tek tıkla analiz et.",
    analyzeRec: "Analizöre Gönder",
    calc808Title: "808 / KİCK AKORT & CANLI SUB-BAS TESTİ (Tıkla & Dinle)", fromKey: "Sample Tonu", toKey: "Şarkı Tonu",
    batchTitle: "TOPLU ANALİZ & OTOMATİK İSİMLENDİRME", batchSelect: "Dosyaları Seç",
    batchDesc: "Birden fazla sample veya beat seçerek hepsinin BPM, Ton ve Camelot değerini tek seferde çıkar.",
    colFile: "Dosya", colKey: "Ton", colSuggested: "Önerilen Ad",
    mashupTitle: "MASHUP & ARMONİ UYUM LABORATUVARI", syncBpm: "BPM Eşitle (B → A)", deckA: "KANAL A", deckB: "KANAL B",
    crossfader: "GEÇİŞ (CROSSFADER)", playBoth: "İkisini Birlikte Çal / Durdur",
    lobby: "Genel", dm: "DM", tabFriends: "Arkadaşlar", tabReqs: "İstekler", tabAdd: "Ekle",
    searchUser: "Kullanıcı adı ara...", shareTrack: "Analiz Ekle", back: "← Geri",
    msgPlaceholder: "Mesaj yaz...", analyzing: "İşleniyor...", done: "Tamamlandı",
    noFriends: "Henüz arkadaşın yok. 'Ekle' sekmesinden istek gönder.", noReqs: "Bekleyen istek yok.", noUsers: "Kullanıcı bulunamadı.",
    addBtn: "+ Ekle", sentBtn: "Gönderildi", peak: "Tepe", match: "UYUM",
    tip_balanced: "Dengeli Miks", tip_muddy_lows: "Bas Bölgesi Yoğun", tip_harsh_highs: "Tizler Parlak/Sert", tip_thin_lows: "Alt Frekans Zayıf",
  },
  en: {
    heroEyebrow: "38-TOOL UNLIMITED PRODUCER SUITE",
    heroTitle: "Tunebat was just the start. The full studio is here.",
    heroSub: "No daily limits, no ads, no paywalls. Analyze tracks, export chords to MIDI, speed up video/audio, master tracks, and DM friends.",
    cmpTitle: "WHY SONICBAT OVER TUNEBAT?", cmpFullTitle: "SONICBAT VS. TUNEBAT, LALAL.AI & MOISES",
    cmpBadge: "100% UNLIMITED", cmpFeat: "Feature", cmpNone: "None", cmpUnlim: "✓ Unlimited",
    cmpOneClick: "✓ One-Click", cmpBuiltIn: "✓ Built-in", cmpLive: "✓ Live", cmpPaid: "Paid / Limited",
    cmpPaidOnly: "Paid Only", cmpAds: "Limited / Ads", cmpQuota: "Quota Cap", cmpLimited: "Loop Only",
    cmpBatchOk: "✓ Unlimited + CSV", cmpLimit: "Daily Limits & Ads",
    cmp1: "Batch Analysis & Auto-Renaming", cmp2: "Chords, Structure & MIDI (.mid)",
    cmp3: "Auto-Master, Video 0.25x–4x & Trimmer", cmp4: "Live Tuner, Friends & DM",
    cmpCut: "A-B Loop, Sample Cutter & Video→WAV", cmpMaster: "Auto-Master, EQ, 8D & Reverse",
    aboutIntro: "SonicBat is a local-first, real-time audio & video production suite built to replace ad-heavy single-file analyzers.",
    welcomeBack: "Back to the Studio", createAccount: "Create Producer Account",
    authSubLogin: "Sign in to access your history and producer messages.",
    authSubRegister: "Create a free account to sync history, friends, and DMs.",
    login: "Sign In", register: "Register", username: "Username", userPlaceholder: "producer_name", password: "Password",
    role: "Role", other: "Other", roleProducer: "Producer", roleVocalist: "Vocalist",
    menuTitle: "STUDIO MENU", account: "ACCOUNT & PROFILE", changePhoto: "Change Photo", logout: "Log Out",
    language: "LANGUAGE", metronome: "METRONOME & SYNC DELAY", start: "Start", stop: "Stop",
    history: "RECENT ANALYSES", navAnalyze: "Analyze", navStudio: "Studio & FX", navLab: "Tools & Lab", navAbout: "vs Tunebat",
    step1: "Drop a song or sample", step2: "Get BPM, Key, Chords & MIDI", step3: "Speed up video/audio or DM",
    noFile: "No file loaded", dropHint: "Drag & drop MP3, WAV, FLAC or browse",
    dropCta: "Drag & drop an audio file here or click", play: "Play", pause: "Pause",
    tapTempo: "Tap Tempo", exportCard: "Card PNG", selectFile: "Select File",
    lblTempo: "TEMPO", lblKey: "KEY", lblLoudness: "LOUDNESS", scaleNotes: "Scale notes",
    waveform: "WAVEFORM & SECTIONS", ready: "Ready",
    subOverview: "Overview & Mix", subChords: "Chords & MIDI", subWheel: "Spectrum & Scale", subSlicer: "Slicer & Loop",
    subMaster: "Mastering & EQ", subChanger: "Pitch & Speed", subStems: "Stem Splitter", subBatch: "Batch Tagger", subVideo: "Video & Speed (0.25x–4x)",
    subTuner: "Live Tuner & Rec", subChordGen: "Chord Gen", sub808: "808 & Sub Test", subMashup: "Mashup Lab",
    videoTitle: "VIDEO SPEED STUDIO (0.25x – 4.0x) & AUDIO EXTRACTOR", selectVideo: "Select Video (MP4/WebM)",
    videoDrop: "Select a video file (MP4, WebM, MOV)", customSpeed: "Fine Speed", keepPitch: "Preserve Audio Pitch",
    exportVideo: "Export Speed MP4", extractWav: "Extract WAV Audio", sendToAnalyzer: "Send to Analyzer",
    moodProfile: "MUSICAL PROFILE", mEnergy: "Energy", mDance: "Danceability", mValence: "Valence", mBright: "Brightness",
    mixBalance: "4-BAND MIX & PENALTY",
    loopCut: "A-B LOOP & SAMPLE CUTTER", startSec: "Start (s)", endSec: "End (s)",
    loopOff: "Loop: Off", loopOn: "Loop: On", cutDownload: "Cut & WAV",
    chordTimeline: "DETECTED CHORDS (Click to seek)",
    midiHint: "Drag the downloaded .mid file straight into FL Studio or Ableton's Piano Roll.",
    exportMidi: "Export MIDI (.mid)", freqSpectrum: "FREQUENCY SPECTRUM", camelotWheel: "CAMELOT HARMONIC WHEEL",
    scaleKeyboard: "SCALE KEYBOARD (Click to play)",
    masterTitle: "AUTO-MASTERING, FX & FORMAT CONVERTER", masterPreset: "Mastering Profile",
    optVocal: "Vocal Clarity (85Hz HP + Air)", optWarm: "Warm Analog (+Bass)", optCustom: "Custom (EQ Only)",
    outFormat: "Output Format", eqBass: "Bass EQ (dB)", eqHigh: "High EQ (dB)",
    fxTrim: "Trim Silence", fxRev: "Reverse Audio", applyMaster: "Apply Master & FX", download: "Download",
    changerTitle: "PITCH & TEMPO PROCESSOR", reset: "Reset",
    pitchShift: "Pitch Shift (Semitone)", tempoSpeed: "Tempo / Speed", addReverb: "Add Room Reverb",
    processPreview: "Process & Preview", downloadWav: "Download WAV",
    stemTitle: "4-CHANNEL AI STEM SPLITTER (DEMUCS)", splitStems: "Split Stems",
    stemsDesc: "Separates the loaded track into 4 stems: Vocals, Drums, Bass, and Other.",
    chordGenTitle: "CHORD PROGRESSION GENERATOR & MIDI", playProg: "Preview", playArp: "Arp",
    tunerTitle: "LIVE YIN CHROMATIC TUNER", startMic: "Start Mic", stopMic: "Stop", defaultMic: "Default Microphone",
    recTitle: "MELODY / IDEA RECORDER (WAV)", startRec: "Start Rec", stopRec: "Stop Rec",
    recDesc: "Hum a melody or play an instrument into your mic, save as real WAV, and analyze in one click.",
    analyzeRec: "Send to Analyzer",
    calc808Title: "808 / KICK TUNING & LIVE SUB TEST (Click to play)", fromKey: "Sample Key", toKey: "Target Key",
    batchTitle: "BATCH ANALYSIS & AUTO-TAGGER", batchSelect: "Select Files",
    batchDesc: "Select multiple samples or beats to analyze BPM, Key, and Camelot in one go.",
    colFile: "File", colKey: "Key", colSuggested: "Suggested Name",
    mashupTitle: "MASHUP & HARMONIC COMPATIBILITY LAB", syncBpm: "Sync BPM (B → A)", deckA: "DECK A", deckB: "DECK B",
    crossfader: "CROSSFADER", playBoth: "Play / Pause Both",
    lobby: "Lobby", dm: "DM", tabFriends: "Friends", tabReqs: "Requests", tabAdd: "Add",
    searchUser: "Search username...", shareTrack: "Add Analysis", back: "← Back",
    msgPlaceholder: "Type a message...", analyzing: "Processing...", done: "Done",
    noFriends: "No friends yet. Send a request from 'Add'.", noReqs: "No pending requests.", noUsers: "No users found.",
    addBtn: "+ Add", sentBtn: "Sent", peak: "Peak", match: "MATCH",
    tip_balanced: "Balanced Mix", tip_muddy_lows: "Heavy Low-End", tip_harsh_highs: "Bright / Harsh Highs", tip_thin_lows: "Weak Sub/Bass",
  },
};

let currentLang = localStorage.getItem("sb_lang") || "tr";
const t = (key) => (I18N[currentLang] && I18N[currentLang][key]) || key;

function showToast(msg) {
  const box = document.getElementById("toastBox"); if (!box) return;
  const el = document.createElement("div"); el.className = "toast-item"; el.textContent = msg;
  box.appendChild(el); setTimeout(() => el.remove(), 2600);
}

function applyLanguage(lang) {
  currentLang = lang; localStorage.setItem("sb_lang", lang); document.documentElement.lang = lang;
  document.querySelectorAll("[data-i18n]").forEach((el) => { if (I18N[lang][el.dataset.i18n]) el.textContent = I18N[lang][el.dataset.i18n]; });
  document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => { if (I18N[lang][el.dataset.i18nPlaceholder]) el.placeholder = I18N[lang][el.dataset.i18nPlaceholder]; });
  document.querySelectorAll(".lang-btn").forEach((b) => b.classList.toggle("active", b.dataset.lang === lang));
  if (lastAnalysis && lastAnalysis.freq_bands) document.getElementById("mixTip").textContent = t(`tip_${lastAnalysis.freq_bands.tip_key}`);
  const loopBtn = document.getElementById("toggleLoopBtn");
  if (loopBtn) loopBtn.textContent = loopActive ? t("loopOn") : t("loopOff");
}
document.querySelectorAll(".lang-btn").forEach((b) => b.addEventListener("click", () => applyLanguage(b.dataset.lang)));

// ===================== AVATAR & GİRİŞ ANİMASYONU =====================
const AVATAR_PALETTE = ["#f0b243", "#38bdf8", "#a78bfa", "#34d399", "#fb7185", "#f97316"];
const avatarColor = (n) => { let h = 0; for (let i = 0; i < (n || "").length; i++) h = n.charCodeAt(i) + ((h << 5) - h); return AVATAR_PALETTE[Math.abs(h) % AVATAR_PALETTE.length]; };
const avatarHtml = (u, url, sz = "xs") => url ? `<div class="avatar-slot ${sz}"><img src="${url}" alt="${u}" /></div>` : `<div class="avatar-slot ${sz}" style="background:${avatarColor(u)}">${(u || "?").slice(0, 2).toUpperCase()}</div>`;
const fillAvatarSlot = (el, u, url) => { if (!el) return; if (url) { el.innerHTML = `<img src="${url}" alt="${u}" />`; el.style.background = "transparent"; } else { el.textContent = (u || "?").slice(0, 2).toUpperCase(); el.style.background = avatarColor(u); } };

(function initAuthCanvas() {
  const canvas = document.getElementById("authWaveCanvas"); if (!canvas) return;
  const ctx = canvas.getContext("2d"); let phase = 0;
  function render() {
    if (!document.getElementById("authOverlay").hidden) {
      const w = canvas.width = canvas.clientWidth, h = canvas.height = canvas.clientHeight;
      ctx.clearRect(0, 0, w, h);
      [{ a: 28, f: 0.008, s: 0.018, c: "rgba(240,178,67,0.36)", y: h * 0.48 }, { a: 18, f: 0.013, s: 0.025, c: "rgba(148,156,176,0.22)", y: h * 0.52 }, { a: 42, f: 0.005, s: 0.012, c: "rgba(240,178,67,0.14)", y: h * 0.50 }].forEach((l) => {
        ctx.beginPath(); ctx.strokeStyle = l.c; ctx.lineWidth = 1.5;
        for (let x = 0; x < w; x += 4) { const y = l.y + Math.sin(x * l.f + phase * l.s * 40) * l.a * Math.sin((x / w) * Math.PI); x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); }
        ctx.stroke();
      });
      phase += 0.02;
    }
    requestAnimationFrame(render);
  }
  render();
})();

// ===================== DURUM =====================
let authToken = localStorage.getItem("sb_token") || null;
let currentUser = null, currentFile = null, lastAnalysis = null, ws = null;
let chatMode = "lobby", activeDmUser = null, lobbyMessages = [];
let socialData = { friends: [], incoming: [], discover: [] };
let audioCtx = null, analyserNode = null, mediaSourceConnected = false, loopActive = false;
const authHeaders = () => (authToken ? { Authorization: `Bearer ${authToken}` } : {});
const formatSec = (s) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

applyLanguage(currentLang);

// ===================== SEKMELER =====================
document.querySelectorAll(".nav-item[data-view]").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".nav-item").forEach((b) => b.classList.remove("active"));
    document.querySelectorAll(".view").forEach((v) => v.classList.remove("active"));
    btn.classList.add("active"); document.getElementById(`view-${btn.dataset.view}`).classList.add("active");
  });
});

document.querySelectorAll(".sub-tabs").forEach((group) => {
  const buttons = group.querySelectorAll(".sub-tab");
  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      buttons.forEach((b) => { b.classList.remove("active"); const p = document.getElementById(b.dataset.sub); if (p) p.classList.remove("active"); });
      btn.classList.add("active");
      const target = document.getElementById(btn.dataset.sub); if (target) target.classList.add("active");
    });
  });
});

// ===================== DRAWER, PROFİL & METRONOM =====================
const menuDrawer = document.getElementById("menuDrawer"), drawerBackdrop = document.getElementById("drawerBackdrop");
function toggleDrawer(force) {
  const open = force !== undefined ? force : !menuDrawer.classList.contains("open");
  menuDrawer.classList.toggle("open", open); drawerBackdrop.hidden = !open;
  if (open && authToken) loadHistory();
}
document.getElementById("hamburgerBtn").addEventListener("click", () => toggleDrawer(true));
document.getElementById("sidebarProfileBtn").addEventListener("click", () => toggleDrawer(true));
document.getElementById("closeDrawerBtn").addEventListener("click", () => toggleDrawer(false));
drawerBackdrop.addEventListener("click", () => toggleDrawer(false));

document.getElementById("changeAvatarBtn").addEventListener("click", () => document.getElementById("avatarInput").click());
document.getElementById("avatarInput").addEventListener("change", async (e) => {
  const file = e.target.files[0]; if (!file) return;
  const fd = new FormData(); fd.append("file", file);
  const res = await fetch("/api/user/avatar", { method: "POST", headers: authHeaders(), body: fd });
  if (res.ok) { currentUser.avatar = (await res.json()).avatar; updateProfileUI(); showToast("Profil fotoğrafı güncellendi"); }
});
function updateProfileUI() {
  if (!currentUser) return;
  document.getElementById("drawerUser").textContent = currentUser.username;
  document.getElementById("drawerMeta").textContent = `${currentUser.role} • ${currentUser.daw}`;
  document.getElementById("sidebarUser").textContent = currentUser.username;
  document.getElementById("sidebarRole").textContent = currentUser.daw;
  fillAvatarSlot(document.getElementById("drawerAvatar"), currentUser.username, currentUser.avatar);
  fillAvatarSlot(document.getElementById("sidebarAvatar"), currentUser.username, currentUser.avatar);
}

let metroTimer = null;
document.getElementById("metroToggleBtn").addEventListener("click", (e) => {
  if (metroTimer) { clearInterval(metroTimer); metroTimer = null; e.target.textContent = t("start"); return; }
  const bpm = Math.max(40, Math.min(240, Number(document.getElementById("metroBpm").value) || 120));
  const click = () => {
    const ctx = audioCtx || new (window.AudioContext || window.webkitAudioContext)(); audioCtx = ctx; if (ctx.state === "suspended") ctx.resume();
    const osc = ctx.createOscillator(), g = ctx.createGain(); osc.frequency.value = 1000;
    g.gain.setValueAtTime(0.2, ctx.currentTime); g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.04);
    osc.connect(g); g.connect(ctx.destination); osc.start(); osc.stop(ctx.currentTime + 0.04);
  };
  click(); metroTimer = setInterval(click, 60000 / bpm); e.target.textContent = t("stop");
});

async function loadHistory() {
  try {
    const res = await fetch("/api/history", { headers: authHeaders() }); if (!res.ok) return;
    const data = await res.json();
    document.getElementById("historyList").innerHTML = data.history.length
      ? data.history.map((h) => `<div class="history-item"><div>${h.filename}</div><div class="h-meta">${h.bpm} BPM • ${h.key_name} (${h.camelot})</div></div>`).join("")
      : `<div class="muted">--</div>`;
  } catch {}
}

// ===================== AUTH =====================
let authMode = "login";
const authOverlay = document.getElementById("authOverlay"), authError = document.getElementById("authError");
document.getElementById("tabLogin").addEventListener("click", () => setAuthMode("login"));
document.getElementById("tabRegister").addEventListener("click", () => setAuthMode("register"));
document.getElementById("togglePassBtn").addEventListener("click", () => { const p = document.getElementById("authPass"); p.type = p.type === "password" ? "text" : "password"; });
function setAuthMode(mode) {
  authMode = mode;
  document.getElementById("tabSlider").classList.toggle("right", mode === "register");
  document.getElementById("tabLogin").classList.toggle("active", mode === "login");
  document.getElementById("tabRegister").classList.toggle("active", mode === "register");
  document.getElementById("registerExtras").hidden = mode === "login";
  document.getElementById("authHeading").textContent = t(mode === "login" ? "welcomeBack" : "createAccount");
  document.getElementById("authSubtext").textContent = t(mode === "login" ? "authSubLogin" : "authSubRegister");
  document.getElementById("authSubmitLabel").textContent = t(mode); authError.textContent = "";
}
document.getElementById("authForm").addEventListener("submit", async (e) => {
  e.preventDefault(); authError.textContent = "";
  const body = { username: document.getElementById("authUser").value.trim(), password: document.getElementById("authPass").value };
  if (authMode === "register") { body.daw = document.getElementById("authDaw").value; body.role = document.getElementById("authRole").value; }
  try {
    const res = await fetch(`/api/auth/${authMode}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const data = await res.json(); if (!res.ok) throw new Error(data.detail || "Error");
    onAuthenticated(data.token, data.user);
  } catch (err) { authError.textContent = err.message; }
});
function onAuthenticated(token, user) {
  authToken = token; currentUser = user; localStorage.setItem("sb_token", token);
  authOverlay.hidden = true; updateProfileUI(); connectWebSocket(); loadSocial();
}
document.getElementById("logoutBtn").addEventListener("click", async () => {
  await fetch("/api/auth/logout", { method: "POST", headers: authHeaders() });
  localStorage.removeItem("sb_token"); authToken = null; currentUser = null;
  if (ws) ws.close(); toggleDrawer(false); authOverlay.hidden = false;
});
(async function checkSession() {
  if (!authToken) { authOverlay.hidden = false; return; }
  try { const res = await fetch("/api/auth/me", { headers: authHeaders() }); if (!res.ok) throw new Error(); onAuthenticated(authToken, (await res.json()).user); }
  catch { localStorage.removeItem("sb_token"); authOverlay.hidden = false; }
})();

// ===================== WAVESURFER & SPEKTRUM =====================
const wavesurfer = WaveSurfer.create({
  container: "#waveform", waveColor: "#3a4154", progressColor: "#f0b243",
  cursorColor: "#f3f4f6", height: 92, barWidth: 2, barGap: 1, barRadius: 1,
});
const playBtn = document.getElementById("playBtn"), pinTimeBtn = document.getElementById("pinTimeBtn");

document.getElementById("practiceRate").addEventListener("change", (e) => {
  wavesurfer.setPlaybackRate(Number(e.target.value), true);
});
wavesurfer.on("audioprocess", (sec) => {
  document.getElementById("timecode").textContent = `${String(Math.floor(sec / 60)).padStart(2, "0")}:${(sec % 60).toFixed(1).padStart(4, "0")}`;
  pinTimeBtn.textContent = `+${formatSec(sec)}`;
  if (loopActive) {
    const s = Number(document.getElementById("trimStart").value) || 0, e = Number(document.getElementById("trimEnd").value) || 10;
    if (e > s && sec >= e) wavesurfer.setTime(s);
  }
});
wavesurfer.on("play", () => { playBtn.textContent = t("pause"); initSpectrum(); });
wavesurfer.on("pause", () => { playBtn.textContent = t("play"); });
playBtn.addEventListener("click", () => wavesurfer.playPause());

document.getElementById("toggleLoopBtn").addEventListener("click", (e) => {
  loopActive = !loopActive; e.target.textContent = loopActive ? t("loopOn") : t("loopOff");
  if (loopActive) wavesurfer.setTime(Number(document.getElementById("trimStart").value) || 0);
});
document.getElementById("trimExportBtn").addEventListener("click", async () => {
  if (!currentFile) return;
  const fd = new FormData(); fd.append("file", currentFile);
  fd.append("start_sec", document.getElementById("trimStart").value); fd.append("end_sec", document.getElementById("trimEnd").value);
  const res = await fetch("/api/trim", { method: "POST", body: fd });
  if (res.ok) { const d = await res.json(); const a = document.createElement("a"); a.href = d.url; a.download = d.filename; a.click(); }
});

function initSpectrum() {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  if (audioCtx.state === "suspended") audioCtx.resume();
  if (mediaSourceConnected) return;
  const mediaEl = wavesurfer.getMediaElement(); if (!mediaEl) return;
  const src = audioCtx.createMediaElementSource(mediaEl);
  analyserNode = audioCtx.createAnalyser(); analyserNode.fftSize = 128;
  src.connect(analyserNode); analyserNode.connect(audioCtx.destination); mediaSourceConnected = true;
}
let idleTick = 0;
(function drawSpectrumLoop() {
  requestAnimationFrame(drawSpectrumLoop);
  const canvas = document.getElementById("spectrumCanvas"); if (!canvas) return;
  const ctx = canvas.getContext("2d"), w = canvas.width = canvas.clientWidth || 400, h = canvas.height;
  ctx.fillStyle = "#08090c"; ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = "rgba(255,255,255,0.04)"; ctx.lineWidth = 1;
  [0.25, 0.5, 0.75].forEach((p) => { ctx.beginPath(); ctx.moveTo(0, h * p); ctx.lineTo(w, h * p); ctx.stroke(); });
  const bars = 48, barW = (w / bars) - 2;
  if (analyserNode && wavesurfer.isPlaying()) {
    const data = new Uint8Array(analyserNode.frequencyBinCount); analyserNode.getByteFrequencyData(data);
    for (let i = 0; i < bars; i++) { const val = (data[i] || 0) / 255, bh = Math.max(2, val * (h - 12)); ctx.fillStyle = val > 0.75 ? "#f0b243" : "#4b556b"; ctx.fillRect(i * (barW + 2), h - bh, Math.max(barW, 2), bh); }
  } else {
    idleTick += 0.03;
    for (let i = 0; i < bars; i++) { const bh = 4 + Math.abs(Math.sin(idleTick + i * 0.25)) * 10; ctx.fillStyle = "#1c202b"; ctx.fillRect(i * (barW + 2), h - bh, Math.max(barW, 2), bh); }
  }
})();

// ===================== ANALYZER =====================
const fileInput = document.getElementById("fileInput"), dropZone = document.getElementById("dropZone");
document.getElementById("openFileBtn").addEventListener("click", () => fileInput.click());
dropZone.addEventListener("click", (e) => { if (!currentFile && !e.target.closest("button")) fileInput.click(); });
dropZone.addEventListener("dragover", (e) => { e.preventDefault(); dropZone.classList.add("dragover"); });
dropZone.addEventListener("dragleave", () => dropZone.classList.remove("dragover"));
dropZone.addEventListener("drop", (e) => { e.preventDefault(); dropZone.classList.remove("dragover"); if (e.dataTransfer.files.length) loadAudioFile(e.dataTransfer.files[0]); });
fileInput.addEventListener("change", (e) => { if (e.target.files.length) loadAudioFile(e.target.files[0]); });
const setBar = (vId, bId, pct) => { document.getElementById(vId).textContent = `${pct}%`; document.getElementById(bId).style.width = `${pct}%`; };

async function loadAudioFile(file) {
  currentFile = file; document.getElementById("waveEmpty").hidden = true; document.getElementById("quickGuide").hidden = true;
  document.getElementById("trackName").textContent = file.name;
  document.getElementById("trackSub").textContent = `${(file.size / 1024 / 1024).toFixed(2)} MB`;
  document.getElementById("statusMsg").textContent = t("analyzing");
  playBtn.disabled = false; pinTimeBtn.disabled = false;
  ["runStemsBtn", "processBtn", "runMasterBtn", "trimExportBtn", "exportMidiBtn", "exportCardBtn"].forEach((id) => { document.getElementById(id).disabled = false; });
  wavesurfer.load(URL.createObjectURL(file));

  const fd = new FormData(); fd.append("file", file);
  try {
    const data = await (await fetch("/api/analyze", { method: "POST", headers: authHeaders(), body: fd })).json();
    lastAnalysis = data;
    document.getElementById("bpmVal").textContent = data.bpm;
    document.getElementById("barSub").textContent = `BPM • 1 Bar = ${data.bar_sec}s`;
    document.getElementById("keyVal").textContent = data.key;
    document.getElementById("scaleText").textContent = data.scale_notes.join(" ");
    document.getElementById("camelotVal").textContent = data.camelot;
    document.getElementById("compatVal").textContent = data.compatible_camelot.join(" / ");
    document.getElementById("lufsVal").textContent = `${data.loudness_db} dB`;
    document.getElementById("peakVal").textContent = `${t("peak")}: ${data.peak_db} dB | DR ${data.dynamic_range}`;
    const badge = document.getElementById("streamingBadge"); badge.hidden = false;
    badge.textContent = data.loudness_db > -9 ? "Club / Loud" : (data.loudness_db >= -16 ? "Spotify OK" : "Dynamic");
    setBar("vEnergy", "bEnergy", data.mood.energy); setBar("vDance", "bDance", data.mood.danceability);
    setBar("vValence", "bValence", data.mood.valence); setBar("vBright", "bBright", data.mood.brightness);
    setBar("vSub", "bSub", data.freq_bands.sub); setBar("vBass", "bBass", data.freq_bands.bass);
    setBar("vMid", "bMid", data.freq_bands.mid); setBar("vHigh", "bHigh", data.freq_bands.high);
    document.getElementById("mixTip").textContent = t(`tip_${data.freq_bands.tip_key}`);
    if (data.stereo) document.getElementById("stereoInfo").textContent = `Stereo ${data.stereo.width}% • Phase ${data.stereo.correlation}`;
    if (data.penalties) {
      document.getElementById("penSpot").textContent = `${data.penalties.spotify} dB`;
      document.getElementById("penYt").textContent = `${data.penalties.youtube} dB`;
      document.getElementById("penApple").textContent = `${data.penalties.apple} dB`;
    }
    if (data.sections && data.sections.length) {
      const ss = document.getElementById("sectionsStrip"); ss.hidden = false;
      ss.innerHTML = data.sections.map((s) => `<div class="sec-block ${s.label === "Drop" ? "drop" : ""}" data-sec="${s.start}">${s.label} (${formatSec(s.start)})</div>`).join("");
      ss.querySelectorAll(".sec-block").forEach((el) => el.addEventListener("click", (ev) => { ev.stopPropagation(); wavesurfer.setTime(Number(el.dataset.sec)); }));
    }
    document.getElementById("trimEnd").value = Math.min(16, Math.round(data.duration_sec));
    document.getElementById("d4").textContent = data.delay_ms["1/4"]; document.getElementById("d8").textContent = data.delay_ms["1/8"];
    document.getElementById("d8d").textContent = data.delay_ms["1/8D"]; document.getElementById("d16").textContent = data.delay_ms["1/16"];
    document.getElementById("metroBpm").value = Math.round(data.bpm);
    const strip = document.getElementById("chordStrip");
    if (data.chords && data.chords.length) {
      strip.innerHTML = data.chords.map((c) => `<div class="chord-chip" data-sec="${c.start}"><b>${c.chord}</b><span>${formatSec(c.start)}</span></div>`).join("");
      strip.querySelectorAll(".chord-chip").forEach((el) => el.addEventListener("click", () => wavesurfer.setTime(Number(el.dataset.sec))));
    }
    renderCamelotWheel(data.camelot, data.compatible_camelot); highlightPiano(data.scale_notes, data.key);
    document.getElementById("statusMsg").textContent = `${t("done")} (${data.duration_sec}s)`;
    document.getElementById("shareAnalysisBtn").disabled = false;
  } catch { document.getElementById("statusMsg").textContent = "Error"; }
}

// PNG Kart, MIDI & Önizleme
document.getElementById("exportCardBtn").addEventListener("click", (e) => {
  e.stopPropagation(); if (!lastAnalysis) return;
  const c = document.createElement("canvas"); c.width = 800; c.height = 420; const ctx = c.getContext("2d");
  ctx.fillStyle = "#08090c"; ctx.fillRect(0, 0, 800, 420); ctx.strokeStyle = "#262b38"; ctx.lineWidth = 2; ctx.strokeRect(20, 20, 760, 380);
  ctx.fillStyle = "#f0b243"; ctx.font = "bold 16px monospace"; ctx.fillText("SONICBAT STUDIO // ANALYSIS CARD", 48, 62);
  ctx.fillStyle = "#f3f4f6"; ctx.font = "bold 28px sans-serif"; ctx.fillText(lastAnalysis.filename.slice(0, 42), 48, 110);
  ctx.fillStyle = "#949cb0"; ctx.font = "18px monospace";
  ctx.fillText(`BPM: ${lastAnalysis.bpm} | KEY: ${lastAnalysis.key} | CAMELOT: ${lastAnalysis.camelot}`, 48, 165);
  ctx.fillText(`RMS: ${lastAnalysis.loudness_db} dB | PEAK: ${lastAnalysis.peak_db} dB | DR: ${lastAnalysis.dynamic_range}`, 48, 205);
  ctx.fillStyle = "#34d399"; ctx.fillText(`ENERGY: ${lastAnalysis.mood.energy}%  DANCE: ${lastAnalysis.mood.danceability}%  VALENCE: ${lastAnalysis.mood.valence}%`, 48, 255);
  ctx.fillStyle = "#f3f4f6"; ctx.fillText(`CHORDS: ${(lastAnalysis.chords || []).slice(0, 8).map((x) => x.chord).join(" → ")}`, 48, 315);
  const a = document.createElement("a"); a.href = c.toDataURL("image/png"); a.download = `${lastAnalysis.filename}_card.png`; a.click();
});
document.getElementById("exportMidiBtn").addEventListener("click", async () => {
  if (!lastAnalysis || !lastAnalysis.chords) return;
  const res = await fetch("/api/export-midi", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ bpm: lastAnalysis.bpm, chords: lastAnalysis.chords, filename: lastAnalysis.filename }) });
  const a = document.createElement("a"); a.href = URL.createObjectURL(await res.blob()); a.download = `${lastAnalysis.filename.replace(/\.[^/.]+$/, "")}_chords.mid`; a.click();
});
document.getElementById("previewDetectedChordsBtn").addEventListener("click", () => {
  if (!lastAnalysis || !lastAnalysis.chords) return;
  const chips = document.querySelectorAll("#chordStrip .chord-chip");
  lastAnalysis.chords.slice(0, 12).forEach((c, idx) => {
    setTimeout(() => { chips.forEach((el) => el.classList.remove("playing")); if (chips[idx]) chips[idx].classList.add("playing"); playChord(c.chord, 0); }, idx * 800);
  });
  setTimeout(() => chips.forEach((el) => el.classList.remove("playing")), Math.min(12, lastAnalysis.chords.length) * 800 + 500);
});

// Tap Tempo, Camelot, 2 Oktav Piyano
let taps = [];
document.getElementById("tapBtn").addEventListener("click", (e) => {
  const now = performance.now(); if (taps.length && now - taps[taps.length - 1] > 2000) taps = [];
  taps.push(now); if (taps.length >= 2) { const d = taps.slice(1).map((v, i) => v - taps[i]); e.target.textContent = `Tap: ${Math.round(60000 / (d.reduce((a, b) => a + b, 0) / d.length))}`; }
});
function renderCamelotWheel(activeCode = null, compatCodes = []) {
  const container = document.getElementById("camelotWheel"), cx = 100, cy = 100; let svg = `<svg viewBox="0 0 200 200">`;
  const arcPath = (r1, r2, s, e) => { const rad = (d) => (d - 90) * Math.PI / 180, p = (r, a) => `${cx + r * Math.cos(rad(a))},${cy + r * Math.sin(rad(a))}`; return `M${p(r2, s)} A${r2},${r2} 0 0,1 ${p(r2, e)} L${p(r1, e)} A${r1},${r1} 0 0,0 ${p(r1, s)} Z`; };
  for (let i = 0; i < 12; i++) {
    const num = i + 1, a1 = i * 30, a2 = a1 + 29, mr = ((a1 + 14.5) - 90) * Math.PI / 180;
    [["B", 68, 96, 82], ["A", 38, 66, 52]].forEach(([l, r1, r2, rt]) => {
      const code = `${num}${l}`; let fill = "#161922", tc = "#949cb0";
      if (code === activeCode) { fill = "#f0b243"; tc = "#08090c"; } else if (compatCodes.includes(code)) { fill = "#2c3140"; tc = "#f3f4f6"; }
      svg += `<g class="wheel-seg" data-code="${code}"><path d="${arcPath(r1, r2, a1, a2)}" fill="${fill}" stroke="#08090c" stroke-width="1"/><text x="${cx + rt * Math.cos(mr)}" y="${cy + rt * Math.sin(mr) + 3}" text-anchor="middle" fill="${tc}" font-size="8" font-family="JetBrains Mono">${code}</text></g>`;
    });
  }
  svg += `<circle cx="100" cy="100" r="34" fill="#08090c" stroke="#222632"/><text x="100" y="103" text-anchor="middle" fill="#f3f4f6" font-size="11" font-family="JetBrains Mono">${activeCode || "--"}</text></svg>`;
  container.innerHTML = svg;
  container.querySelectorAll(".wheel-seg").forEach((el) => el.addEventListener("click", () => {
    const c = el.dataset.code, n = parseInt(c), l = c.slice(-1), comps = [`${n === 1 ? 12 : n - 1}${l}`, `${n === 12 ? 1 : n + 1}${l}`, `${n}${l === "A" ? "B" : "A"}`];
    document.getElementById("wheelInfo").textContent = `${c} → ${comps.join(", ")}`; renderCamelotWheel(c, comps);
  }));
}
renderCamelotWheel();

const NOTES_LIST = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
const NOTES_FREQ = { C: 261.63, "C#": 277.18, D: 293.66, "D#": 311.13, E: 329.63, F: 349.23, "F#": 369.99, G: 392.0, "G#": 415.3, A: 440.0, "A#": 466.16, B: 493.88 };
function playNote(freq, delay = 0, dur = 0.65) {
  const ctx = audioCtx || new (window.AudioContext || window.webkitAudioContext)(); audioCtx = ctx; if (ctx.state === "suspended") ctx.resume();
  const osc = ctx.createOscillator(), g = ctx.createGain(); osc.type = "triangle"; osc.frequency.value = freq;
  const start = ctx.currentTime + delay; g.gain.setValueAtTime(0.18, start); g.gain.exponentialRampToValueAtTime(0.001, start + dur);
  osc.connect(g); g.connect(ctx.destination); osc.start(start); osc.stop(start + dur);
}
(function buildPiano() {
  const piano = document.getElementById("pianoKeyboard"); piano.innerHTML = "";
  const whiteNotes = ["C", "D", "E", "F", "G", "A", "B"], blackOffsets = [["C#", 0.72], ["D#", 1.72], ["F#", 3.72], ["G#", 4.72], ["A#", 5.72]];
  for (let oct = 0; oct < 2; oct++) {
    const mult = oct === 0 ? 1 : 2;
    whiteNotes.forEach((n) => { const k = document.createElement("div"); k.className = "key-white"; k.dataset.note = n; k.textContent = `${n}${oct + 4}`; k.addEventListener("mousedown", () => playNote(NOTES_FREQ[n] * mult)); piano.appendChild(k); });
    blackOffsets.forEach(([n, pos]) => { const k = document.createElement("div"); k.className = "key-black"; k.dataset.note = n; k.style.left = `${((oct * 7 + pos) / 14) * 100}%`; k.textContent = n; k.addEventListener("mousedown", (e) => { e.stopPropagation(); playNote(NOTES_FREQ[n] * mult); }); piano.appendChild(k); });
  }
})();
function highlightPiano(scaleNotes, keyLabel) {
  document.getElementById("pianoKeyLabel").textContent = keyLabel;
  document.querySelectorAll("#pianoKeyboard [data-note]").forEach((el) => el.classList.toggle("in-scale", scaleNotes.includes(el.dataset.note)));
}

// ===================== HIZLI YIN MİKROFON TUNER + CİHAZ SEÇİCİ + OSİLOSKOP =====================
async function populateMicDevices() {
  if (!navigator.mediaDevices || !navigator.mediaDevices.enumerateDevices) return;
  const devices = await navigator.mediaDevices.enumerateDevices();
  const sel = document.getElementById("micSelect");
  const prev = sel.value;
  sel.innerHTML = `<option value="">${t("defaultMic")}</option>`;
  devices.filter((d) => d.kind === "audioinput").forEach((d, idx) => {
    const opt = document.createElement("option");
    opt.value = d.deviceId;
    opt.textContent = d.label || `Mikrofon ${idx + 1}`;
    sel.appendChild(opt);
  });
  if (prev) sel.value = prev;
}
populateMicDevices();

function detectPitchFastYIN(buffer, sampleRate) {
  let rms = 0;
  for (let i = 0; i < buffer.length; i++) rms += buffer[i] * buffer[i];
  rms = Math.sqrt(rms / buffer.length);
  if (rms < 0.0015) return { freq: -1, rms };

  const minTau = Math.max(16, Math.floor(sampleRate / 1100));
  const maxTau = Math.min(760, Math.floor(sampleRate / 65));
  const win = 768;
  const yin = new Float32Array(maxTau + 2);

  let runningSum = 0;
  yin[0] = 1;
  for (let tau = 1; tau <= maxTau; tau++) {
    let sum = 0;
    for (let i = 0; i < win; i++) {
      const diff = buffer[i] - buffer[i + tau];
      sum += diff * diff;
    }
    runningSum += sum;
    yin[tau] = runningSum ? (sum * tau) / runningSum : 1;
  }

  let bestTau = -1;
  for (let tau = minTau; tau < maxTau; tau++) {
    if (yin[tau] < 0.22) {
      while (tau + 1 < maxTau && yin[tau + 1] < yin[tau]) tau++;
      bestTau = tau;
      break;
    }
  }
  if (bestTau === -1) return { freq: -1, rms };
  const s0 = yin[bestTau - 1], s1 = yin[bestTau], s2 = yin[bestTau + 1];
  const denom = 2 * (2 * s1 - s2 - s0);
  const betterTau = denom !== 0 ? bestTau + (s2 - s0) / denom : bestTau;
  return { freq: sampleRate / betterTau, rms };
}

let micStream = null, micAnim = null, tunerCtx = null;
document.getElementById("micTunerBtn").addEventListener("click", async (e) => {
  const errEl = document.getElementById("micError"); errEl.textContent = "";
  if (micStream) {
    micStream.getTracks().forEach((tr) => tr.stop()); micStream = null; cancelAnimationFrame(micAnim);
    e.target.textContent = t("startMic");
    document.getElementById("tunerNote").textContent = "--";
    document.getElementById("tunerFreq").textContent = "0.0 Hz • 0¢";
    document.getElementById("micVuFill").style.width = "0%";
    document.getElementById("centsNeedle").style.left = "50%";
    return;
  }
  try {
    const devId = document.getElementById("micSelect").value;
    const constraints = devId ? { audio: { deviceId: { exact: devId }, autoGainControl: true } } : { audio: { autoGainControl: true } };
    micStream = await navigator.mediaDevices.getUserMedia(constraints);
    await populateMicDevices();

    tunerCtx = new (window.AudioContext || window.webkitAudioContext)();
    await tunerCtx.resume();
    const src = tunerCtx.createMediaStreamSource(micStream);
    const an = tunerCtx.createAnalyser();
    an.fftSize = 2048;
    src.connect(an);
    const buf = new Float32Array(an.fftSize);
    const scope = document.getElementById("micScopeCanvas");
    const sCtx = scope.getContext("2d");
    e.target.textContent = t("stopMic");

    const tick = () => {
      if (!micStream) return;
      an.getFloatTimeDomainData(buf);

      // Canlı osiloskop çizimi
      const sw = scope.width = scope.clientWidth || 300, sh = scope.height;
      sCtx.fillStyle = "#08090c"; sCtx.fillRect(0, 0, sw, sh);
      sCtx.strokeStyle = "#f0b243"; sCtx.lineWidth = 1.4; sCtx.beginPath();
      const step = Math.floor(buf.length / sw) || 1;
      for (let x = 0; x < sw; x++) {
        const y = (0.5 + buf[x * step] * 2.2) * sh;
        x === 0 ? sCtx.moveTo(x, y) : sCtx.lineTo(x, y);
      }
      sCtx.stroke();

      const { freq, rms } = detectPitchFastYIN(buf, tunerCtx.sampleRate);
      document.getElementById("micVuFill").style.width = `${Math.min(100, Math.round(rms * 850))}%`;

      if (freq > 65 && freq < 1150) {
        const midiFloat = 12 * Math.log2(freq / 440) + 69;
        const midi = Math.round(midiFloat);
        const cents = Math.round((midiFloat - midi) * 100);
        document.getElementById("tunerNote").textContent = NOTES_LIST[((midi % 12) + 12) % 12] + (Math.floor(midi / 12) - 1);
        document.getElementById("tunerFreq").textContent = `${freq.toFixed(1)} Hz • ${cents >= 0 ? "+" : ""}${cents}¢`;
        const needle = document.getElementById("centsNeedle");
        needle.style.left = `${Math.max(4, Math.min(96, 50 + cents * 0.9))}%`;
        needle.style.background = Math.abs(cents) <= 8 ? "#34d399" : "#f0b243";
      }
      micAnim = requestAnimationFrame(tick);
    };
    tick();
  } catch (err) {
    errEl.textContent = `${err.name}: ${err.message}`;
  }
});

// ===================== GERÇEK PCM WAV MİKROFON KAYDEDİCİ =====================
function encodePCMToWav(samples, sampleRate) {
  const buf = new ArrayBuffer(44 + samples.length * 2), v = new DataView(buf);
  const ws = (off, str) => { for (let i = 0; i < str.length; i++) v.setUint8(off + i, str.charCodeAt(i)); };
  ws(0, "RIFF"); v.setUint32(4, 36 + samples.length * 2, true); ws(8, "WAVE"); ws(12, "fmt ");
  v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, sampleRate, true); v.setUint32(28, sampleRate * 2, true);
  v.setUint16(32, 2, true); v.setUint16(34, 16, true); ws(36, "data"); v.setUint32(40, samples.length * 2, true);
  let off = 44;
  for (let i = 0; i < samples.length; i++, off += 2) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    v.setInt16(off, s < 0 ? s * 0x8000 : s * 0x7FFF, true);
  }
  return new Blob([v], { type: "audio/wav" });
}

let recStream = null, recCtx = null, recProc = null, recBuffers = [], lastRecBlob = null;
document.getElementById("recToggleBtn").addEventListener("click", async (e) => {
  if (recStream) {
    recProc.disconnect(); recStream.getTracks().forEach((tr) => tr.stop());
    const totalLen = recBuffers.reduce((a, b) => a + b.length, 0);
    const merged = new Float32Array(totalLen); let offset = 0;
    recBuffers.forEach((b) => { merged.set(b, offset); offset += b.length; });
    lastRecBlob = encodePCMToWav(merged, recCtx.sampleRate);
    recStream = null; recCtx.close();
    const url = URL.createObjectURL(lastRecBlob);
    document.getElementById("recAudio").src = url;
    document.getElementById("downloadRecBtn").href = url;
    document.getElementById("downloadRecBtn").download = "sonicbat_mic.wav";
    document.getElementById("recResult").hidden = false;
    e.target.textContent = t("startRec");
    return;
  }
  try {
    const devId = document.getElementById("micSelect").value;
    recStream = await navigator.mediaDevices.getUserMedia(devId ? { audio: { deviceId: { exact: devId } } } : { audio: true });
    recCtx = new (window.AudioContext || window.webkitAudioContext)();
    await recCtx.resume();
    const src = recCtx.createMediaStreamSource(recStream);
    recProc = recCtx.createScriptProcessor(4096, 1, 1);
    const mute = recCtx.createGain(); mute.gain.value = 0;
    recBuffers = [];
    recProc.onaudioprocess = (ev) => recBuffers.push(new Float32Array(ev.inputBuffer.getChannelData(0)));
    src.connect(recProc); recProc.connect(mute); mute.connect(recCtx.destination);
    e.target.textContent = t("stopRec");
  } catch (err) { showToast(err.message); }
});
document.getElementById("analyzeRecBtn").addEventListener("click", () => {
  if (!lastRecBlob) return;
  const file = new File([lastRecBlob], "mic_recording.wav", { type: "audio/wav" });
  document.querySelector('.nav-item[data-view="analyze"]').click();
  loadAudioFile(file);
});

// ===================== VİDEO HIZLANDIRICI (0.25x – 4.0x) & SES ÇIKARICI =====================
let currentVideoFile = null;
const videoPlayer = document.getElementById("videoPlayer");
const videoSlider = document.getElementById("videoSpeedSlider");
const videoKeepPitch = document.getElementById("videoKeepPitch");

function setVideoSpeed(val) {
  const sp = Math.max(0.25, Math.min(4.0, Number(val)));
  videoSlider.value = sp;
  document.getElementById("videoSpeedVal").textContent = `${sp.toFixed(2)}x`;
  if (videoPlayer.src) {
    videoPlayer.playbackRate = sp;
    videoPlayer.preservesPitch = videoKeepPitch.checked;
  }
  document.querySelectorAll(".speed-pill").forEach((p) => p.classList.toggle("active", Math.abs(Number(p.dataset.vspeed) - sp) < 0.01));
}
document.querySelectorAll(".speed-pill").forEach((p) => p.addEventListener("click", () => setVideoSpeed(p.dataset.vspeed)));
videoSlider.addEventListener("input", (e) => setVideoSpeed(e.target.value));
videoKeepPitch.addEventListener("change", () => setVideoSpeed(videoSlider.value));

document.getElementById("videoSelectBtn").addEventListener("click", () => document.getElementById("videoInput").click());
document.getElementById("videoEmpty").addEventListener("click", () => document.getElementById("videoInput").click());
document.getElementById("videoInput").addEventListener("change", (e) => {
  const f = e.target.files[0]; if (!f) return;
  currentVideoFile = f;
  document.getElementById("videoEmpty").hidden = true;
  videoPlayer.hidden = false;
  videoPlayer.src = URL.createObjectURL(f);
  setVideoSpeed(videoSlider.value);
  ["exportVideoBtn", "extractVideoAudioBtn", "sendVideoToAnalyzerBtn"].forEach((id) => { document.getElementById(id).disabled = false; });
});

document.getElementById("exportVideoBtn").addEventListener("click", async () => {
  if (!currentVideoFile) return;
  const st = document.getElementById("videoStatus"); st.textContent = t("analyzing");
  const fd = new FormData(); fd.append("file", currentVideoFile); fd.append("speed", videoSlider.value);
  try {
    const res = await fetch("/api/video-speed", { method: "POST", body: fd }), data = await res.json();
    if (!res.ok) throw new Error(data.detail);
    document.getElementById("videoOutName").textContent = data.filename;
    document.getElementById("downloadVideoLink").href = data.url;
    document.getElementById("videoOutBox").hidden = false;
    st.textContent = t("done");
  } catch (err) { st.textContent = err.message; }
});

document.getElementById("extractVideoAudioBtn").addEventListener("click", async () => {
  if (!currentVideoFile) return;
  const st = document.getElementById("videoStatus"); st.textContent = t("analyzing");
  const fd = new FormData(); fd.append("file", currentVideoFile);
  try {
    const res = await fetch("/api/video-extract-audio", { method: "POST", body: fd }), data = await res.json();
    if (!res.ok) throw new Error(data.detail);
    const a = document.createElement("a"); a.href = data.url; a.download = data.filename; a.click();
    st.textContent = t("done");
  } catch (err) { st.textContent = err.message; }
});

document.getElementById("sendVideoToAnalyzerBtn").addEventListener("click", async () => {
  if (!currentVideoFile) return;
  const st = document.getElementById("videoStatus"); st.textContent = t("analyzing");
  const fd = new FormData(); fd.append("file", currentVideoFile);
  try {
    const res = await fetch("/api/video-extract-audio", { method: "POST", body: fd }), data = await res.json();
    if (!res.ok) throw new Error(data.detail);
    const blob = await (await fetch(data.url)).blob();
    const audioFile = new File([blob], `${currentVideoFile.name}.wav`, { type: "audio/wav" });
    document.querySelector('.nav-item[data-view="analyze"]').click();
    loadAudioFile(audioFile);
    st.textContent = t("done");
  } catch (err) { st.textContent = err.message; }
});

// ===================== AKOR ÜRETİCİ, 808, MASTER, STEMS, BATCH, MASHUP =====================
const PROG_PATTERNS = { pop: [[0, ""], [7, ""], [9, "m"], [5, ""]], trap: [[0, "m"], [8, ""], [3, ""], [10, ""]], drill: [[0, "m"], [10, ""], [8, ""], [7, ""]], lofi: [[0, "m"], [5, "m"], [10, ""], [3, ""]], edm: [[9, "m"], [5, ""], [0, ""], [7, ""]], rnb: [[2, "m"], [7, ""], [0, ""], [9, "m"]] };
let generatedChords = [];
function renderProg() {
  const rootIdx = NOTES_LIST.indexOf(document.getElementById("genRoot").value), pat = PROG_PATTERNS[document.getElementById("genStyle").value];
  generatedChords = pat.map(([off, suf], idx) => ({ chord: `${NOTES_LIST[(rootIdx + off) % 12]}${suf}`, start: idx * 2, end: (idx + 1) * 2 }));
  document.getElementById("genProgStrip").innerHTML = generatedChords.map((c, i) => `<div class="chord-chip" data-idx="${i}"><b>${c.chord}</b><span>Bar ${i + 1}</span></div>`).join("");
  document.querySelectorAll("#genProgStrip .chord-chip").forEach((el) => el.addEventListener("click", () => playChord(generatedChords[el.dataset.idx].chord, 0)));
}
function playChord(name, delay = 0, arp = false) {
  const isMin = name.endsWith("m"), root = isMin ? name.slice(0, -1) : name, idx = NOTES_LIST.indexOf(root);
  [0, isMin ? 3 : 4, 7].forEach((step, nIdx) => { const semi = idx + step; playNote(NOTES_FREQ[NOTES_LIST[semi % 12]] * (semi >= 12 ? 2 : 1), delay + (arp ? nIdx * 0.16 : 0), 0.85); });
}
document.getElementById("genRoot").addEventListener("change", renderProg); document.getElementById("genStyle").addEventListener("change", renderProg);
document.getElementById("playProgBtn").addEventListener("click", () => generatedChords.forEach((c, i) => playChord(c.chord, i * 0.9, false)));
document.getElementById("playArpBtn").addEventListener("click", () => generatedChords.forEach((c, i) => playChord(c.chord, i * 0.9, true)));
document.getElementById("exportProgMidiBtn").addEventListener("click", async () => {
  const res = await fetch("/api/export-midi", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ bpm: 120, chords: generatedChords, filename: "sonicbat_progression" }) });
  const a = document.createElement("a"); a.href = URL.createObjectURL(await res.blob()); a.download = "progression.mid"; a.click();
});
renderProg();

function play808Tone(freqHz) {
  const ctx = audioCtx || new (window.AudioContext || window.webkitAudioContext)(); audioCtx = ctx; if (ctx.state === "suspended") ctx.resume();
  const osc = ctx.createOscillator(), g = ctx.createGain(); osc.type = "sine";
  osc.frequency.setValueAtTime(freqHz * 2.2, ctx.currentTime); osc.frequency.exponentialRampToValueAtTime(freqHz, ctx.currentTime + 0.055);
  g.gain.setValueAtTime(0.55, ctx.currentTime); g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.95);
  osc.connect(g); g.connect(ctx.destination); osc.start(); osc.stop(ctx.currentTime + 0.95);
}
(function init808() {
  const fSel = document.getElementById("tuneFrom"), tSel = document.getElementById("tuneTo");
  NOTES_LIST.forEach((n) => { fSel.innerHTML += `<option>${n}</option>`; tSel.innerHTML += `<option>${n}</option>`; });
  const calc = () => { let diff = NOTES_LIST.indexOf(tSel.value) - NOTES_LIST.indexOf(fSel.value); if (diff > 6) diff -= 12; if (diff < -6) diff += 12; document.getElementById("tuneShiftOut").textContent = `${diff > 0 ? "+" : ""}${diff} st`; };
  fSel.addEventListener("change", calc); tSel.addEventListener("change", calc);
  const grid = document.getElementById("subFreqGrid");
  NOTES_LIST.forEach((n, i) => { const hz = 32.703 * Math.pow(2, i / 12), cell = document.createElement("div"); cell.className = "sub-freq-cell"; cell.innerHTML = `<b>${n}1</b><span>${hz.toFixed(1)}Hz</span>`; cell.addEventListener("click", () => play808Tone(hz)); grid.appendChild(cell); });
})();

document.getElementById("bassRange").addEventListener("input", (e) => { document.getElementById("bassReadout").textContent = `${e.target.value} dB`; });
document.getElementById("highRange").addEventListener("input", (e) => { document.getElementById("highReadout").textContent = `${e.target.value} dB`; });
document.getElementById("runMasterBtn").addEventListener("click", async () => {
  if (!currentFile) return; const st = document.getElementById("masterStatus"); st.textContent = t("analyzing");
  const fd = new FormData(); fd.append("file", currentFile); fd.append("preset", document.getElementById("masterPreset").value);
  fd.append("bass_db", document.getElementById("bassRange").value); fd.append("high_db", document.getElementById("highRange").value);
  fd.append("trim_silence", document.getElementById("fxTrimSilence").checked); fd.append("reverse", document.getElementById("fxReverse").checked);
  fd.append("audio_8d", document.getElementById("fx8D").checked); fd.append("out_format", document.getElementById("masterFormat").value);
  try { const res = await fetch("/api/master", { method: "POST", body: fd }), data = await res.json(); if (!res.ok) throw new Error(data.detail); document.getElementById("masterAudio").src = data.url; document.getElementById("downloadMaster").href = data.url; document.getElementById("masterResult").hidden = false; st.textContent = t("done"); } catch (err) { st.textContent = err.message; }
});

const pitchRange = document.getElementById("pitchRange"), speedRange = document.getElementById("speedRange"), reverbCheck = document.getElementById("reverbCheck");
const updRead = () => { document.getElementById("pitchReadout").textContent = `${pitchRange.value > 0 ? "+" : ""}${pitchRange.value} st`; document.getElementById("speedReadout").textContent = `${Number(speedRange.value).toFixed(2)}x`; };
pitchRange.addEventListener("input", updRead); speedRange.addEventListener("input", updRead);
document.querySelectorAll("[data-preset]").forEach((b) => b.addEventListener("click", () => {
  if (b.dataset.preset === "slowed") { pitchRange.value = -2; speedRange.value = 0.85; reverbCheck.checked = true; }
  else if (b.dataset.preset === "spedup") { pitchRange.value = 2; speedRange.value = 1.2; reverbCheck.checked = false; }
  else { pitchRange.value = 0; speedRange.value = 1; reverbCheck.checked = false; } updRead();
}));
document.getElementById("processBtn").addEventListener("click", async () => {
  if (!currentFile) return; const st = document.getElementById("processStatus"); st.textContent = t("analyzing");
  const fd = new FormData(); fd.append("file", currentFile); fd.append("semitones", pitchRange.value); fd.append("speed", speedRange.value); fd.append("reverb", reverbCheck.checked);
  try { const res = await fetch("/api/process", { method: "POST", body: fd }), data = await res.json(); if (!res.ok) throw new Error(data.detail); document.getElementById("processedAudio").src = data.url; document.getElementById("downloadProcessed").href = data.url; document.getElementById("processedResult").hidden = false; st.textContent = t("done"); } catch (err) { st.textContent = err.message; }
});

document.getElementById("runStemsBtn").addEventListener("click", async () => {
  if (!currentFile) return; const st = document.getElementById("stemStatus"), list = document.getElementById("stemsList"); st.textContent = t("analyzing"); list.innerHTML = "";
  const fd = new FormData(); fd.append("file", currentFile);
  try {
    const res = await fetch("/api/stems", { method: "POST", body: fd }), data = await res.json(); if (!res.ok) throw new Error(data.detail); st.textContent = t("done");
    Object.entries(data.stems).forEach(([name, url]) => {
      const row = document.createElement("div"); row.className = "stem-row";
      row.innerHTML = `<span class="stem-name">${name}</span><audio controls src="${url}" style="width:100%;height:32px;"></audio><input type="range" min="0" max="1" step="0.05" value="1" /><a class="btn-ghost btn-xs" href="${url}" download="${name}.wav">WAV</a>`;
      const aud = row.querySelector("audio"); row.querySelector("input").addEventListener("input", (e) => { aud.volume = e.target.value; }); list.appendChild(row);
    });
  } catch (err) { st.textContent = err.message; }
});

let lastBatchResults = [];
document.getElementById("batchSelectBtn").addEventListener("click", () => document.getElementById("batchInput").click());
document.getElementById("batchInput").addEventListener("change", async (e) => {
  const files = Array.from(e.target.files); if (!files.length) return;
  const st = document.getElementById("batchStatus"); st.textContent = `${t("analyzing")} (${files.length})`;
  const fd = new FormData(); files.forEach((f) => fd.append("files", f));
  try {
    const data = await (await fetch("/api/analyze-batch", { method: "POST", body: fd })).json(); lastBatchResults = data.results;
    document.getElementById("batchBody").innerHTML = data.results.map((r) => r.error ? `<tr><td>${r.filename}</td><td colspan="4">${r.error}</td></tr>` : `<tr><td>${r.filename}</td><td>${r.bpm}</td><td>${r.key}</td><td class="accent">${r.camelot}</td><td>${r.suggested_name}</td></tr>`).join("");
    document.getElementById("batchTable").hidden = false; document.getElementById("batchCsvBtn").disabled = false; st.textContent = `${t("done")} (${data.results.length})`;
  } catch { st.textContent = "Error"; }
});
document.getElementById("batchCsvBtn").addEventListener("click", () => {
  const rows = [["Filename", "BPM", "Key", "Camelot", "SuggestedName"]];
  lastBatchResults.forEach((r) => { if (!r.error) rows.push([r.filename, r.bpm, r.key, r.camelot, r.suggested_name]); });
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([rows.map((r) => r.map((v) => `"${v}"`).join(",")).join("\n")], { type: "text/csv" })); a.download = "sonicbat_batch.csv"; a.click();
});

const deckData = { A: null, B: null };
async function loadDeck(slot, file) {
  const aud = document.getElementById(`deck${slot}Audio`), info = document.getElementById(`deck${slot}Info`);
  aud.src = URL.createObjectURL(file); aud.playbackRate = 1.0; info.textContent = `${file.name} — ${t("analyzing")}`;
  const fd = new FormData(); fd.append("file", file);
  const d = await (await fetch("/api/analyze", { method: "POST", body: fd })).json();
  deckData[slot] = d; info.textContent = `${file.name} | ${d.bpm} BPM • ${d.key} (${d.camelot})`;
  if (deckData.A && deckData.B) {
    document.getElementById("syncBpmBtn").disabled = false;
    const bpmScore = Math.max(0, 100 - Math.abs(deckData.A.bpm - deckData.B.bpm) * 2.5);
    const harmScore = deckData.A.camelot === deckData.B.camelot ? 100 : (deckData.A.compatible_camelot.includes(deckData.B.camelot) ? 90 : 40);
    document.getElementById("mashupScore").textContent = `${t("match")}: ${Math.round(bpmScore * 0.45 + harmScore * 0.55)}%`;
  }
}
document.getElementById("syncBpmBtn").addEventListener("click", () => {
  if (!deckData.A || !deckData.B) return;
  document.getElementById("deckBAudio").playbackRate = Math.max(0.5, Math.min(2.0, deckData.A.bpm / deckData.B.bpm));
  showToast(`BPM Sync → ${deckData.A.bpm} BPM`);
});
document.getElementById("loadDeckABtn").addEventListener("click", () => document.getElementById("deckAInput").click());
document.getElementById("loadDeckBBtn").addEventListener("click", () => document.getElementById("deckBInput").click());
document.getElementById("deckAInput").addEventListener("change", (e) => { if (e.target.files[0]) loadDeck("A", e.target.files[0]); });
document.getElementById("deckBInput").addEventListener("change", (e) => { if (e.target.files[0]) loadDeck("B", e.target.files[0]); });
document.getElementById("crossfader").addEventListener("input", (e) => { const v = Number(e.target.value); document.getElementById("deckAAudio").volume = 1 - v; document.getElementById("deckBAudio").volume = v; });
document.getElementById("mashupPlayBoth").addEventListener("click", () => { const a = document.getElementById("deckAAudio"), b = document.getElementById("deckBAudio"); if (a.paused && b.paused) { a.play(); b.play(); } else { a.pause(); b.pause(); } });

// ===================== ARKADAŞLIK SİSTEMİ & DM (DÜZELTİLDİ) =====================
const chatMessages = document.getElementById("chatMessages"), dmUsersBar = document.getElementById("dmUsersBar"), dmActiveHeader = document.getElementById("dmActiveHeader"), chatComposerWrap = document.getElementById("chatComposerWrap");
pinTimeBtn.addEventListener("click", () => { const inp = document.getElementById("chatInput"); inp.value = `${inp.value} [${formatSec(wavesurfer.getCurrentTime())}] `.trimStart(); inp.focus(); });
document.querySelectorAll(".react-chip").forEach((b) => b.addEventListener("click", () => { const inp = document.getElementById("chatInput"); inp.value = `${inp.value} ${b.dataset.react}`.trimStart(); inp.focus(); }));
const formatTimestamps = (txt) =>
  esc(txt).replace(
    /\[(\d{2}):(\d{2})\]/g,
    (_, m, s) => `<button type="button" class="ts-link" data-seek="${Number(m) * 60 + Number(s)}">@${m}:${s}</button>`
  );

function renderMsg(msg) {
  const mine = currentUser && msg.sender === currentUser.username;
  const row = document.createElement("div");
  row.className = "msg-row" + (mine ? " mine" : "");
  const av = mine ? (currentUser.avatar || "") : (msg.sender_avatar || "");
  const card = msg.track_tag
    ? `<div class="msg-card">${esc(msg.track_tag.filename)}<br/>${esc(msg.track_tag.bpm)} BPM | ${esc(msg.track_tag.key)} (${esc(msg.track_tag.camelot)})</div>`
    : "";
  row.innerHTML = `${avatarHtml(esc(msg.sender), av, "xs")}<div class="msg-bubble"><div class="msg-user">${esc(msg.sender)}</div><div>${formatTimestamps(msg.text)}</div>${card}</div>`;
  row.querySelectorAll(".ts-link").forEach((btn) =>
    btn.addEventListener("click", () => {
      if (currentFile) { wavesurfer.setTime(Number(btn.dataset.seek)); wavesurfer.play(); }
    })
  );
  chatMessages.appendChild(row);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

function connectWebSocket() {
  if (!authToken) return; if (ws) ws.close();
  ws = new WebSocket(`${location.protocol === "https:" ? "wss" : "ws"}://${location.host}/ws/chat?token=${encodeURIComponent(authToken)}`);
  ws.onmessage = (event) => {
    const d = JSON.parse(event.data);
    if (d.type === "presence" || d.type === "friend_update") {
      loadSocial();
      if (d.type === "friend_update" && d.from) showToast(`@${d.from} arkadaşlık güncellemesi!`);
      return;
    }
    if (d.type === "lobby") { lobbyMessages.push(d); if (chatMode === "lobby") renderMsg(d); }
    else if (d.type === "dm") {
      const peer = d.sender === currentUser.username ? d.receiver : d.sender;
      if (chatMode === "dm" && activeDmUser === peer) renderMsg(d);
      else if (d.sender !== currentUser.username) {
        const badge = document.getElementById("dmBadge");
        if (badge) badge.hidden = false;
        showToast(`@${d.sender}: ${d.text.slice(0, 36)}`);
      }
    }
  };
}

async function loadSocial() {
  if (!authToken) return;
  try {
    const res = await fetch("/api/friends", { headers: authHeaders() }); if (!res.ok) return;
    socialData = await res.json();
    renderSocialLists();
  } catch {}
}

function renderSocialLists() {
  // 1. Arkadaşlar Listesi
  const fPane = document.getElementById("friendsPane");
  if (!socialData.friends.length) {
    fPane.innerHTML = `<div class="muted" style="padding:8px;">${t("noFriends")}</div>`;
  } else {
    fPane.innerHTML = socialData.friends.map((u) => `
      <div class="user-row" data-dm="${u.username}">
        <div class="user-avatar-wrap">${avatarHtml(u.username, u.avatar, "sm")}<span class="online-ring ${u.online ? "online" : ""}"></span></div>
        <div class="u-info"><div class="u-name">${u.username}</div><div class="u-meta">${u.role} • ${u.daw}</div></div>
        <span class="dm-arrow">DM →</span>
      </div>`).join("");
    fPane.querySelectorAll("[data-dm]").forEach((el) => el.addEventListener("click", () => openDm(el.dataset.dm)));
  }

  // 2. Gelen İstekler
  const rPane = document.getElementById("requestsPane");
  const reqBadge = document.getElementById("reqCountBadge");
  if (reqBadge) { reqBadge.textContent = socialData.incoming.length; reqBadge.hidden = !socialData.incoming.length; }
  if (!socialData.incoming.length) {
    rPane.innerHTML = `<div class="muted" style="padding:8px;">${t("noReqs")}</div>`;
  } else {
    rPane.innerHTML = socialData.incoming.map((u) => `
      <div class="user-row">
        ${avatarHtml(u.username, u.avatar, "sm")}
        <div class="u-info"><div class="u-name">${u.username}</div><div class="u-meta">${u.daw}</div></div>
        <div class="req-actions">
          <button class="btn-solid btn-xs" data-resp="accept" data-u="${u.username}">✓</button>
          <button class="btn-ghost btn-xs" data-resp="reject" data-u="${u.username}">✕</button>
        </div>
      </div>`).join("");
    rPane.querySelectorAll("[data-resp]").forEach((btn) => btn.addEventListener("click", async () => {
      await fetch("/api/friends/respond", { method: "POST", headers: { ...authHeaders(), "Content-Type": "application/json" }, body: JSON.stringify({ username: btn.dataset.u, action: btn.dataset.resp }) });
      loadSocial();
    }));
  }

  // 3. Keşfet & Arkadaş Ekle
  const query = (document.getElementById("friendSearchInput").value || "").toLowerCase().trim();
  const dList = document.getElementById("discoverList");
  const filtered = socialData.discover.filter((u) => !query || u.username.toLowerCase().includes(query));
  if (!filtered.length) {
    dList.innerHTML = `<div class="muted" style="padding:8px;">${t("noUsers")}</div>`;
  } else {
    dList.innerHTML = filtered.map((u) => `
      <div class="user-row">
        ${avatarHtml(u.username, u.avatar, "sm")}
        <div class="u-info"><div class="u-name">${u.username}</div><div class="u-meta">${u.role} • ${u.daw}</div></div>
        <button class="btn-ghost btn-xs" data-add="${u.username}" ${u.pending_sent ? "disabled" : ""}>${u.pending_sent ? t("sentBtn") : t("addBtn")}</button>
      </div>`).join("");
    dList.querySelectorAll("[data-add]").forEach((btn) => btn.addEventListener("click", async () => {
      const res = await fetch("/api/friends/request", { method: "POST", headers: { ...authHeaders(), "Content-Type": "application/json" }, body: JSON.stringify({ username: btn.dataset.add }) });
      if (res.ok) { showToast(`@${btn.dataset.add} → ${t("sentBtn")}`); loadSocial(); }
    }));
  }
}

document.getElementById("friendSearchInput").addEventListener("input", renderSocialLists);

function switchDmSub(which) {
  ["dmSubFriends", "dmSubReqs", "dmSubAdd"].forEach((id) => document.getElementById(id).classList.remove("active"));
  document.getElementById("friendsPane").hidden = which !== "friends";
  document.getElementById("requestsPane").hidden = which !== "reqs";
  document.getElementById("addFriendPane").hidden = which !== "add";
  document.getElementById(which === "friends" ? "dmSubFriends" : which === "reqs" ? "dmSubReqs" : "dmSubAdd").classList.add("active");
}
document.getElementById("dmSubFriends").addEventListener("click", () => switchDmSub("friends"));
document.getElementById("dmSubReqs").addEventListener("click", () => switchDmSub("reqs"));
document.getElementById("dmSubAdd").addEventListener("click", () => switchDmSub("add"));

async function openDm(username) {
  activeDmUser = username;
  const p = socialData.friends.find((u) => u.username === username);
  const badge = document.getElementById("dmBadge"); if (badge) badge.hidden = true;
  dmUsersBar.hidden = true; dmActiveHeader.hidden = false; chatMessages.hidden = false; chatComposerWrap.hidden = false;
  document.getElementById("dmTargetName").textContent = `@${username}`;
  fillAvatarSlot(document.getElementById("dmTargetAvatar"), username, p ? p.avatar : "");
  chatMessages.innerHTML = "";
  const data = await (await fetch(`/api/dm/${encodeURIComponent(username)}`, { headers: authHeaders() })).json();
  data.messages.forEach(renderMsg);
}

document.getElementById("chatTabLobby").addEventListener("click", () => {
  chatMode = "lobby"; activeDmUser = null;
  document.getElementById("chatTabLobby").classList.add("active"); document.getElementById("chatTabDm").classList.remove("active");
  dmUsersBar.hidden = true; dmActiveHeader.hidden = true; chatMessages.hidden = false; chatComposerWrap.hidden = false;
  chatMessages.innerHTML = ""; lobbyMessages.forEach(renderMsg);
});
document.getElementById("chatTabDm").addEventListener("click", () => {
  chatMode = "dm"; activeDmUser = null;
  const badge = document.getElementById("dmBadge"); if (badge) badge.hidden = true;
  document.getElementById("chatTabDm").classList.add("active"); document.getElementById("chatTabLobby").classList.remove("active");
  dmUsersBar.hidden = false; dmActiveHeader.hidden = true; chatMessages.hidden = true; chatComposerWrap.hidden = true;
  loadSocial();
});
document.getElementById("backToUsersBtn").addEventListener("click", () => {
  activeDmUser = null; dmUsersBar.hidden = false; dmActiveHeader.hidden = true; chatMessages.hidden = true; chatComposerWrap.hidden = true;
  loadSocial();
});
document.getElementById("refreshUsersBtn").addEventListener("click", loadSocial);

document.getElementById("chatForm").addEventListener("submit", (e) => {
  e.preventDefault(); const inp = document.getElementById("chatInput"), text = inp.value.trim();
  if (!text || !ws || ws.readyState !== 1) return;
  if (chatMode === "dm") { if (!activeDmUser) return; ws.send(JSON.stringify({ type: "dm", to: activeDmUser, text })); }
  else ws.send(JSON.stringify({ type: "lobby", text }));
  inp.value = "";
});
document.getElementById("shareAnalysisBtn").addEventListener("click", () => {
  if (!lastAnalysis || !ws || ws.readyState !== 1) return;
  ws.send(JSON.stringify({
    type: chatMode === "dm" && activeDmUser ? "dm" : "lobby", to: activeDmUser,
    text: currentLang === "tr" ? "Analiz paylaşımı:" : "Shared track analysis:",
    track_tag: { filename: lastAnalysis.filename, bpm: lastAnalysis.bpm, key: lastAnalysis.key, camelot: lastAnalysis.camelot },
  }));
});