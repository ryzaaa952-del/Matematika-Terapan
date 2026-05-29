import { useState, useEffect, useRef } from "react";
import { BarChart, Bar, PieChart, Pie, Cell, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";

// ─── KONSTANTA DATA ────────────────────────────────────────────────────────────
const TOTAL_DPT = 850;

const KANDIDAT_DATA = [
  {
    id: 1,
    nama: "Reza Pratama",
    wakil: "Aulia Sari",
    foto: "RP",
    kelas: "XII TKJ 1 & XI RPL 2",
    visi: "Mewujudkan OSIS yang aktif, inovatif, dan inklusif demi kemajuan SMK 1 Percut Sei Tuan menuju generasi emas 2045.",
    misi: [
      "Meningkatkan program ekstrakurikuler unggulan berbasis teknologi",
      "Mengadakan pelatihan kepemimpinan dan soft-skill siswa",
      "Memfasilitasi aspirasi siswa secara transparan dan akuntabel",
      "Menjalin kerja sama dengan industri lokal untuk PKL berkualitas",
    ],
    colorMain: "#2563eb",
    colorLight: "#dbeafe",
    colorText: "#1e40af",
  },
  {
    id: 2,
    nama: "Dinda Aulia",
    wakil: "Fajar Ramadan",
    foto: "DA",
    kelas: "XII AKL 1 & XI TKJ 2",
    visi: "Membangun OSIS berprestasi, berkarakter kuat, dan berkontribusi nyata bagi sekolah dan masyarakat Percut Sei Tuan.",
    misi: [
      "Mendorong budaya baca dan literasi digital di lingkungan sekolah",
      "Membuat program beasiswa internal dan penghargaan siswa berprestasi",
      "Mengadakan pameran karya siswa setiap semester",
      "Meningkatkan kedisiplinan melalui program pembinaan positif",
    ],
    colorMain: "#059669",
    colorLight: "#d1fae5",
    colorText: "#065f46",
  },
  {
    id: 3,
    nama: "Hendra Saputra",
    wakil: "Putri Handayani",
    foto: "HS",
    kelas: "XII RPL 1 & XI AKL 1",
    visi: "OSIS yang modern, digital, dan siap menghadapi tantangan era industri 4.0 bersama SMK 1 Percut Sei Tuan.",
    misi: [
      "Digitalisasi administrasi OSIS berbasis teknologi dan aplikasi",
      "Membentuk komunitas coding, desain, dan kreativitas digital",
      "Menyelenggarakan kompetisi sains dan teknologi tingkat kota",
      "Membangun platform aspirasi siswa berbasis web dan media sosial",
    ],
    colorMain: "#d97706",
    colorLight: "#fef3c7",
    colorText: "#92400e",
  },
];

const PIE_COLORS = ["#2563eb", "#059669", "#d97706"];

// ─── UTILITAS ──────────────────────────────────────────────────────────────────
function loadFromStorage() {
  try {
    const raw = localStorage.getItem("evoting_smk1_2027");
    if (raw) return JSON.parse(raw);
  } catch (_) {}
  return null;
}

function saveToStorage(data) {
  try {
    localStorage.setItem("evoting_smk1_2027", JSON.stringify(data));
  } catch (_) {}
}

function validateVoterID(id, usedIDs) {
  const vid = id.trim().toUpperCase();
  // Konsep 1 — Logika: nested conditional untuk validasi
  if (vid.length === 0) return { ok: false, msg: "" };
  if (vid.length !== 6) return { ok: false, msg: "ID harus tepat 6 karakter." };
  if (!/[A-Za-z]/.test(vid)) return { ok: false, msg: "ID harus mengandung minimal 1 huruf." };
  if (!/[0-9]/.test(vid)) return { ok: false, msg: "ID harus mengandung minimal 1 angka." };
  if (!/^[A-Za-z0-9]{6}$/.test(vid)) return { ok: false, msg: "ID hanya boleh berisi huruf dan angka." };
  if (usedIDs.includes(vid)) return { ok: false, msg: "ID ini sudah digunakan untuk memilih." };
  return { ok: true, msg: "✓ ID valid dan siap digunakan." };
}

function factorial(n) {
  if (n <= 1) return 1n;
  return BigInt(n) * factorial(n - 1);
}

function combination(n, k) {
  if (k > n || k < 0) return 0n;
  return factorial(n) / (factorial(k) * factorial(n - k));
}

function det3x3(M) {
  const [[a,b,c],[d,e,f],[g,h,i]] = M;
  return a*(e*i - f*h) - b*(d*i - f*g) + c*(d*h - e*g);
}

// ─── KOMPONEN KECIL ────────────────────────────────────────────────────────────
function StatCard({ label, value, sub, accent }) {
  return (
    <div style={{
      background: "#fff",
      border: "1px solid #e2e8f0",
      borderRadius: 14,
      padding: "16px 18px",
      borderLeft: `4px solid ${accent}`,
      minWidth: 0,
    }}>
      <div style={{ fontSize: 11, color: "#64748b", marginBottom: 4, fontWeight: 600, letterSpacing: ".5px", textTransform: "uppercase" }}>{label}</div>
      <div style={{ fontSize: 26, fontWeight: 700, color: "#0f172a", lineHeight: 1 }}>{value}</div>
      {sub && <div style={{ fontSize: 11, color: "#94a3b8", marginTop: 5 }}>{sub}</div>}
    </div>
  );
}

function Badge({ children, color, bg }) {
  return (
    <span style={{ background: bg, color, fontSize: 10, fontWeight: 700, padding: "3px 10px", borderRadius: 20, letterSpacing: ".4px" }}>
      {children}
    </span>
  );
}

// ─── KOMPONEN MODAL ────────────────────────────────────────────────────────────
function Modal({ show, onClose, children }) {
  if (!show) return null;
  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed", inset: 0, background: "rgba(15,23,42,0.65)",
        zIndex: 200, display: "flex", alignItems: "center", justifyContent: "center",
        padding: 16, backdropFilter: "blur(3px)",
      }}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          background: "#fff", borderRadius: 18, padding: 28,
          maxWidth: 460, width: "100%", maxHeight: "85vh",
          overflowY: "auto", boxShadow: "0 20px 60px rgba(0,0,0,.2)",
          animation: "slideUp .2s ease",
        }}
      >
        {children}
      </div>
    </div>
  );
}

// ─── HALAMAN DASHBOARD ─────────────────────────────────────────────────────────
function Dashboard({ votes, voters, trendData, onSimulate, onReset, onVisiMisi }) {
  const total = votes.reduce((a, b) => a + b, 0);
  const pct = ((total / TOTAL_DPT) * 100).toFixed(1);
  const sisa = TOTAL_DPT - total;
  const maxVote = Math.max(...votes, 1);

  // Timer countdown ke 14:00
  const [timer, setTimer] = useState("--:--:--");
  useEffect(() => {
    const tick = () => {
      const now = new Date();
      const end = new Date(); end.setHours(14, 0, 0, 0);
      const diff = Math.max(0, end - now);
      const h = String(Math.floor(diff / 3600000)).padStart(2, "0");
      const m = String(Math.floor((diff % 3600000) / 60000)).padStart(2, "0");
      const s = String(Math.floor((diff % 60000) / 1000)).padStart(2, "0");
      setTimer(`${h}:${m}:${s}`);
    };
    tick();
    const iv = setInterval(tick, 1000);
    return () => clearInterval(iv);
  }, []);

  const barData = KANDIDAT_DATA.map((k, i) => ({
    name: `Paslon ${k.id}`,
    label: k.nama,
    suara: votes[i],
  }));

  const pieData = KANDIDAT_DATA.map((k, i) => ({
    name: `Paslon ${k.id} — ${k.nama}`,
    value: votes[i] || 0,
  }));

  return (
    <div>
      {/* Stat Cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(150px,1fr))", gap: 12, marginBottom: 24 }}>
        <StatCard label="Total DPT" value={TOTAL_DPT.toLocaleString()} sub="Daftar Pemilih Tetap" accent="#2563eb" />
        <StatCard label="Suara Masuk" value={total.toLocaleString()} sub={`Sisa: ${sisa} pemilih`} accent="#059669" />
        <StatCard label="Partisipasi" value={`${pct}%`} sub="(Masuk / DPT) × 100%" accent="#d97706" />
        <StatCard label="Sisa Waktu" value={timer} sub="Voting berakhir pukul 14:00" accent="#06b6d4" />
      </div>

      {/* Kandidat Cards */}
      <div style={{ marginBottom: 12 }}>
        <SectionTitle>Pasangan Kandidat</SectionTitle>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(210px,1fr))", gap: 14, marginBottom: 24 }}>
        {KANDIDAT_DATA.map((k, i) => (
          <div key={k.id} style={{
            background: "#fff", border: `1px solid ${votes[i] === maxVote && total > 0 ? k.colorMain : "#e2e8f0"}`,
            borderRadius: 16, padding: 18, position: "relative",
            boxShadow: votes[i] === maxVote && total > 0 ? `0 0 0 2px ${k.colorMain}22` : "none",
          }}>
            {votes[i] === maxVote && total > 0 && (
              <div style={{ position: "absolute", top: -10, right: 14 }}>
                <Badge color={k.colorText} bg={k.colorLight}>🏆 UNGGUL</Badge>
              </div>
            )}
            <div style={{
              width: 52, height: 52, borderRadius: "50%",
              background: k.colorLight, color: k.colorText,
              display: "flex", alignItems: "center", justifyContent: "center",
              fontWeight: 800, fontSize: 16, margin: "0 auto 12px",
              border: `2px solid ${k.colorMain}`,
            }}>
              {k.foto}
            </div>
            <div style={{ textAlign: "center", marginBottom: 10 }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: "#0f172a" }}>{k.nama}</div>
              <div style={{ fontSize: 11, color: "#64748b" }}>bersama {k.wakil}</div>
              <div style={{ fontSize: 10, color: "#94a3b8", marginTop: 2 }}>{k.kelas}</div>
            </div>
            <div style={{ textAlign: "center", marginBottom: 10 }}>
              <span style={{ fontSize: 22, fontWeight: 800, color: k.colorMain }}>{votes[i]}</span>
              <span style={{ fontSize: 11, color: "#64748b" }}> suara ({total > 0 ? ((votes[i] / total) * 100).toFixed(1) : "0.0"}%)</span>
            </div>
            <div style={{ height: 6, background: "#f1f5f9", borderRadius: 6, overflow: "hidden", marginBottom: 12 }}>
              <div style={{ height: "100%", width: `${total > 0 ? (votes[i] / maxVote) * 100 : 0}%`, background: k.colorMain, borderRadius: 6, transition: "width .5s ease" }} />
            </div>
            <button
              onClick={() => onVisiMisi(i)}
              style={{
                width: "100%", padding: "7px 0", background: k.colorLight,
                color: k.colorText, border: `1px solid ${k.colorMain}44`,
                borderRadius: 8, fontSize: 12, fontWeight: 600, cursor: "pointer",
              }}
            >
              📄 Lihat Visi &amp; Misi
            </button>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(280px,1fr))", gap: 14, marginBottom: 24 }}>
        <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 16, padding: 18 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: "#0f172a", marginBottom: 14 }}>📊 Perolehan Suara</div>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={barData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#64748b" }} />
              <YAxis tick={{ fontSize: 11, fill: "#64748b" }} />
              <Tooltip formatter={(v) => [`${v} suara`, "Perolehan"]} />
              <Bar dataKey="suara" radius={[6, 6, 0, 0]}>
                {barData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 16, padding: 18 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: "#0f172a", marginBottom: 14 }}>🥧 Distribusi (%)</div>
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie data={pieData} cx="50%" cy="50%" innerRadius={45} outerRadius={75} dataKey="value" paddingAngle={3}>
                {pieData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i]} />)}
              </Pie>
              <Tooltip formatter={(v, n) => [`${v} suara`, n]} />
            </PieChart>
          </ResponsiveContainer>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, justifyContent: "center", marginTop: 6 }}>
            {KANDIDAT_DATA.map((k, i) => (
              <span key={i} style={{ fontSize: 11, color: "#64748b", display: "flex", alignItems: "center", gap: 4 }}>
                <span style={{ width: 8, height: 8, borderRadius: 2, background: PIE_COLORS[i], display: "inline-block" }} />
                Paslon {k.id}
              </span>
            ))}
          </div>
        </div>

        <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 16, padding: 18 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: "#0f172a", marginBottom: 14 }}>📈 Tren Partisipasi</div>
          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={trendData.slice(-20)} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="label" tick={{ fontSize: 9, fill: "#94a3b8" }} interval="preserveStartEnd" />
              <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: "#64748b" }} tickFormatter={v => v + "%"} />
              <Tooltip formatter={v => [`${v.toFixed(1)}%`, "Partisipasi"]} />
              <Line type="monotone" dataKey="pct" stroke="#06b6d4" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Action Buttons */}
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        <button onClick={onSimulate} style={{ padding: "10px 18px", background: "#6d28d9", color: "#fff", border: "none", borderRadius: 10, fontSize: 13, fontWeight: 600, cursor: "pointer" }}>
          ⚡ Simulasikan 100 Suara Acak
        </button>
        <button onClick={onReset} style={{ padding: "10px 18px", background: "#dc2626", color: "#fff", border: "none", borderRadius: 10, fontSize: 13, fontWeight: 600, cursor: "pointer" }}>
          🔄 Reset Data
        </button>
      </div>
    </div>
  );
}

// ─── HALAMAN VOTING ─────────────────────────────────────────────────────────────
function VotingPage({ onVoteSuccess }) {
  const [vid, setVid] = useState("");
  const [validation, setValidation] = useState({ ok: false, msg: "" });
  const [step, setStep] = useState(1); // 1=input ID, 2=pilih kandidat
  const [selected, setSelected] = useState(null);
  const [usedIDs, setUsedIDs] = useState([]);

  useEffect(() => {
    const s = loadFromStorage();
    if (s) setUsedIDs(s.voters || []);
  }, []);

  const handleIDChange = (e) => {
    const val = e.target.value.toUpperCase();
    setVid(val);
    setValidation(validateVoterID(val, usedIDs));
  };

  const handleLanjut = () => {
    if (!validation.ok) return;
    setStep(2);
    setSelected(null);
  };

  const handleCoblos = () => {
    if (selected === null) return;
    onVoteSuccess(vid.trim().toUpperCase(), selected);
    setVid(""); setStep(1); setSelected(null);
    setValidation({ ok: false, msg: "" });
    const s = loadFromStorage();
    if (s) setUsedIDs(s.voters || []);
  };

  return (
    <div>
      {step === 1 && (
        <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 16, padding: 24, maxWidth: 480, margin: "0 auto" }}>
          <div style={{ fontSize: 15, fontWeight: 700, color: "#0f172a", marginBottom: 6 }}>Masukkan ID Pemilih</div>
          <div style={{ fontSize: 12, color: "#64748b", marginBottom: 16 }}>
            ID harus tepat <strong>6 karakter alfanumerik</strong> (gabungan huruf &amp; angka).<br />
            Contoh: <code style={{ background: "#f1f5f9", padding: "1px 6px", borderRadius: 4 }}>SM1K26</code>, <code style={{ background: "#f1f5f9", padding: "1px 6px", borderRadius: 4 }}>R3ZA07</code>
          </div>
          <input
            type="text"
            value={vid}
            onChange={handleIDChange}
            maxLength={8}
            placeholder="Ketik ID Pemilih..."
            style={{
              width: "100%", padding: "10px 14px", border: `1.5px solid ${validation.ok ? "#059669" : vid ? "#ef4444" : "#e2e8f0"}`,
              borderRadius: 10, fontSize: 15, fontWeight: 700, letterSpacing: 2,
              outline: "none", marginBottom: 8, background: "#f8fafc", color: "#0f172a",
            }}
          />
          {vid && (
            <div style={{ fontSize: 12, color: validation.ok ? "#059669" : "#ef4444", marginBottom: 14 }}>
              {validation.msg}
            </div>
          )}
          <button
            onClick={handleLanjut}
            disabled={!validation.ok}
            style={{
              width: "100%", padding: "11px 0", background: validation.ok ? "#1e3a6e" : "#cbd5e1",
              color: "#fff", border: "none", borderRadius: 10, fontSize: 14, fontWeight: 700,
              cursor: validation.ok ? "pointer" : "not-allowed",
            }}
          >
            Lanjut ke Pemilihan →
          </button>
        </div>
      )}

      {step === 2 && (
        <div>
          <div style={{ textAlign: "center", marginBottom: 16 }}>
            <div style={{ fontSize: 13, color: "#64748b" }}>ID Pemilih: <strong style={{ color: "#0f172a" }}>{vid}</strong></div>
            <div style={{ fontSize: 12, color: "#64748b" }}>Pilih satu pasangan kandidat berikut:</div>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))", gap: 14, marginBottom: 20 }}>
            {KANDIDAT_DATA.map((k, i) => (
              <div
                key={k.id}
                onClick={() => setSelected(i)}
                style={{
                  background: "#fff",
                  border: `2px solid ${selected === i ? k.colorMain : "#e2e8f0"}`,
                  borderRadius: 16, padding: 18, cursor: "pointer",
                  boxShadow: selected === i ? `0 0 0 3px ${k.colorMain}22` : "none",
                  transition: "all .2s",
                }}
              >
                <div style={{
                  width: 48, height: 48, borderRadius: "50%", background: k.colorLight,
                  color: k.colorText, display: "flex", alignItems: "center", justifyContent: "center",
                  fontWeight: 800, fontSize: 15, margin: "0 auto 10px",
                }}>
                  {k.foto}
                </div>
                <div style={{ textAlign: "center" }}>
                  <div style={{ fontWeight: 700, fontSize: 13, color: "#0f172a" }}>Paslon {k.id}</div>
                  <div style={{ fontSize: 12, color: "#334155" }}>{k.nama}</div>
                  <div style={{ fontSize: 11, color: "#64748b" }}>& {k.wakil}</div>
                </div>
                {selected === i && (
                  <div style={{ textAlign: "center", marginTop: 10, fontSize: 12, color: k.colorText, fontWeight: 700 }}>
                    ✅ Dipilih
                  </div>
                )}
              </div>
            ))}
          </div>
          <div style={{ display: "flex", gap: 10, justifyContent: "center" }}>
            <button onClick={() => setStep(1)} style={{ padding: "10px 20px", background: "#f1f5f9", color: "#475569", border: "1px solid #e2e8f0", borderRadius: 10, fontSize: 13, fontWeight: 600, cursor: "pointer" }}>
              ← Kembali
            </button>
            <button
              onClick={handleCoblos}
              disabled={selected === null}
              style={{
                padding: "10px 28px", background: selected !== null ? "#059669" : "#cbd5e1",
                color: "#fff", border: "none", borderRadius: 10, fontSize: 14, fontWeight: 700,
                cursor: selected !== null ? "pointer" : "not-allowed",
              }}
            >
              🗳️ COBLOS SEKARANG
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── HALAMAN QUICK COUNT ────────────────────────────────────────────────────────
function QuickCount({ votes, voters, trendData }) {
  const total = votes.reduce((a, b) => a + b, 0);
  return (
    <div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 14 }}>
        {/* Tabel Rekapitulasi */}
        <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 16, padding: 20 }}>
          <SectionTitle>Rekapitulasi Suara Real-Time</SectionTitle>
          <table style={{ width: "100%", borderCollapse: "collapse", marginTop: 12 }}>
            <thead>
              <tr style={{ background: "#f8fafc" }}>
                {["No.", "Pasangan Kandidat", "Ketua", "Wakil", "Suara", "%"].map(h => (
                  <th key={h} style={{ padding: "10px 12px", fontSize: 11, color: "#64748b", fontWeight: 700, textAlign: "left", borderBottom: "1px solid #e2e8f0", letterSpacing: ".5px" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {KANDIDAT_DATA.map((k, i) => (
                <tr key={k.id} style={{ borderBottom: "1px solid #f1f5f9" }}>
                  <td style={{ padding: "12px", fontSize: 13 }}>
                    <span style={{ background: k.colorLight, color: k.colorText, width: 26, height: 26, borderRadius: "50%", display: "inline-flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: 12 }}>{k.id}</span>
                  </td>
                  <td style={{ padding: "12px", fontSize: 13, fontWeight: 700, color: "#0f172a" }}>{k.nama} &amp; {k.wakil}</td>
                  <td style={{ padding: "12px", fontSize: 12, color: "#475569" }}>{k.nama}</td>
                  <td style={{ padding: "12px", fontSize: 12, color: "#475569" }}>{k.wakil}</td>
                  <td style={{ padding: "12px", fontSize: 15, fontWeight: 800, color: k.colorMain }}>{votes[i]}</td>
                  <td style={{ padding: "12px", fontSize: 13, color: "#64748b" }}>
                    {total > 0 ? ((votes[i] / total) * 100).toFixed(1) : "0.0"}%
                  </td>
                </tr>
              ))}
              <tr style={{ background: "#f8fafc", fontWeight: 700 }}>
                <td colSpan={4} style={{ padding: "10px 12px", fontSize: 12, color: "#64748b" }}>Total Suara Sah</td>
                <td style={{ padding: "10px 12px", fontSize: 15, fontWeight: 800, color: "#0f172a" }}>{total}</td>
                <td style={{ padding: "10px 12px", fontSize: 12, color: "#64748b" }}>{((total / TOTAL_DPT) * 100).toFixed(1)}% DPT</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Bar Chart */}
        <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 16, padding: 20 }}>
          <SectionTitle>Grafik Perolehan Suara</SectionTitle>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={KANDIDAT_DATA.map((k, i) => ({ name: `Paslon ${k.id} — ${k.nama}`, suara: votes[i] }))} margin={{ top: 4, right: 4, left: -20, bottom: 4 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="name" tick={{ fontSize: 10, fill: "#64748b" }} />
              <YAxis tick={{ fontSize: 11, fill: "#64748b" }} />
              <Tooltip />
              <Bar dataKey="suara" radius={[6, 6, 0, 0]}>
                {KANDIDAT_DATA.map((_, i) => <Cell key={i} fill={PIE_COLORS[i]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

// ─── HALAMAN MATEMATIKA TERAPAN ─────────────────────────────────────────────────
function MathPage({ votes, voters }) {
  const total = votes.reduce((a, b) => a + b, 0);
  const sisaBelum = TOTAL_DPT - total;
  const maxVote = Math.max(...votes, 1);

  // Konsep 4 — Matriks
  const popularitas = [0.70, 0.80, 0.75];
  const program = [0.80, 0.75, 0.85];
  const M = votes.map((v, i) => [
    parseFloat((v / maxVote).toFixed(4)),
    popularitas[i],
    program[i],
  ]);
  const detVal = det3x3(M);
  const cnk = combination(10, 5);

  const mathCards = [
    {
      title: "Konsep 1 — Logika: Validasi ID Pemilih",
      accent: "#2563eb",
      content: (
        <div>
          <p style={{ fontSize: 12, color: "#475569", lineHeight: 1.7, marginBottom: 10 }}>
            Menggunakan <strong>nested conditional (if-else)</strong> dan <strong>regular expression</strong> untuk memvalidasi ID pemilih 6 karakter alfanumerik. Setiap proposisi P₁–P₅ dievaluasi secara berurutan:
          </p>
          <div style={{ fontFamily: "monospace", fontSize: 11, background: "#f8fafc", borderRadius: 8, padding: 12, color: "#334155", lineHeight: 2 }}>
            P₁: panjang(ID) == 6 → wajib tepat 6 karakter<br />
            P₂: ∃ huruf di ID → harus ada minimal 1 huruf<br />
            P₃: ∃ angka di ID → harus ada minimal 1 angka<br />
            P₄: ID ∈ [A-Za-z0-9]⁶ → hanya alfanumerik<br />
            P₅: ID ∉ Himpunan Voted → belum pernah memilih<br />
            <br />
            <strong>Keputusan: SAH ↔ P₁ ∧ P₂ ∧ P₃ ∧ P₄ ∧ P₅ = TRUE</strong>
          </div>
        </div>
      ),
    },
    {
      title: "Konsep 2 — Himpunan: Partisi Data Pemilih",
      accent: "#059669",
      content: (
        <div>
          <p style={{ fontSize: 12, color: "#475569", lineHeight: 1.7, marginBottom: 10 }}>
            Himpunan semesta <strong>U = DPT = {TOTAL_DPT} siswa</strong>. Dipartisi menjadi dua himpunan disjoint:
          </p>
          <div style={{ fontFamily: "monospace", fontSize: 11, background: "#f0fdf4", borderRadius: 8, padding: 12, color: "#166534", lineHeight: 2 }}>
            U = Himpunan Semesta (DPT)     → |U| = {TOTAL_DPT}<br />
            V = Sudah Memilih              → |V| = {total}<br />
            N = Belum Memilih = U \ V      → |N| = {sisaBelum}<br />
            <br />
            V ∪ N = U → {total} + {sisaBelum} = {total + sisaBelum} {total + sisaBelum === TOTAL_DPT ? "= 850 ✓" : "≠ 850 ✗"}<br />
            V ∩ N = ∅ → partisi sempurna (disjoint) ✓<br />
            Partisipasi = |V| / |U| = {total}/{TOTAL_DPT} = {(total / TOTAL_DPT * 100).toFixed(2)}%
          </div>
        </div>
      ),
    },
    {
      title: "Konsep 3 — Kombinatorika: Formasi Pengawas TPS",
      accent: "#d97706",
      content: (
        <div>
          <p style={{ fontSize: 12, color: "#475569", lineHeight: 1.7, marginBottom: 10 }}>
            Dari <strong>10 calon pengawas TPS</strong>, dipilih <strong>5 orang</strong> (urutan tidak dipentingkan) → Kombinasi C(n,k):
          </p>
          <div style={{ fontFamily: "monospace", fontSize: 11, background: "#fffbeb", borderRadius: 8, padding: 12, color: "#92400e", lineHeight: 2 }}>
            C(n, k) = n! / (k! × (n − k)!)<br />
            C(10, 5) = 10! / (5! × 5!)<br />
            &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; = 3.628.800 / (120 × 120)<br />
            &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; = 3.628.800 / 14.400<br />
            &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; = <strong>{cnk.toString()}</strong> formasi berbeda<br />
            <br />
            Sisa pemilih belum hadir (|N|): {sisaBelum} orang
          </div>
        </div>
      ),
    },
    {
      title: "Konsep 4 — Matriks: Evaluasi Performa Kampanye",
      accent: "#7c3aed",
      content: (
        <div>
          <p style={{ fontSize: 12, color: "#475569", lineHeight: 1.7, marginBottom: 10 }}>
            Matriks kriteria <strong>M (3×3)</strong>: baris = kandidat, kolom = [Suara, Popularitas, Program].
          </p>
          <div style={{ overflowX: "auto" }}>
            <table style={{ borderCollapse: "collapse", fontSize: 12, margin: "0 auto" }}>
              <thead>
                <tr>
                  <th style={{ padding: "8px 14px", background: "#f5f3ff", color: "#5b21b6", border: "1px solid #e2e8f0", fontWeight: 700 }}></th>
                  {["Suara (norm.)", "Popularitas", "Program"].map(h => (
                    <th key={h} style={{ padding: "8px 14px", background: "#f5f3ff", color: "#5b21b6", border: "1px solid #e2e8f0", fontWeight: 700, fontSize: 11 }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {KANDIDAT_DATA.map((k, i) => (
                  <tr key={i}>
                    <td style={{ padding: "8px 14px", border: "1px solid #e2e8f0", fontWeight: 700, background: "#fafaf9", color: "#0f172a", fontSize: 11 }}>K{i + 1} ({k.nama})</td>
                    {M[i].map((v, j) => (
                      <td key={j} style={{ padding: "8px 14px", border: "1px solid #e2e8f0", textAlign: "center", color: "#334155", fontFamily: "monospace" }}>{v.toFixed(4)}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p style={{ fontSize: 11, color: "#94a3b8", textAlign: "center", marginTop: 8 }}>Nilai Suara dinormalisasi: m[i][0] = votes[i] / max(votes) = votes[i] / {maxVote}</p>
        </div>
      ),
    },
    {
      title: "Konsep 5 — Determinan: Analisis Konsistensi Model",
      accent: "#0891b2",
      content: (
        <div>
          <p style={{ fontSize: 12, color: "#475569", lineHeight: 1.7, marginBottom: 10 }}>
            Determinan matriks M menggunakan <strong>ekspansi kofaktor (Sarrus)</strong>:
          </p>
          <div style={{ fontFamily: "monospace", fontSize: 11, background: "#ecfeff", borderRadius: 8, padding: 12, color: "#155e75", lineHeight: 2 }}>
            Det(M) = a(ei − fh) − b(di − fg) + c(dh − eg)<br />
            <br />
            a={M[0][0].toFixed(3)}, b={M[0][1].toFixed(3)}, c={M[0][2].toFixed(3)}<br />
            d={M[1][0].toFixed(3)}, e={M[1][1].toFixed(3)}, f={M[1][2].toFixed(3)}<br />
            g={M[2][0].toFixed(3)}, h={M[2][1].toFixed(3)}, i={M[2][2].toFixed(3)}<br />
            <br />
            <strong>Det(M) = {detVal.toFixed(6)}</strong><br />
            <br />
            {Math.abs(detVal) > 0.0001
              ? "→ Det ≠ 0 ✅  Model KONSISTEN, solusi UNIK."
              : "→ Det ≈ 0 ⚠️  Model tidak konsisten, tambah data."}
          </div>
        </div>
      ),
    },
  ];

  return (
    <div>
      <div style={{ fontSize: 12, color: "#64748b", marginBottom: 16, background: "#f0f9ff", border: "1px solid #bae6fd", borderRadius: 10, padding: 12 }}>
        📚 <strong>Matematika Terapan</strong> — Lima konsep berikut diterapkan langsung pada data voting real-time. File sinkron dengan <code>analytics.py</code>.
      </div>
      {mathCards.map((card, i) => (
        <div key={i} style={{ background: "#fff", border: "1px solid #e2e8f0", borderLeft: `4px solid ${card.accent}`, borderRadius: 12, padding: 18, marginBottom: 14 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: "#0f172a", marginBottom: 12 }}>{card.title}</div>
          {card.content}
        </div>
      ))}
    </div>
  );
}

// ─── HELPER KOMPONEN ────────────────────────────────────────────────────────────
function SectionTitle({ children }) {
  return (
    <div style={{ fontSize: 13, fontWeight: 700, color: "#0f172a", display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
      <span style={{ width: 3, height: 16, background: "#059669", borderRadius: 2, display: "inline-block" }} />
      {children}
    </div>
  );
}

// ─── APP UTAMA ─────────────────────────────────────────────────────────────────
export default function App() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [votes, setVotes] = useState([0, 0, 0]);
  const [voters, setVoters] = useState([]);
  const [trendData, setTrendData] = useState([]);
  const [modalVisiMisi, setModalVisiMisi] = useState(null); // index kandidat
  const [modalSukses, setModalSukses] = useState(null);    // {voterID, kandidatIdx}
  const [modalReset, setModalReset] = useState(false);     // konfirmasi reset

  // Load dari localStorage saat pertama mount
  useEffect(() => {
    const s = loadFromStorage();
    if (s) {
      setVotes(s.votes || [0, 0, 0]);
      setVoters(s.voters || []);
      setTrendData(s.trendData || []);
    }
  }, []);

  const persistAndSet = (newVotes, newVoters, newTrend) => {
    setVotes(newVotes);
    setVoters(newVoters);
    setTrendData(newTrend);
    saveToStorage({ votes: newVotes, voters: newVoters, trendData: newTrend });
  };

  const handleVoteSuccess = (voterID, kandidatIdx) => {
    const newVotes = [...votes];
    newVotes[kandidatIdx]++;
    const newVoters = [...voters, voterID];
    const total = newVotes.reduce((a, b) => a + b, 0);
    const newTrend = [...trendData, { label: `#${total}`, pct: parseFloat((total / TOTAL_DPT * 100).toFixed(2)) }];
    persistAndSet(newVotes, newVoters, newTrend);
    setModalSukses({ voterID, kandidatIdx });
  };

  const handleSimulate = () => {
    const newVotes = [...votes];
    const newVoters = [...voters];
    for (let i = 0; i < 100; i++) {
      const ki = Math.floor(Math.random() * 3);
      newVotes[ki]++;
      newVoters.push(`SIM${Math.floor(Math.random() * 900 + 100)}X`);
    }
    const total = newVotes.reduce((a, b) => a + b, 0);
    const newTrend = [...trendData, { label: `Sim${total}`, pct: parseFloat((total / TOTAL_DPT * 100).toFixed(2)) }];
    persistAndSet(newVotes, newVoters, newTrend);
    setActiveTab("quickcount");
  };

  const handleReset = () => {
    setModalReset(true);
  };

  const handleResetConfirmed = () => {
    persistAndSet([0, 0, 0], [], []);
    setModalReset(false);
  };

  const TABS = [
    { id: "dashboard", label: "📊 Dashboard" },
    { id: "voting", label: "🗳️ Coblos" },
    { id: "quickcount", label: "📈 Quick Count" },
    { id: "math", label: "🧮 Matematika" },
  ];

  return (
    <div style={{ minHeight: "100vh", background: "#f1f5f9", fontFamily: "'Segoe UI', system-ui, sans-serif" }}>
      <style>{`
        @keyframes slideUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
        * { box-sizing: border-box; }
        button { font-family: inherit; }
        input { font-family: inherit; }
        code { font-family: 'Consolas', 'Courier New', monospace; }
      `}</style>

      {/* Header */}
      <div style={{ background: "linear-gradient(135deg, #0f2d5e 0%, #1e4d9b 60%, #1a6b5e 100%)", color: "#fff", padding: "18px 20px", textAlign: "center" }}>
        <div style={{ fontSize: 22, fontWeight: 800, letterSpacing: ".5px" }}>🗳️ E-VOTING OSIS</div>
        <div style={{ fontSize: 14, fontWeight: 600, color: "#93c5fd", marginTop: 2 }}>SMK 1 PERCUT SEI TUAN</div>
        <div style={{ fontSize: 11, color: "#bfdbfe", marginTop: 2 }}>Pemilihan Ketua &amp; Wakil Ketua OSIS • Tahun Ajaran 2026/2027</div>
      </div>

      {/* Nav */}
      <div style={{ background: "#1e3a6e", display: "flex", borderBottom: "1px solid #2d5aa0", overflowX: "auto" }}>
        {TABS.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            style={{
              flex: "1 0 auto", padding: "11px 8px", background: "none", border: "none",
              color: activeTab === tab.id ? "#34d399" : "#93c5fd",
              borderBottom: `2px solid ${activeTab === tab.id ? "#34d399" : "transparent"}`,
              fontSize: 12, fontWeight: activeTab === tab.id ? 700 : 400,
              cursor: "pointer", transition: "all .2s", whiteSpace: "nowrap",
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Content */}
      <div style={{ maxWidth: 900, margin: "0 auto", padding: "20px 16px" }}>
        {activeTab === "dashboard" && (
          <Dashboard
            votes={votes} voters={voters} trendData={trendData}
            onSimulate={handleSimulate} onReset={handleReset}
            onVisiMisi={setModalVisiMisi}
          />
        )}
        {activeTab === "voting" && <VotingPage onVoteSuccess={handleVoteSuccess} />}
        {activeTab === "quickcount" && <QuickCount votes={votes} voters={voters} trendData={trendData} />}
        {activeTab === "math" && <MathPage votes={votes} voters={voters} />}
      </div>

      {/* Modal Visi Misi */}
      <Modal show={modalVisiMisi !== null} onClose={() => setModalVisiMisi(null)}>
        {modalVisiMisi !== null && (() => {
          const k = KANDIDAT_DATA[modalVisiMisi];
          return (
            <>
              <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 18 }}>
                <div style={{ width: 52, height: 52, borderRadius: "50%", background: k.colorLight, color: k.colorText, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: 16, flexShrink: 0 }}>
                  {k.foto}
                </div>
                <div>
                  <div style={{ fontSize: 16, fontWeight: 800, color: "#0f172a" }}>Paslon {k.id}: {k.nama}</div>
                  <div style={{ fontSize: 12, color: "#64748b" }}>bersama {k.wakil} • {k.kelas}</div>
                </div>
              </div>
              <div style={{ marginBottom: 14 }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: "#64748b", letterSpacing: ".5px", textTransform: "uppercase", marginBottom: 6 }}>Visi</div>
                <p style={{ fontSize: 13, color: "#334155", lineHeight: 1.7, background: k.colorLight, padding: 12, borderRadius: 10, borderLeft: `3px solid ${k.colorMain}` }}>{k.visi}</p>
              </div>
              <div style={{ marginBottom: 20 }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: "#64748b", letterSpacing: ".5px", textTransform: "uppercase", marginBottom: 6 }}>Misi</div>
                {k.misi.map((m, j) => (
                  <div key={j} style={{ display: "flex", gap: 10, marginBottom: 8 }}>
                    <span style={{ background: k.colorLight, color: k.colorText, width: 22, height: 22, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 800, flexShrink: 0 }}>{j + 1}</span>
                    <p style={{ fontSize: 13, color: "#334155", lineHeight: 1.6 }}>{m}</p>
                  </div>
                ))}
              </div>
              <div style={{ display: "flex", gap: 10 }}>
                <button
                  onClick={() => { setModalVisiMisi(null); setActiveTab("voting"); }}
                  style={{ flex: 1, padding: "10px 0", background: k.colorMain, color: "#fff", border: "none", borderRadius: 10, fontSize: 13, fontWeight: 700, cursor: "pointer" }}
                >
                  🗳️ Pilih Paslon Ini
                </button>
                <button
                  onClick={() => setModalVisiMisi(null)}
                  style={{ padding: "10px 18px", background: "#f1f5f9", color: "#475569", border: "1px solid #e2e8f0", borderRadius: 10, fontSize: 13, cursor: "pointer" }}
                >
                  Tutup
                </button>
              </div>
            </>
          );
        })()}
      </Modal>

      {/* Modal Sukses */}
      <Modal show={modalSukses !== null} onClose={() => setModalSukses(null)}>
        {modalSukses !== null && (() => {
          const k = KANDIDAT_DATA[modalSukses.kandidatIdx];
          return (
            <div style={{ textAlign: "center" }}>
              <div style={{ fontSize: 52, marginBottom: 12 }}>✅</div>
              <div style={{ fontSize: 20, fontWeight: 800, color: "#0f172a", marginBottom: 8 }}>Suara Tersimpan!</div>
              <p style={{ fontSize: 13, color: "#475569", marginBottom: 4 }}>
                Terima kasih, <strong>{modalSukses.voterID}</strong>!
              </p>
              <p style={{ fontSize: 13, color: "#475569", marginBottom: 20 }}>
                Suara Anda untuk <strong style={{ color: k.colorMain }}>{k.nama} &amp; {k.wakil}</strong> telah berhasil dicatat dan disimpan secara permanen di perangkat ini.
              </p>
              <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
                <button
                  onClick={() => { setModalSukses(null); setActiveTab("quickcount"); }}
                  style={{ padding: "10px 20px", background: "#059669", color: "#fff", border: "none", borderRadius: 10, fontSize: 13, fontWeight: 700, cursor: "pointer" }}
                >
                  📈 Lihat Quick Count
                </button>
                <button
                  onClick={() => { setModalSukses(null); setActiveTab("dashboard"); }}
                  style={{ padding: "10px 20px", background: "#1e3a6e", color: "#fff", border: "none", borderRadius: 10, fontSize: 13, fontWeight: 700, cursor: "pointer" }}
                >
                  🏠 Kembali ke Dashboard
                </button>
              </div>
            </div>
          );
        })()}
      </Modal>

      {/* Modal Konfirmasi Reset */}
      <Modal show={modalReset} onClose={() => setModalReset(false)}>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: 44, marginBottom: 12 }}>⚠️</div>
          <div style={{ fontSize: 18, fontWeight: 800, color: "#0f172a", marginBottom: 8 }}>Reset Semua Data?</div>
          <p style={{ fontSize: 13, color: "#475569", marginBottom: 24, lineHeight: 1.7 }}>
            Seluruh data suara, daftar pemilih, dan tren partisipasi akan <strong style={{ color: "#dc2626" }}>dihapus permanen</strong>. Tindakan ini tidak dapat dibatalkan.
          </p>
          <div style={{ display: "flex", gap: 10, justifyContent: "center" }}>
            <button
              onClick={handleResetConfirmed}
              style={{ padding: "10px 24px", background: "#dc2626", color: "#fff", border: "none", borderRadius: 10, fontSize: 14, fontWeight: 700, cursor: "pointer" }}
            >
              🗑️ Ya, Reset Sekarang
            </button>
            <button
              onClick={() => setModalReset(false)}
              style={{ padding: "10px 24px", background: "#f1f5f9", color: "#475569", border: "1px solid #e2e8f0", borderRadius: 10, fontSize: 14, fontWeight: 600, cursor: "pointer" }}
            >
              Batal
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
