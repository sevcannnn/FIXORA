import { useEffect, useMemo, useRef, useState } from "react";
import QRCode from "qrcode";

const API_BASE = import.meta.env.VITE_API_URL || "";

const INITIAL_REQUESTS = [];

const INITIAL_LOGS = [
  {
    text: "Fixora idarəetmə paneli başladıldı.",
    time: "İndi",
  },
];



console.log("API URL:", API_BASE);

// API sorğuları
async function apiRequest(path, options = {}, token = "") {
  if (!API_BASE) {
    throw new Error("API ünvanı təyin edilməyib. .env faylını yoxlayın.");
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  });

  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || `Server xətası: ${response.status}`);
  }

  if (response.status === 204) return null;

  const text = await response.text();
  return text ? JSON.parse(text) : null;
}

// Status çevrilməsi
function statusFromApi(status) {
  const value = String(status || "").toLowerCase();

  if (["active", "aktiv"].includes(value)) return "Aktiv";
  if (["maintenance", "repair", "təmirdə"].includes(value)) return "Təmirdə";
  if (["broken", "faulty", "inactive", "nasaz"].includes(value)) return "Nasaz";

  return "Aktiv";
}

function statusToApi(status) {
  if (status === "Təmirdə") return "maintenance";
  if (status === "Nasaz") return "broken";
  return "active";
}

// Avadanlıq məlumatlarının uyğunlaşdırılması
function mapEquipment(row) {
  return {
    id: row.asset_id,
    companyId: row.company_id,
    name: row.asset_name || "",
    model: row.model || "",
    serialNumber: row.serial_number || "",
    code: row.qr_code ? String(row.qr_code) : `EQ-${row.asset_id}`,
    location: row.location || "",
    status: statusFromApi(row.status),
    image: row.image_url || "",
    lastMaintenance: row.last_maintenance
      ? String(row.last_maintenance).slice(0, 10)
      : "—",
  };
}

// Avadanlıqları yükləmək
async function getEquipment(token) {
  const data = await apiRequest("/equipment/", {}, token);
  return Array.isArray(data) ? data.map(mapEquipment) : [];
}

// Avadanlıq əlavə etmək
async function addEquipment(form, token) {
  const body = {
    company_id: Number(form.companyId) || 1,
    asset_name: form.name.trim(),
    model: form.model.trim() || null,
    serial_number: form.serialNumber.trim(),
    location: form.location.trim() || "Əsas bina",
    status: statusToApi(form.status),
  };

  const result = await apiRequest(
    "/equipment/",
    {
      method: "POST",
      body: JSON.stringify(body),
    },
    token
  );

  return mapEquipment(result);
}

// Avadanlıq redaktə etmək
async function editEquipment(id, form, token) {
  const body = {
    company_id: Number(form.companyId) || 1,
    asset_name: form.name.trim(),
    model: form.model.trim() || null,
    serial_number: form.serialNumber.trim(),
    location: form.location.trim() || "Əsas bina",
    status: statusToApi(form.status),
  };

  const result = await apiRequest(
    `/equipment/${id}`,
    {
      method: "PUT",
      body: JSON.stringify(body),
    },
    token
  );

  return mapEquipment(result);
}

// Avadanlıq silmək
async function removeEquipment(id, token) {
  return apiRequest(
    `/equipment/${id}`,
    {
      method: "DELETE",
    },
    token
  );
}

// Nümunə məlumatlar
const WEEKLY = [
  { day: "B.e", count: 4, jobs: "4 texniki baxış" },
  { day: "Ç.a", count: 7, jobs: "7 texniki baxış" },
  { day: "Ç", count: 5, jobs: "5 texniki baxış" },
  { day: "C.a", count: 9, jobs: "9 texniki baxış" },
  { day: "C", count: 6, jobs: "6 texniki baxış" },
  { day: "Ş", count: 3, jobs: "3 texniki baxış" },
  { day: "B", count: 2, jobs: "2 texniki baxış" },
];

const SAMPLE_REQUESTS = [
  {
    id: "REQ-104",
    equipment: "CNC Freze Dəzgahı",
    priority: "Yüksək",
    status: "Təmirdə",
    date: "2026-12-19",
  },
  {
    id: "REQ-105",
    equipment: "Sənaye Generatoru",
    priority: "Kritik",
    status: "Gözləyir",
    date: "2026-12-20",
  },
  {
    id: "REQ-106",
    equipment: "HVAC Kompressor",
    priority: "Orta",
    status: "Tamamlandı",
    date: "2026-12-15",
  },
];

const SAMPLE_STAFF = [
  {
    name: "Rəşad Əliyev",
    role: "Baş texnik",
    phone: "+994 50 000 00 01",
    room: "Texniki otaq 101",
  },
  {
    name: "Leyla Məmmədova",
    role: "HVAC mühəndisi",
    phone: "+994 50 000 00 02",
    room: "Texniki otaq 102",
  },
  {
    name: "Tural Hüseynov",
    role: "Elektrik ustası",
    phone: "+994 50 000 00 03",
    room: "Texniki otaq 103",
  },
];

// Dizayn
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');

*{box-sizing:border-box}
body{margin:0;font-family:Inter,Arial,sans-serif;background:#f4f7f8;color:#172033}
button,input,select{font:inherit}
button{cursor:pointer}
.fx{min-height:100vh;background:#f4f7f8}

.fx-login{min-height:100vh;display:grid;grid-template-columns:1.1fr .9fr;background:white}
.fx-login-side{background:linear-gradient(145deg,#073d3b,#0f766e 65%,#0e7490);color:white;padding:70px;display:flex;flex-direction:column;justify-content:space-between}
.fx-login-side h1{font-size:48px;line-height:1.15;margin:0 0 18px}
.fx-login-side p{color:#d1fae5;line-height:1.8;max-width:500px}
.fx-login-main{display:flex;align-items:center;justify-content:center;padding:30px}
.fx-login-card{width:100%;max-width:410px}

.fx-brand{display:flex;align-items:center;gap:11px;font-size:20px;font-weight:800;letter-spacing:2px;color:inherit}
.fx-mark{width:42px;height:42px;border-radius:12px;background:#0f766e;display:grid;place-items:center;flex-shrink:0;box-shadow:0 4px 12px #0f766e30}
.fx-mark svg{width:31px;height:31px}

.fx-login-card h2{font-size:29px;margin:0 0 8px}
.fx-muted{color:#718096;font-size:13px;line-height:1.6}
.fx-role{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:25px 0}
.fx-role button{border:1px solid #dbe4e8;background:white;border-radius:10px;padding:14px;color:#475569}
.fx-role button.selected{border:2px solid #0f766e;background:#f0fdfa;color:#0f766e;font-weight:700}
.fx-field{display:flex;flex-direction:column;gap:7px;margin:14px 0}
.fx-field label{font-size:12px;font-weight:700;color:#334155}
.fx-field input,.fx-field select{width:100%;height:43px;border:1px solid #d5dee3;border-radius:9px;padding:0 12px;outline:none;background:white}
.fx-field input:focus,.fx-field select:focus{border-color:#0f766e}
.fx-btn{border:0;border-radius:9px;padding:11px 16px;font-weight:700;font-size:13px}
.fx-primary{background:#0f766e;color:white}
.fx-primary:hover{background:#115e59}
.fx-light{background:white;border:1px solid #dbe4e8;color:#334155}
.fx-danger{background:#fff1f2;border:1px solid #fecdd3;color:#be123c}
.fx-block{width:100%;margin-top:12px;height:45px}
.fx-error{background:#fff1f2;border:1px solid #fecdd3;color:#be123c;border-radius:9px;padding:11px;font-size:12px;margin:12px 0}
.fx-btn:disabled{opacity:.6;cursor:not-allowed}

.fx-nav{background:white;border-bottom:1px solid #e2e8f0;position:sticky;top:0;z-index:10}
.fx-nav-inner{max-width:1500px;margin:auto;padding:12px 25px;display:flex;align-items:center;justify-content:space-between;gap:18px;flex-wrap:wrap}
.fx-nav-links{display:flex;gap:5px;flex-wrap:wrap}
.fx-nav-links button{border:0;background:transparent;padding:10px 12px;border-radius:8px;color:#64748b;font-size:12px}
.fx-nav-links button.active{background:#e8f5f2;color:#0f766e;font-weight:700}
.fx-user{display:flex;align-items:center;gap:10px;font-size:12px}
.fx-avatar{width:34px;height:34px;border-radius:50%;background:#d9f2ed;color:#0f766e;display:grid;place-items:center;font-weight:800}

.fx-layout{max-width:1500px;margin:auto;padding:28px;display:grid;grid-template-columns:minmax(0,1fr) 310px;gap:22px}
.fx-main{min-width:0;display:flex;flex-direction:column;gap:20px}
.fx-hero{display:flex;justify-content:space-between;align-items:center;gap:15px;flex-wrap:wrap}
.fx-hero h1{font-size:27px;margin:0 0 6px}
.fx-hero p{font-size:13px;color:#718096;margin:0}
.fx-online{padding:8px 12px;border-radius:30px;background:#e7f8f1;color:#047857;font-size:11px;font-weight:700}

.fx-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:15px}
.fx-card{background:white;border:1px solid #e1e8eb;border-radius:14px;padding:19px;min-width:0;box-shadow:0 2px 5px #0f172a08}
.fx-stat{min-height:125px}
.fx-stat.dark{background:linear-gradient(140deg,#0f766e,#0369a1);color:white;border:0}
.fx-stat-label{font-size:12px;color:#718096;font-weight:600}
.fx-stat.dark .fx-stat-label{color:#ccfbf1}
.fx-stat-number{font-size:34px;font-weight:800;margin-top:12px}
.fx-stat-note{font-size:11px;color:#718096;margin-top:6px}
.fx-stat.dark .fx-stat-note{color:#d1fae5}

.fx-card-head{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:16px;flex-wrap:wrap}
.fx-card-head h2{font-size:15px;margin:0}
.fx-small{font-size:11px;color:#94a3b8}

.fx-bars{height:180px;display:grid;grid-template-columns:repeat(7,1fr);gap:13px;align-items:end;padding-top:12px}
.fx-bar{display:flex;flex-direction:column;align-items:center;justify-content:end;height:100%;gap:8px}
.fx-bar-track{height:125px;width:100%;max-width:36px;background:#e7eff0;border-radius:7px;display:flex;align-items:end;overflow:hidden}
.fx-bar-fill{width:100%;background:#0f766e;border-radius:7px 7px 0 0}
.fx-bar span{font-size:11px;color:#64748b}

.fx-table-wrap{overflow-x:auto}
.fx-table{border-collapse:collapse;width:100%;font-size:12px;min-width:650px}
.fx-table th{text-align:left;color:#94a3b8;font-size:10px;padding:12px;border-bottom:1px solid #e2e8f0}
.fx-table td{padding:13px 12px;border-bottom:1px solid #f1f5f9}
.fx-table tr:hover td{background:#f8fafc}
.fx-pill{padding:5px 9px;border-radius:30px;font-size:10px;font-weight:700;white-space:nowrap}
.ok{background:#e8f8ef;color:#047857}
.warn{background:#fff7e6;color:#b45309}
.bad{background:#fff0f1;color:#be123c}
.fx-code{font-family:monospace;background:#eff8ff;color:#0369a1;padding:5px 7px;border-radius:6px;font-size:11px;border:0}
.fx-actions{display:flex;gap:5px;flex-wrap:wrap}
.fx-actions button{font-size:10px;padding:6px 8px;border-radius:6px}
.fx-search{height:38px;border:1px solid #dbe4e8;border-radius:8px;padding:0 12px;min-width:210px}
.fx-filters{display:flex;gap:7px;flex-wrap:wrap;margin-bottom:15px}
.fx-filter{border:1px solid #dbe4e8;background:white;color:#64748b;border-radius:30px;padding:7px 12px;font-size:11px}
.fx-filter.active{background:#0f766e;color:white;border-color:#0f766e}

.fx-rail{display:flex;flex-direction:column;gap:18px}
.fx-feed{list-style:none;margin:0;padding:0;display:grid;gap:10px}
.fx-feed li{background:#f8fafc;border:1px solid #edf1f3;padding:11px;border-radius:9px;font-size:11px;line-height:1.5}
.fx-feed time{display:block;color:#94a3b8;margin-top:5px}
.fx-person{display:flex;justify-content:space-between;gap:10px;padding:12px 0;border-bottom:1px solid #f1f5f9;font-size:12px}
.fx-person:last-child{border:0}

.fx-backdrop{position:fixed;inset:0;background:#0f172a88;z-index:50;display:grid;place-items:center;padding:15px}
.fx-modal{background:white;width:100%;max-width:470px;max-height:90vh;overflow:auto;border-radius:15px;padding:23px}
.fx-modal h2{margin:0 0 8px;font-size:19px}
.fx-modal-foot{display:flex;justify-content:flex-end;gap:8px;margin-top:20px}
.fx-empty{text-align:center;color:#94a3b8;padding:30px!important}
.fx-equipment-image{width:42px;height:42px;border-radius:9px;object-fit:cover;background:#e8f1f2}
.fx-notice{padding:13px;border-radius:9px;background:#fffbeb;color:#92400e;font-size:12px;line-height:1.6}

@media(max-width:1050px){.fx-layout{grid-template-columns:1fr}.fx-rail{display:grid;grid-template-columns:1fr 1fr}}
@media(max-width:750px){
.fx-login{grid-template-columns:1fr}
.fx-login-side{padding:35px;min-height:260px}
.fx-login-side h1{font-size:34px}
.fx-grid{grid-template-columns:1fr}
.fx-layout{padding:15px}
.fx-nav-inner{padding:12px}
.fx-rail{grid-template-columns:1fr}
.fx-search{min-width:0;width:100%}
}
`;

const TABS = [
  ["dashboard", "Ümumi baxış"],
  ["equipment", "Avadanlıqlar"],
  ["requests", "Sorğular və təmir"],
  ["inspections", "Planlı baxış"],
  ["staff", "Komanda"],
];

function Pill({ status }) {
  const cls = ["Aktiv", "Tamamlandı"].includes(status)
    ? "ok"
    : ["Təmirdə", "Gözləyir"].includes(status)
      ? "warn"
      : "bad";

  return <span className={`fx-pill ${cls}`}>{status}</span>;
}

function QrMatrix({ equipment }) {
  const [qrImage, setQrImage] = useState("");

  const qrText = `${window.location.origin}/equipment/qr/${equipment.code}`;

  useEffect(() => {
    let active = true;

    QRCode.toDataURL(qrText, {
      width: 320,
      margin: 2,
      errorCorrectionLevel: "H",
    }).then((url) => {
      if (active) setQrImage(url);
    }).catch(console.error);

    return () => {
      active = false;
    };
  }, [qrText]);

  function printQr() {
    const printWindow = window.open("", "_blank", "width=500,height=600");

    if (!printWindow) {
      alert("Çap pəncərəsi açıla bilmədi. Pop-up icazəsini yoxlayın.");
      return;
    }

    printWindow.document.title = "Fixora QR kodu";
    printWindow.document.body.style.cssText =
      "font-family:Arial;text-align:center;padding:30px;";

    const title = printWindow.document.createElement("h2");
    title.textContent = equipment.name;

    const image = printWindow.document.createElement("img");
    image.src = qrImage;
    image.width = 320;
    image.height = 320;
    image.alt = "Avadanlığın QR kodu";

    const code = printWindow.document.createElement("p");
    code.textContent = equipment.code;

    image.onload = () => {
      printWindow.focus();
      printWindow.print();
    };

    printWindow.document.body.append(title, image, code);
  }

  return qrImage ? (
    <div style={{ display: "grid", justifyItems: "center", gap: "12px" }}>
      <img
        src={qrImage}
        alt={`${equipment.name} QR kodu`}
        width="156"
        height="156"
        style={{ display: "block", margin: "auto" }}
      />

      <div style={{
        display: "flex",
        justifyContent: "center",
        gap: "8px",
        flexWrap: "wrap"
      }}>
        <a
          href={qrImage}
          download={`Fixora-QR-${equipment.id}.png`}
          className="fx2-btn fx2-btn-ghost"
          style={{ textDecoration: "none" }}
        >
          QR yüklə
        </a>

        <button
          type="button"
          className="fx2-btn fx2-btn-primary"
          onClick={printQr}
        >
          Çap et
        </button>
      </div>
    </div>
  ) : (
    <div>QR kod hazırlanır...</div>
  );
}

function StatusPill({ status }) {
  const cls =
    status === "Aktiv" || status === "Tamamlandı"
      ? "pill-ok"
      : status === "Təmirdə" || status === "Gözləyir"
        ? "pill-warn"
        : "pill-bad";
  return <span className={`fx2-pill ${cls}`}>{status}</span>;
}


function Brand() {
  return (
    <div className="fx-brand">
      <span className="fx-mark">
        <svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path
            d="M9 15V9H15 M25 9H31V15 M31 25V31H25 M15 31H9V25"
            stroke="#F0FDFA"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M20 10V15 M20 25V30 M10 20H15 M25 20H30 M12.9 12.9L16.4 16.4 M23.6 23.6L27.1 27.1 M27.1 12.9L23.6 16.4 M16.4 23.6L12.9 27.1"
            stroke="#99F6E4"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <circle cx="20" cy="20" r="4.5" fill="#99F6E4" />
          <circle cx="20" cy="20" r="2" fill="#0F766E" />
        </svg>
      </span>
      <span>FIXORA</span>
    </div>
  );
}

export default function App() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [roleChoice, setRoleChoice] = useState("admin");
  const [user, setUser] = useState(null);
  const [token, setToken] = useState("");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [logging, setLogging] = useState(false);

  const [tab, setTab] = useState("dashboard");
  const [equipment, setEquipment] = useState([]);
  const [apiConnected, setApiConnected] = useState(false);
  const [qrPage, setQrPage] = useState({
    loading: false,
    error: "",
    item: null,
  });
  const [requests] = useState(INITIAL_REQUESTS);
  const [logs, setLogs] = useState(INITIAL_LOGS);
  const [apiError, setApiError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("Hamısı");
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);

  const emptyForm = {
    companyId: "1",
    name: "",
    model: "",
    serialNumber: "",
    location: "",
    status: "Aktiv",
  };

  const [form, setForm] = useState(emptyForm);

  const isAdmin = user?.role === "admin";

  // Login olduqdan sonra avadanlıqları bazadan yüklə
  useEffect(() => {
    if (!loggedIn || !token) return;

    let alive = true;

    getEquipment(token)
      .then((items) => {
        if (!alive) return;
        setEquipment(items);
        setApiConnected(true);
        setApiError("");
      })
      .catch((error) => {
        if (!alive) return;
        setApiConnected(false);
        setApiError(
          "Avadanlıq məlumatları bazadan yüklənmədi. Backend bağlantısını yoxlayın."
        );
        console.error(error);
      });

  return () => {
      alive = false;
    };
  }, [loggedIn, token]);

  useEffect(() => {
    const match = window.location.pathname.match(
      /^\/equipment\/qr\/([^/]+)\/?$/
    );

    if (!match) return;

    let active = true;
    setQrPage({ loading: true, error: "", item: null });

    fetch(`${API_BASE}/equipment/qr/${encodeURIComponent(match[1])}`)
      .then(async (res) => {
        if (!res.ok) throw new Error("Avadanlıq tapılmadı");
        return res.json();
      })
      .then((data) => {
        if (active) {
          setQrPage({
            loading: false,
            error: "",
            item: mapEquipmentFromApi(data),
          });
        }
      })
      .catch((err) => {
        if (active) {
          setQrPage({
            loading: false,
            error: err.message || "Məlumat yüklənmədi",
            item: null,
          });
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const filteredEquipment = useMemo(() => {
    const q = search.trim().toLowerCase();

    return equipment.filter((item) => {
      if (filter !== "Hamısı" && item.status !== filter) return false;

      return !q || [
        item.name,
        item.model,
        item.serialNumber,
        item.code,
        item.location,
      ].some((value) =>
        String(value || "").toLowerCase().includes(q)
      );
    });
  }, [equipment, filter, search]);

  const activeCount = equipment.filter((x) => x.status === "Aktiv").length;
  const repairCount = equipment.filter((x) => x.status === "Təmirdə").length;
  const faultyCount = equipment.filter((x) => x.status === "Nasaz").length;
  const maxWeek = Math.max(...WEEKLY.map((x) => x.count));

  // Login
  async function handleLogin(event) {
    event.preventDefault();
    setLoginError("");
    setLogging(true);

    try {
      const result = await apiRequest("/auth/login", {
        method: "POST",
        body: JSON.stringify({
          email: email.trim(),
          password,
        }),
      });

      const receivedUser = result?.user;
      const receivedToken = result?.access_token;

      if (!receivedToken || !receivedUser?.role) {
        throw new Error("Backend gözlənilən login cavabını qaytarmadı.");
      }

      if (receivedUser.role.toLowerCase() !== roleChoice) {
        throw new Error(
          "Seçilmiş giriş növü hesabınızın roluna uyğun deyil."
        );
      }

      setToken(receivedToken);
      setUser(receivedUser);
      setLoggedIn(true);
      setLoginError("");
    } catch (error) {
      console.error(error);

      let message = error.message;

      if (message.includes("Failed to fetch")) {
        message =
          "Login API-yə qoşulmaq mümkün olmadı. Backend və CORS ayarlarını yoxlayın.";
      } else if (message.includes("401")) {
        message = "Email və ya şifrə yanlışdır.";
      }

      setLoginError(message);
    } finally {
      setLogging(false);
    }
  }

  // Çıxış
  function logout() {
    setLoggedIn(false);
    setUser(null);
    setToken("");
    setPassword("");
    setEmail("");
    setTab("dashboard");
    setEquipment([]);
    setApiConnected(false);
    setApiError("");
  }

  function openAdd() {
    setEditing(null);
    setForm(emptyForm);
    setApiError("");
    setModal(true);
  }

  function openEdit(item) {
    setEditing(item.id);

    setForm({
      companyId: String(item.companyId || 1),
      name: item.name,
      model: item.model || "",
      serialNumber: item.serialNumber || "",
      location: item.location || "",
      status: item.status,
    });

    setApiError("");
    setModal(true);
  }

  // Avadanlıq əlavə etmək və yeniləmək
  async function saveEquipment(event) {
    event.preventDefault();

    if (!form.name.trim() || !form.serialNumber.trim()) {
      setApiError("Avadanlığın adı və seriya nömrəsi mütləqdir.");
      return;
    }

    setSaving(true);
    setApiError("");

    try {
      if (editing !== null) {
        const updated = await editEquipment(editing, form, token);

        setEquipment((old) =>
          old.map((item) => item.id === editing ? updated : item)
        );

        setLogs((old) => [
          { text: `${updated.name} məlumatları yeniləndi.`, time: "İndi" },
          ...old,
        ]);
      } else {
        const created = await addEquipment(form, token);

        setEquipment((old) => [created, ...old]);

        setLogs((old) => [
          { text: `${created.name} avadanlığı əlavə edildi.`, time: "İndi" },
          ...old,
        ]);
      }

      setModal(false);
      setApiConnected(true);
    } catch (error) {
      console.error(error);
      setApiError(error.message || "Məlumat bazaya yazılmadı.");
    } finally {
      setSaving(false);
    }
  }

  // Avadanlıq silmək
  async function deleteItem(item) {
    if (!window.confirm(`"${item.name}" avadanlığını silmək istəyirsiniz?`)) {
      return;
    }

    try {
      await removeEquipment(item.id, token);

      setEquipment((old) => old.filter((x) => x.id !== item.id));

      setLogs((old) => [
        { text: `${item.name} silindi.`, time: "İndi" },
        ...old,
      ]);
    } catch (error) {
      window.alert(
        "Silinmə baş tutmadı. Avadanlıq müraciət və ya təmir qeydləri ilə əlaqəli ola bilər."
      );
      console.error(error);
    }
  }

  // Login səhifəsi
  if (!loggedIn) {
    return (
      <div className="fx">
        <style>{CSS}</style>

        <div className="fx-login">
          <section className="fx-login-side">
            <Brand />

            <div>
              <h1>Avadanlıqlarınızın idarəsi artıq daha asandır.</h1>

              <p>
                Fixora müəssisələr üçün avadanlıq, texniki xidmət,
                nasazlıq bildirişləri və təmir proseslərini vahid platformada
                birləşdirir.
              </p>
            </div>

            <span className="fx-small" style={{ color: "#d1fae5" }}>
              FIXORA · EQUIPMENT MANAGEMENT
            </span>
          </section>

          <section className="fx-login-main">
            <div className="fx-login-card">
              <Brand />

              <div style={{ height: 35 }} />

              <h2>Xoş gəlmisiniz!</h2>

              <p className="fx-muted">
                Davam etmək üçün hesabınıza daxil olun.
              </p>

              <div className="fx-role">
                <button
                  type="button"
                  className={roleChoice === "admin" ? "selected" : ""}
                  onClick={() => setRoleChoice("admin")}
                >
                  <div style={{ fontSize: 22 }}>♙</div>
                  Admin
                </button>

                <button
                  type="button"
                  className={roleChoice === "user" ? "selected" : ""}
                  onClick={() => setRoleChoice("user")}
                >
                  <div style={{ fontSize: 22 }}>♧</div>
                  İstifadəçi
                </button>
              </div>

              <form onSubmit={handleLogin}>
                <div className="fx-field">
                  <label>Email ünvanı</label>

                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="email@example.com"
                    autoComplete="username"
                    required
                  />
                </div>

                <div className="fx-field">
                  <label>Şifrə</label>

                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Şifrənizi daxil edin"
                    autoComplete="current-password"
                    required
                  />
                </div>

                {loginError && (
                  <div className="fx-error">{loginError}</div>
                )}

                <button
                  type="submit"
                  className="fx-btn fx-primary fx-block"
                  disabled={logging}
                >
                  {logging ? "Yoxlanılır..." : "Daxil ol"}
                </button>
              </form>

              <p
                className="fx-muted"
                style={{ marginTop: 20, textAlign: "center" }}
              >
                Hesab məlumatları administrator tərəfindən təqdim edilir.
              </p>
            </div>
          </section>
        </div>
      </div>
    );
  }

  const currentTab = TABS.find((item) => item[0] === tab);

  if (window.location.pathname.startsWith("/equipment/qr/")) {
    const item = qrPage.item;

    return (
      <div className="fx2-app" style={{ minHeight: "100vh", padding: 30 }}>
        <style>{STYLES}</style>
        <main style={{
          maxWidth: 650,
          margin: "40px auto",
          padding: 28,
          background: "#fff",
          borderRadius: 18,
          boxShadow: "0 8px 35px rgba(0,0,0,0.08)"
        }}>
          <FixoraLogo />
          <h1 style={{ marginTop: 28 }}>Avadanlıq məlumatları</h1>

          {qrPage.loading && <p>Məlumat yüklənir...</p>}
          {qrPage.error && <p style={{ color: "red" }}>{qrPage.error}</p>}

          {item && (
            <div style={{ lineHeight: 2, marginTop: 20 }}>
              <h2>{item.name}</h2>
              <p><b>Model:</b> {item.model || "-"}</p>
              <p><b>Seriya nömrəsi:</b> {item.serialNumber || "-"}</p>
              <p><b>Yerləşmə:</b> {item.location}</p>
              <p><b>Status:</b> {item.status}</p>
              <p><b>QR kod:</b> {item.code}</p>
            </div>
          )}
        </main>
      </div>
    );
  }

  return (
    <div className="fx">
      <style>{CSS}</style>

      <header className="fx-nav">
        <div className="fx-nav-inner">
          <Brand />

          <nav className="fx-nav-links">
            {TABS.filter(([id]) =>
              isAdmin || ["dashboard", "equipment", "requests"].includes(id)
            ).map(([id, label]) => (
              <button
                key={id}
                className={tab === id ? "active" : ""}
                onClick={() => setTab(id)}
              >
                {label}
              </button>
            ))}
          </nav>

          <div className="fx-user">
            <div className="fx-avatar">
              {(user?.full_name || user?.email || "U")
                .slice(0, 1)
                .toUpperCase()}
            </div>

            <div>
              <strong>{user?.full_name || user?.email}</strong>
              <div className="fx-small">
                {isAdmin ? "Administrator" : "İstifadəçi"}
              </div>
            </div>

            <button className="fx-btn fx-light" onClick={logout}>
              Çıxış
            </button>
          </div>
        </div>
      </header>

      <div className="fx-layout">
        <main className="fx-main">
          <div className="fx-hero">
            <div>
              <h1>
                {tab === "dashboard"
                  ? `Xoş gəlmisiniz, ${user?.full_name || user?.email}!`
                  : currentTab?.[1]}
              </h1>

              <p>
                Fixora avadanlıq və texniki xidmət idarəetmə sistemi.
              </p>
            </div>

            <span className="fx-online">
              {apiConnected ? "● FastAPI qoşulub" : "● Backend yoxlanılır"}
            </span>
          </div>

          {apiError && <div className="fx-error">{apiError}</div>}

          {tab === "dashboard" && (
            <>
              <section className="fx-grid">
                <div className="fx-card fx-stat dark">
                  <div className="fx-stat-label">Ümumi avadanlıq</div>
                  <div className="fx-stat-number">{equipment.length}</div>
                  <div className="fx-stat-note">
                    Məlumat bazasından yüklənib
                  </div>
                </div>

                <div className="fx-card fx-stat">
                  <div className="fx-stat-label">Aktiv avadanlıqlar</div>
                  <div className="fx-stat-number">{activeCount}</div>
                  <div className="fx-stat-note">İstifadəyə hazırdır</div>
                </div>

                <div className="fx-card fx-stat">
                  <div className="fx-stat-label">Təmir və nasazlıq</div>
                  <div className="fx-stat-number">
                    {repairCount + faultyCount}
                  </div>
                  <div className="fx-stat-note">
                    {repairCount} təmirdə · {faultyCount} nasaz
                  </div>
                </div>
              </section>

              <section className="fx-card">
                <div className="fx-card-head">
                  <h2>Həftəlik texniki baxış</h2>
                  <span className="fx-small">Nümunəvi göstəricilər</span>
                </div>

                <div className="fx-bars">
                  {WEEKLY.map((day) => (
                    <div
                      className="fx-bar"
                      key={day.day}
                      title={`${day.day}: ${day.jobs}`}
                    >
                      <span>{day.count}</span>

                      <div className="fx-bar-track">
                        <div
                          className="fx-bar-fill"
                          style={{
                            height: `${day.count / maxWeek * 100}%`,
                          }}
                        />
                      </div>

                      <span>{day.day}</span>
                    </div>
                  ))}
                </div>
              </section>

              <section className="fx-card">
                <div className="fx-card-head">
                  <h2>Avadanlıqların vəziyyəti</h2>

                  <button
                    className="fx-btn fx-light"
                    onClick={() => setTab("equipment")}
                  >
                    Hamısına bax
                  </button>
                </div>

                <EquipmentTable
                  items={equipment.slice(0, 5)}
                  isAdmin={isAdmin}
                  onEdit={openEdit}
                  onDelete={deleteItem}
                  onImage={setSelectedImage}
                />
              </section>
            </>
          )}

          {tab === "equipment" && (
            <section className="fx-card">
              <div className="fx-card-head">
                <h2>Avadanlıqlar ({filteredEquipment.length})</h2>

                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  <input
                    className="fx-search"
                    placeholder="Ad, model, seriya, QR axtar..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />

                  {isAdmin && (
                    <button className="fx-btn fx-primary" onClick={openAdd}>
                      + Yeni avadanlıq
                    </button>
                  )}
                </div>
              </div>

              <div className="fx-filters">
                {["Hamısı", "Aktiv", "Təmirdə", "Nasaz"].map((value) => (
                  <button
                    key={value}
                    className={`fx-filter ${filter === value ? "active" : ""}`}
                    onClick={() => setFilter(value)}
                  >
                    {value}
                  </button>
                ))}
              </div>

              <EquipmentTable
                items={filteredEquipment}
                isAdmin={isAdmin}
                onEdit={openEdit}
                onDelete={deleteItem}
                onImage={setSelectedImage}
              />
            </section>
          )}

          {tab === "requests" && (
            <section className="fx-card">
              <div className="fx-card-head">
                <h2>Sorğular və təmir müraciətləri</h2>
                <span className="fx-small">
                  Nümunə məlumatlar — API qoşulmayıb
                </span>
              </div>

              <RequestTable items={SAMPLE_REQUESTS} />

              <div className="fx-notice" style={{ marginTop: 15 }}>
                Bu bölmədə sorğuların yaradılması, texnikə təyin edilməsi və
                təmir statuslarının dəyişdirilməsi üçün backend API tələb olunur.
              </div>
            </section>
          )}

          {tab === "inspections" && (
            <section className="fx-card">
              <div className="fx-card-head">
                <h2>Planlı texniki baxış</h2>
                <span className="fx-small">Nümunə cədvəl</span>
              </div>

              <RequestTable
                items={[
                  {
                    id: "INS-01",
                    equipment: "MRT Soyutma Bloku",
                    priority: "Aylıq",
                    status: "Gözləyir",
                    date: "2026-12-28",
                  },
                  {
                    id: "INS-02",
                    equipment: "HVAC Kompressor",
                    priority: "Rüblük",
                    status: "Gözləyir",
                    date: "2027-01-12",
                  },
                ]}
              />

              <div className="fx-notice" style={{ marginTop: 15 }}>
                Planlı baxışların məlumat bazasında saxlanması üçün
                inspections API-si lazımdır.
              </div>
            </section>
          )}

          {tab === "staff" && (
            <section className="fx-card">
              <div className="fx-card-head">
                <h2>Texniki komanda</h2>
                <span className="fx-small">
                  Nümunə məlumatlar — API qoşulmayıb
                </span>
              </div>

              {SAMPLE_STAFF.map((person) => (
                <div className="fx-person" key={person.name}>
                  <div>
                    <strong>{person.name}</strong>
                    <div className="fx-small">{person.role}</div>
                    <div className="fx-small">{person.room}</div>
                  </div>
                  <span>{person.phone}</span>
                </div>
              ))}

              <div className="fx-notice" style={{ marginTop: 15 }}>
                Əməkdaş əlavə etmək, redaktə etmək və deaktivləşdirmək üçün
                backend staff API-si lazımdır.
              </div>
            </section>
          )}
        </main>

        <aside className="fx-rail">
          <section className="fx-card">
            <div className="fx-card-head">
              <h2>Canlı əməliyyatlar</h2>
              <span className="fx-small">Son dəyişikliklər</span>
            </div>

            <ul className="fx-feed">
              {logs.map((log, index) => (
                <li key={`${log.text}-${index}`}>
                  {log.text}
                  <time>{log.time}</time>
                </li>
              ))}
            </ul>
          </section>

          <section className="fx-card">
            <div className="fx-card-head">
              <h2>Növbədəki komanda</h2>
            </div>

            {SAMPLE_STAFF.map((person) => (
              <div className="fx-person" key={person.name}>
                <div>
                  <strong>{person.name}</strong>
                  <div className="fx-small">{person.role}</div>
                </div>
                <span className="fx-small">{person.room}</span>
              </div>
            ))}
          </section>
        </aside>
      </div>

      {modal && (
        <div
          className="fx-backdrop"
          onClick={() => !saving && setModal(false)}
        >
          <div className="fx-modal" onClick={(e) => e.stopPropagation()}>
            <h2>
              {editing !== null
                ? "Avadanlığı redaktə et"
                : "Yeni avadanlıq əlavə et"}
            </h2>

            <p className="fx-muted">
              Məlumatlar PostgreSQL bazasına göndəriləcək.
            </p>

            {apiError && <div className="fx-error">{apiError}</div>}

            <form onSubmit={saveEquipment}>
              <div className="fx-field">
                <label>Avadanlığın adı</label>
                <input
                  required
                  value={form.name}
                  onChange={(e) =>
                    setForm({ ...form, name: e.target.value })
                  }
                  placeholder="Məsələn: Kondisioner"
                />
              </div>

              <div className="fx-field">
                <label>Model</label>
                <input
                  value={form.model}
                  onChange={(e) =>
                    setForm({ ...form, model: e.target.value })
                  }
                  placeholder="Samsung AR12"
                />
              </div>

              <div className="fx-field">
                <label>Seriya nömrəsi</label>
                <input
                  required
                  value={form.serialNumber}
                  onChange={(e) =>
                    setForm({ ...form, serialNumber: e.target.value })
                  }
                  placeholder="SN-001"
                />
              </div>

              <div className="fx-field">
                <label>Şirkət ID</label>
                <input
                  type="number"
                  min="1"
                  value={form.companyId}
                  onChange={(e) =>
                    setForm({ ...form, companyId: e.target.value })
                  }
                />
              </div>

              <div className="fx-field">
                <label>Yerləşmə</label>
                <input
                  value={form.location}
                  onChange={(e) =>
                    setForm({ ...form, location: e.target.value })
                  }
                  placeholder="2-ci mərtəbə"
                />
              </div>

              <div className="fx-field">
                <label>Status</label>
                <select
                  value={form.status}
                  onChange={(e) =>
                    setForm({ ...form, status: e.target.value })
                  }
                >
                  <option>Aktiv</option>
                  <option>Təmirdə</option>
                  <option>Nasaz</option>
                </select>
              </div>

              <div className="fx-modal-foot">
                <button
                  type="button"
                  className="fx-btn fx-light"
                  onClick={() => setModal(false)}
                  disabled={saving}
                >
                  Ləğv et
                </button>

                <button
                  type="submit"
                  className="fx-btn fx-primary"
                  disabled={saving}
                >
                  {saving ? "Yadda saxlanılır..." : "Yadda saxla"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {qrItem && (
        <div className="fx2-backdrop" onClick={() => setQrItem(null)}>
          <div className="fx2-modal" onClick={(e) => e.stopPropagation()}>
            <h2 className="fx2-card-title">{qrItem.name}</h2>
            <p className="fx2-card-sub">{qrItem.location}</p>
            <div className="fx2-qr-box">
              <QrMatrix equipment={qrItem} />
              <span className="fx2-code">{qrItem.code}</span>
            </div>
            <div className="fx2-modal-foot">
              <button
                type="button"
                className="fx2-btn fx2-btn-ghost"
                onClick={() => copyCode(qrItem.code)}
              >
                {copiedCode === qrItem.code ? "Kopyalandı" : "Kodu kopyala"}
              </button>
              <button
                type="button"
                className="fx2-btn fx2-btn-primary"
                onClick={() => setQrItem(null)}
              >
                Bağla
              </button>
            </div>
          </div>
        </div>
      )}

      {selectedImage && (
        <div
          className="fx-backdrop"
          onClick={() => setSelectedImage(null)}
        >
          <div className="fx-modal" onClick={(e) => e.stopPropagation()}>
            <h2>{selectedImage.name}</h2>

            {selectedImage.image ? (
              <img
                src={selectedImage.image}
                alt={selectedImage.name}
                style={{ width: "100%", borderRadius: 10 }}
              />
            ) : (
              <div className="fx-notice">
                Bu avadanlıq üçün şəkil əlavə edilməyib.
              </div>
            )}

            <div className="fx-modal-foot">
              <button
                className="fx-btn fx-primary"
                onClick={() => setSelectedImage(null)}
              >
                Bağla
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Avadanlıq cədvəli
function EquipmentTable({ items, isAdmin, onEdit, onDelete, onImage }) {
  return (
    <div className="fx-table-wrap">
      <table className="fx-table">
        <thead>
          <tr>
            <th>Avadanlıq</th>
            <th>Model</th>
            <th>Seriya / QR</th>
            <th>Yerləşmə</th>
            <th>Status</th>
            <th>Son baxış</th>
            {isAdmin && <th>Əməliyyat</th>}
          </tr>
        </thead>

        <tbody>
          {items.map((item) => (
            <tr key={item.id}>
              <td>
                <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
                  <button
                    onClick={() => onImage(item)}
                    style={{
                      border: 0,
                      padding: 0,
                      background: "transparent",
                    }}
                    title="Şəkilə bax"
                  >
                    {item.image ? (
                      <img
                        className="fx-equipment-image"
                        src={item.image}
                        alt=""
                      />
                    ) : (
                      <span
                        className="fx-equipment-image"
                        style={{ display: "grid", placeItems: "center" }}
                      >
                        ▣
                      </span>
                    )}
                  </button>

                  <strong>{item.name}</strong>
                </div>
              </td>

              <td>{item.model || "—"}</td>
              <td>
                <span className="fx-code">
                  {item.serialNumber || item.code}
                </span>
              </td>
              <td>{item.location}</td>
              <td><Pill status={item.status} /></td>
              <td>{item.lastMaintenance}</td>

              {isAdmin && (
                <td>
                  <div className="fx-actions">
                    <button
                      className="fx-btn fx-light"
                      onClick={() => onEdit(item)}
                    >
                      Redaktə
                    </button>

                    <button
                      className="fx-btn fx-danger"
                      onClick={() => onDelete(item)}
                    >
                      Sil
                    </button>
                  </div>
                </td>
              )}
            </tr>
          ))}

          {!items.length && (
            <tr>
              <td
                className="fx-empty"
                colSpan={isAdmin ? 7 : 6}
              >
                Avadanlıq tapılmadı və ya məlumat bazasından yüklənməyib.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

// Sorğular cədvəli
function RequestTable({ items }) {
  return (
    <div className="fx-table-wrap">
      <table className="fx-table">
        <thead>
          <tr>
            <th>Qeyd</th>
            <th>Avadanlıq</th>
            <th>Prioritet / dövr</th>
            <th>Status</th>
            <th>Tarix</th>
          </tr>
        </thead>

        <tbody>
          {items.map((item) => (
            <tr key={item.id}>
              <td>
                <span className="fx-code">{item.id}</span>
              </td>
              <td><strong>{item.equipment}</strong></td>
              <td>{item.priority}</td>
              <td><Pill status={item.status} /></td>
              <td>{item.date}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
