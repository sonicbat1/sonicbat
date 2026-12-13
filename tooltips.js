(function () {
  const TIPS = {
    nav_analyze: {
      tr: { title: "Analiz Ekranı", text: "Şarkının BPM (hız), müzikal ton, Camelot kodu, akorları ve miks dengesini tek tıkla çıkarır." },
      en: { title: "Analyze View", text: "Detects BPM, musical key, Camelot code, chords, and mix balance from any audio file." },
    },
    nav_studio: {
      tr: { title: "Stüdyo & FX", text: "Mastering, EQ, Slowed+Reverb, 0.25x–4x video hızlandırma, kanal ayırma (stems) ve toplu analiz araçları buradadır." },
      en: { title: "Studio & FX", text: "Includes auto-mastering, EQ, Slowed+Reverb, 0.25x–4x video speed, stem splitting, and batch tagging." },
    },
    nav_lab: {
      tr: { title: "Araçlar & Lab", text: "Canlı mikrofon akort cihazı (tuner), melodi kaydedici, akor üretici, 808 bas testi ve Mashup laboratuvarı." },
      en: { title: "Tools & Lab", text: "Live microphone tuner, WAV melody recorder, chord generator, 808 sub tester, and Mashup Lab." },
    },
    nav_about: {
      tr: { title: "Karşılaştırma", text: "SonicBat'ın Tunebat, Lalal.ai ve Moises gibi sitelerden farklarını ve artılarını gösterir." },
      en: { title: "Comparison", text: "Shows how SonicBat compares against Tunebat, Lalal.ai, and Moises." },
    },

    m_tempo: {
      tr: { title: "Tempo (BPM)", text: "Şarkının dakikadaki vuruş hızıdır. Örn: Lo-Fi 75–90, House 120–128, Trap genelde 130–150 BPM olur." },
      en: { title: "Tempo (BPM)", text: "Beats per minute. Typical ranges: Lo-Fi 75–90, House 120–128, Trap 130–150 BPM." },
    },
    m_key: {
      tr: { title: "Müzikal Ton (Key)", text: "Şarkının yazıldığı nota ailesidir (gam). Beat yaparken veya vokal/808 eklerken bu tondaki notaları kullanırsın." },
      en: { title: "Musical Key", text: "The scale the song is written in. Use these scale notes when adding 808s, melodies, or vocals." },
    },
    m_camelot: {
      tr: { title: "Camelot Kodu", text: "DJ'lerin şarkıları uyumsuz olmadan birbirine bağlamak için kullandığı kod. Komşu sayılar (örn. 8A ile 7A/9A/8B) kusursuz uyar." },
      en: { title: "Camelot Code", text: "Harmonic mixing system for DJs. Adjacent codes (e.g. 8A with 7A, 9A, or 8B) blend smoothly together." },
    },
    m_loudness: {
      tr: { title: "Ses Şiddeti & Dinamik Aralık", text: "Parçanın ortalama ses yüksekliğini (dB) ve en yüksek zirve noktasını (Peak) ölçer. Spotify için -14 dB civarı idealdir." },
      en: { title: "Loudness & Dynamic Range", text: "Measures average loudness (dB) and peak level. Around -14 dB is ideal for Spotify streaming." },
    },

    p_wave: {
      tr: { title: "Dalga Formu & Bölümler", text: "Ses dosyasını sürükleyip bırak. Üstteki Intro/Verse/Drop bloklarına tıklayarak şarkının o bölümüne anında atlayabilirsin." },
      en: { title: "Waveform & Sections", text: "Drop any audio file here. Click Intro/Verse/Drop blocks to jump straight to that part of the track." },
    },
    p_mood: {
      tr: { title: "Müzikal Profil & Stereo", text: "Parçanın enerjisini, dans edilebilirliğini, neşeli/hüzünlü havasını ve sağ-sol stereo genişliğini ölçer." },
      en: { title: "Musical Profile & Stereo", text: "Estimates track energy, danceability, mood (valence), brightness, and stereo width." },
    },
    p_mix: {
      tr: { title: "4-Bant Miks & Yayın Cezası", text: "Bas, orta ve tiz frekansların dengesini gösterir. Altta Spotify, YouTube ve Apple Music'in sesi kaç dB kısacağı yazar." },
      en: { title: "4-Band Mix & Loudness Penalty", text: "Shows sub, bass, mid, and high energy balance plus how much streaming platforms will turn down your track." },
    },
    p_chords: {
      tr: { title: "Akor Tespiti & MIDI İndirme", text: "Şarkıdaki akor geçişlerini zaman sırasıyla çıkarır. 'Dinle' ile sitede test et veya .mid indirip FL Studio / Ableton'a sürükle." },
      en: { title: "Chord Detection & MIDI", text: "Extracts chord progressions over time. Preview in-browser or export .mid straight into FL Studio or Ableton." },
    },
    p_spectrum: {
      tr: { title: "Canlı Frekans Spektrumu", text: "Şarkı çalarken bas (sol) ile tiz (sağ) frekansların anlık yoğunluğunu canlı olarak izlemeni sağlar." },
      en: { title: "Live Frequency Spectrum", text: "Real-time visualizer showing low (left) to high (right) frequency energy while playing." },
    },
    p_wheel: {
      tr: { title: "Camelot Armoni Çarkı", text: "Çarkta herhangi bir tona tıkladığında, onunla uyumlu remix/mashup yapabileceğin diğer tonları otomatik aydınlatır." },
      en: { title: "Camelot Harmonic Wheel", text: "Click any key on the wheel to highlight harmonically compatible keys for DJ sets and mashups." },
    },
    p_piano: {
      tr: { title: "Gam Klaviyesi (2 Oktav)", text: "Sarı renkle yanan tuşlar şarkının tonuna uyan notalardır. Tuşlara tıklayarak seslerini canlı dinleyebilirsin." },
      en: { title: "Scale Keyboard (2 Octaves)", text: "Highlighted keys belong to the track's detected scale. Click any key to audition the note." },
    },
    p_slicer: {
      tr: { title: "A-B Loop & Sample Kesici", text: "Başlangıç ve bitiş saniyesi yazarak şarkının sadece istediğin kısmını sürekli döngüye alabilir veya WAV sample olarak kesip indirebilirsin." },
      en: { title: "A-B Loop & Sample Cutter", text: "Set start and end seconds to loop a section continuously or slice and download it as a WAV sample." },
    },
    p_master: {
      tr: { title: "Otomatik Mastering & FX", text: "Parçanı Spotify veya Club ses seviyesine çıkarır, EQ ayarı yapar; istersen 8D ses, Reverse (ters çevirme) ve format dönüşümü uygular." },
      en: { title: "Auto-Mastering & FX", text: "Normalizes loudness for Spotify or Club, applies EQ, optional 8D panning, reverse, silence trim, and format conversion." },
    },
    p_changer: {
      tr: { title: "Ton & Hız İşlemcisi", text: "Şarkının sesini incelt/kalınlaştır, hızlandır veya tek tıkla Slowed + Reverb / Sped Up versiyonu üretip WAV indir." },
      en: { title: "Pitch & Speed Processor", text: "Shift pitch in semitones, change tempo, or create Slowed + Reverb and Sped Up edits in one click." },
    },
    p_video: {
      tr: { title: "Video Hızlandırıcı & Ses Çıkarıcı", text: "MP4/WebM videoları 0.25x ile 4x arasında hızlandırıp indirebilir ya da videonun müziğini WAV çıkarıp direkt Analizör'e atabilirsin." },
      en: { title: "Video Speed & Audio Extractor", text: "Speed up or slow down videos from 0.25x to 4x, export MP4, or extract WAV audio directly into the Analyzer." },
    },
    p_stems: {
      tr: { title: "4 Kanallı Kanal Ayırıcı (Stems)", text: "Tek bir şarkıyı yapay zeka (Demucs) ile Vokal, Davul, Bas ve Diğer Enstrümanlar olarak 4 ayrı ses dosyasına böler." },
      en: { title: "4-Channel Stem Splitter", text: "Uses Demucs AI to split a track into 4 isolated stems: Vocals, Drums, Bass, and Other." },
    },
    p_batch: {
      tr: { title: "Toplu Analiz & Oto-İsimlendirme", text: "Onlarca sample veya beat'i tek seferde analiz eder, hepsi için BPM ve ton içeren düzenli dosya isimleri ve CSV listesi üretir." },
      en: { title: "Batch Tagger & CSV Export", text: "Analyze dozens of samples at once and generate standardized BPM/Key filenames plus a CSV report." },
    },
    p_tuner: {
      tr: { title: "Canlı Mikrofon Akort Cihazı", text: "Mikrofonunu seçip aç; şarkı söylerken veya enstrüman çalarken hangi notada olduğunu ve akort sapmasını canlı gösterir." },
      en: { title: "Live Microphone Tuner", text: "Select your mic to detect pitch, note name, and tuning offset in real time using the YIN algorithm." },
    },
    p_rec: {
      tr: { title: "Melodi / Fikir Kaydedici", text: "Aklına gelen melodiyi mikrofona mırıldan; kayıpsız WAV kaydeder ve tek tıkla Analizör'e yollayıp tonunu/temposunu bulur." },
      en: { title: "WAV Melody Recorder", text: "Record vocal hums or instruments directly as uncompressed WAV and send straight to the Analyzer." },
    },
    p_chordgen: {
      tr: { title: "Akor Dizilimi Üretici", text: "Kök nota ve müzik tarzı (Trap, Drill, Pop, Lo-Fi vb.) seçerek hazır akor yürüyüşü üret, Arpej dinle ve MIDI (.mid) indir." },
      en: { title: "Chord Progression Generator", text: "Generate ready-to-use progressions by root note and genre, preview as chords or arpeggios, and export MIDI." },
    },
    p_808: {
      tr: { title: "808 Akort & Sub-Bas Testi", text: "808 sample'ını şarkının tonuna getirmek için kaç yarım ses kaydıracağını hesaplar. Alttaki kutulara tıklayıp sub-bas tonlarını dinle." },
      en: { title: "808 Tuning & Sub Tester", text: "Calculates semitone shift to tune 808 samples to your song key. Click any frequency cell to audition the sub note." },
    },
    p_mashup: {
      tr: { title: "Mashup Laboratuvarı", text: "İki şarkıyı (veya bir acapella + beat) yükle; uyum yüzdesini gör, 'BPM Eşitle' ile hızlarını kilitleyip crossfader ile canlı geçiş yap." },
      en: { title: "Mashup Lab", text: "Load two tracks to check harmonic/BPM compatibility, auto-sync tempos, and test live blends with the crossfader." },
    },
    p_chat_tools: {
      tr: { title: "Sohbet Stüdyo Araçları", text: "+00:00 butonu şarkının o anki saniyesini mesaja ekler (tıklayan o ana atlar). 'Analiz Ekle' ise parçanın BPM/Ton kartını sohbete atar." },
      en: { title: "Chat Studio Tools", text: "+00:00 inserts a clickable timestamp pin into your message. 'Add Analysis' shares your track's BPM/Key card." },
    },
    p_metro: {
      tr: { title: "Metronom & Delay Süreleri", text: "Şarkının temposuna göre ritim tutmanı sağlar; alttaki 1/4–1/16 değerleri DAW'da Delay/Reverb ayarlarken kullanacağın milisaniyelerdir." },
      en: { title: "Metronome & Sync Delay", text: "Built-in click track plus tempo-synced delay/reverb timings in milliseconds for your DAW plugins." },
    },
  };

  // Tek bir yüzen (floating) tooltip kutusu — paneller tarafından kesilmez
  const tipEl = document.createElement("div");
  tipEl.id = "sbFloatingTip";
  tipEl.className = "sb-tooltip";
  document.body.appendChild(tipEl);

  let activeBadge = null;

  function showTip(badge) {
    const key = badge.dataset.tipKey;
    const lang = document.documentElement.lang === "en" ? "en" : "tr";
    const info = TIPS[key] && (TIPS[key][lang] || TIPS[key].tr);
    if (!info) return;

    activeBadge = badge;
    tipEl.innerHTML = `<div class="sb-tip-title">${info.title}</div><div class="sb-tip-text">${info.text}</div>`;
    tipEl.classList.add("visible");

    const rect = badge.getBoundingClientRect();
    const tw = tipEl.offsetWidth || 250;
    const th = tipEl.offsetHeight || 72;

    let left = rect.left + rect.width / 2 - tw / 2;
    let top = rect.top - th - 10;

    if (top < 10) top = rect.bottom + 10;
    if (left < 10) left = 10;
    if (left + tw > window.innerWidth - 10) left = window.innerWidth - tw - 10;

    tipEl.style.left = `${Math.round(left)}px`;
    tipEl.style.top = `${Math.round(top)}px`;
  }

  function hideTip() {
    activeBadge = null;
    tipEl.classList.remove("visible");
  }

  function createBadge(key, extraClass = "") {
    const b = document.createElement("span");
    b.className = `help-badge ${extraClass}`.trim();
    b.textContent = "!";
    b.dataset.tipKey = key;
    b.setAttribute("role", "button");
    b.setAttribute("tabindex", "0");

    b.addEventListener("mouseenter", () => showTip(b));
    b.addEventListener("mouseleave", hideTip);
    b.addEventListener("focus", () => showTip(b));
    b.addEventListener("blur", hideTip);
    b.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (activeBadge === b) hideTip();
      else showTip(b);
    });
    return b;
  }

  document.addEventListener("click", (e) => {
    if (activeBadge && !e.target.closest(".help-badge")) hideTip();
  });
  window.addEventListener("scroll", hideTip, true);

  function mountInside(selector, key, extraClass = "") {
    const el = document.querySelector(selector);
    if (el && !el.querySelector(`.help-badge[data-tip-key="${key}"]`)) {
      el.appendChild(createBadge(key, extraClass));
    }
  }

  function mountNextTo(selector, key, extraClass = "") {
    const el = document.querySelector(selector);
    if (!el || !el.parentElement) return;
    if (el.parentElement.querySelector(`.help-badge[data-tip-key="${key}"]`)) return;

    // data-i18n etiketini bozmamak için kardeş (sibling) olarak yanına sar
    const wrap = document.createElement("span");
    wrap.className = "tip-label-wrap";
    el.parentElement.insertBefore(wrap, el);
    wrap.appendChild(el);
    wrap.appendChild(createBadge(key, extraClass));
  }

  // 1. Sol Ana Menü Öğeleri
  mountInside('.nav-item[data-view="analyze"]', "nav_analyze", "nav-tip");
  mountInside('.nav-item[data-view="studio"]', "nav_studio", "nav-tip");
  mountInside('.nav-item[data-view="lab"]', "nav_lab", "nav-tip");
  mountInside('.nav-item[data-view="about"]', "nav_about", "nav-tip");

  // 2. Metrik Kartları (Sağ üst köşeye sabit)
  mountInside(".metrics-row .metric:nth-child(1)", "m_tempo", "corner-tip");
  mountInside(".metrics-row .metric:nth-child(2)", "m_key", "corner-tip");
  mountInside(".metrics-row .metric:nth-child(3)", "m_camelot", "corner-tip");
  mountInside(".metrics-row .metric:nth-child(4)", "m_loudness", "corner-tip");

  // 3. Tüm Araç Panel Başlıkları
  mountNextTo('#dropZone [data-i18n="waveform"]', "p_wave");
  mountNextTo('#an-overview [data-i18n="moodProfile"]', "p_mood");
  mountNextTo('#an-overview [data-i18n="mixBalance"]', "p_mix");
  mountNextTo('#an-chords [data-i18n="chordTimeline"]', "p_chords");
  mountNextTo('#an-wheel [data-i18n="freqSpectrum"]', "p_spectrum");
  mountNextTo('#an-wheel [data-i18n="camelotWheel"]', "p_wheel");
  mountNextTo('#an-wheel [data-i18n="scaleKeyboard"]', "p_piano");
  mountNextTo('#an-slicer [data-i18n="loopCut"]', "p_slicer");

  mountNextTo('#st-master [data-i18n="masterTitle"]', "p_master");
  mountNextTo('#st-changer [data-i18n="changerTitle"]', "p_changer");
  mountNextTo('#st-video [data-i18n="videoTitle"]', "p_video");
  mountNextTo('#st-stems [data-i18n="stemTitle"]', "p_stems");
  mountNextTo('#st-batch [data-i18n="batchTitle"]', "p_batch");

  mountNextTo('#lb-tuner [data-i18n="tunerTitle"]', "p_tuner");
  mountNextTo('#lb-tuner [data-i18n="recTitle"]', "p_rec");
  mountNextTo('#lb-chords [data-i18n="chordGenTitle"]', "p_chordgen");
  mountNextTo('#lb-808 [data-i18n="calc808Title"]', "p_808");
  mountNextTo('#lb-mashup [data-i18n="mashupTitle"]', "p_mashup");

  // 4. Sohbet Hızlı Araçları & Çekmece Metronom
  mountInside(".chat-quick-bar", "p_chat_tools", "push-right");
  mountNextTo('#menuDrawer [data-i18n="metronome"]', "p_metro");
})();