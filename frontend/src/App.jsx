
import { useEffect, useMemo, useState } from "react";
import QRCode from "qrcode";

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
.fx-brand{display:flex;align-items:center;gap:11px;font-size:20px;font-weight:800;letter-spacing:2px}
.fx-mark{width:39px;height:39px;border-radius:12px;background:#0f766e;color:white;display:grid;place-items:center;font-size:22px}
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
.fx-bar{position:relative}.fx-tip{display:none;position:absolute;bottom:60%;left:50%;transform:translateX(-50%);width:210px;max-height:220px;overflow:auto;background:#fff;border:1px solid #e2e8f0;border-radius:10px;box-shadow:0 8px 24px #0f172a33;padding:10px;text-align:left;font-size:11px;color:#334155;z-index:20}.fx-bar:hover .fx-tip,.fx-bar:focus .fx-tip{display:block}.fx-bar:first-child .fx-tip{left:0;transform:none}.fx-bar:nth-child(7) .fx-tip{left:auto;right:0;transform:none}.fx-tip-row{border-left:4px solid;padding-left:7px;margin-bottom:8px}
.fx-table-wrap{overflow-x:auto}
.fx-table{border-collapse:collapse;width:100%;font-size:12px;min-width:650px}
.fx-table th{text-align:left;color:#94a3b8;font-size:10px;padding:12px;border-bottom:1px solid #e2e8f0}
.fx-table td{padding:13px 12px;border-bottom:1px solid #f1f5f9}
.fx-table tr:hover td{background:#f8fafc}
.fx-pill{padding:5px 9px;border-radius:30px;font-size:10px;font-weight:700;white-space:nowrap}
.ok{background:#e8f8ef;color:#047857}.warn{background:#fff7e6;color:#b45309}.bad{background:#fff0f1;color:#be123c}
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
.fx-profile-overlay{position:fixed;inset:0;background:rgba(15,23,42,.45);display:flex;justify-content:flex-end;z-index:1000}
.fx-profile-drawer{width:340px;max-width:100%;height:100%;background:#fff;padding:24px;overflow-y:auto;box-sizing:border-box}
.fx-empty{text-align:center;color:#94a3b8;padding:30px!important}
.fx-equipment-image{width:42px;height:42px;border-radius:9px;object-fit:cover;background:#e8f1f2}
.fx-notice{padding:13px;border-radius:9px;background:#fffbeb;color:#92400e;font-size:12px;line-height:1.6}
@media(max-width:1050px){.fx-layout{grid-template-columns:1fr}.fx-rail{display:grid;grid-template-columns:1fr 1fr}}
@media(max-width:750px){.fx-login{grid-template-columns:1fr}.fx-login-side{padding:35px;min-height:260px}.fx-login-side h1{font-size:34px}.fx-grid{grid-template-columns:1fr}.fx-layout{padding:15px}.fx-nav-inner{padding:12px}.fx-rail{grid-template-columns:1fr}.fx-search{min-width:0;width:100%}}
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
    : ["Təmirdə", "Gözləyir"].includes(status) ? "warn" : "bad";
  return <span className={`fx-pill ${cls}`}>{status}</span>;
}

function Brand() {
  return (
    <div style={{
      display: "flex",
      alignItems: "center",
      gap: 10,
      fontWeight: 800,
      fontSize: 23,
      color: "#252044"
    }}>
      <div style={{
        width: 42,
        height: 42,
        borderRadius: 12,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "linear-gradient(135deg, #7657e8, #5035b8)",
        color: "#fff",
        fontSize: 24,
        fontWeight: 900
      }}>
        F
      </div>
      <span>Fixora</span>
    </div>
  );
}

const API_BASE = import.meta.env.VITE_API_URL || "";

const INITIAL_LOGS = [
  {
    text: "Fixora idarəetmə paneli başladıldı.",
    time: "İndi",
  },
];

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

function localDateKey(value = new Date()) {
  const date = value instanceof Date ? value : new Date(value);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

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

function QrMatrix({ equipment }) {
  const [qrImage, setQrImage] = useState("");
  const [qrError, setQrError] = useState("");

  useEffect(() => {
    let active = true;
    setQrImage("");
    setQrError("");

    const code = String(equipment?.code || "").trim();
    if (!code || code.startsWith("EQ-")) {
      setQrError("Bu avadanlıq üçün QR kod mövcud deyil.");
      return () => { active = false; };
    }

    // QR kod cari sayt ünvanını saxlayır. Telefonda Tailscale aktiv olduqda
    // window.location.origin Tailscale IP ünvanı olacaq.
    const targetUrl = `${window.location.origin}/equipment/qr/${encodeURIComponent(code)}`;

    QRCode.toDataURL(targetUrl, {
      width: 240,
      margin: 2,
      errorCorrectionLevel: "H",
    })
      .then((dataUrl) => {
        if (active) setQrImage(dataUrl);
      })
      .catch((error) => {
        console.error("QR kod yaradılmadı:", error);
        if (active) setQrError("QR kod yaratmaq mümkün olmadı.");
      });

    return () => { active = false; };
  }, [equipment?.code]);

  if (qrError) {
    return <div style={{ width: 240, minHeight: 80, display: "grid", placeItems: "center", color: "#be123c", fontSize: 12, textAlign: "center", padding: 12 }}>{qrError}</div>;
  }

  if (!qrImage) {
    return <div style={{ width: 240, height: 240, display: "grid", placeItems: "center", color: "#64748b", fontSize: 12 }}>QR kod hazırlanır...</div>;
  }

  return <img src={qrImage} alt={`${equipment?.name || "Avadanlıq"} QR kodu`} width="240" height="240" style={{ display: "block", width: 240, height: 240, objectFit: "contain" }} />;
}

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
    nextMaintenance: row.next_maintenance
      ? String(row.next_maintenance).slice(0, 10)
      : "—",
  };
}

async function getEquipment(token) {
  const data = await apiRequest("/equipment/", {}, token);
  return Array.isArray(data) ? data.map(mapEquipment) : [];
}

async function addEquipment(form, token) {
  const body = {
    company_id: 1,
    asset_name: form.name.trim(),
    model: form.model.trim() || null,
    serial_number: form.serialNumber.trim(),
    location: form.location.trim() || "Əsas bina",
    status: statusToApi(form.status),
    image_url: form.imageUrl?.trim() || null,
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

async function editEquipment(id, form, token) {
  const body = {
    asset_name: form.name.trim(),
    model: form.model.trim() || null,
    serial_number: form.serialNumber.trim(),
    location: form.location.trim() || "Əsas bina",
    status: statusToApi(form.status),
    image_url: form.imageUrl?.trim() || null,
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

async function removeEquipment(id, token) {
  return apiRequest(
    `/equipment/${id}`,
    {
      method: "DELETE",
    },
    token
  );
}

// Təmir müraciətlərini backend-dən gətir.
async function getRepairRequests(token) {
  const data = await apiRequest("/requests/", {}, token);
  return Array.isArray(data) ? data : [];
}

// Şirkətə aid texnikləri backend-dən gətir.
async function getTechnicians(token) {
  const data = await apiRequest("/requests/technicians", {}, token);
  return Array.isArray(data) ? data : [];
}

// Yeni təmir müraciəti yarat.
async function addRepairRequest(form, token) {
  const body = {
    asset_id: Number(form.assetId),
    description: form.description.trim(),
    priority: form.priority,
    assigned_to: form.assignedTo ? Number(form.assignedTo) : null,
  };

  return apiRequest(
    "/requests/",
    {
      method: "POST",
      body: JSON.stringify(body),
    },
    token
  );
}

// Təmir müraciətinin statusunu və texnikini yenilə.
async function updateRepairRequest(id, form, token) {
  const body = {};

  if (form.status) body.status = form.status;

  if (form.assignedTo !== undefined) {
    body.assigned_to = form.assignedTo ? Number(form.assignedTo) : null;
  }

  return apiRequest(
    `/requests/${id}`,
    {
      method: "PATCH",
      body: JSON.stringify(body),
    },
    token
  );
}

async function getInspections(token) {
  const data = await apiRequest("/inspections/", {}, token);
  return Array.isArray(data) ? data : [];
}

async function saveInspection(payload, token) {
  return apiRequest("/inspections/", { method: "POST", body: JSON.stringify(payload) }, token);
}

async function updateInspection(id, payload, token) {
  return apiRequest(`/inspections/${id}`, { method: "PATCH", body: JSON.stringify(payload) }, token);
}

async function deleteInspection(id, token) {
  return apiRequest(`/inspections/${id}`, { method: "DELETE" }, token);
}

async function getStaff(token) {
  const data = await apiRequest("/staff/", {}, token);
  return Array.isArray(data) ? data : [];
}

async function createStaff(payload, token) {
  return apiRequest("/staff/", { method: "POST", body: JSON.stringify(payload) }, token);
}

async function getTeams(token) {
  const data = await apiRequest("/staff/teams", {}, token);
  return Array.isArray(data) ? data : [];
}

async function createTeam(payload, token) {
  return apiRequest("/staff/teams", { method: "POST", body: JSON.stringify(payload) }, token);
}

async function addTeamMember(teamId, userId, token) {
  return apiRequest(`/staff/teams/${teamId}/members`, { method: "POST", body: JSON.stringify({ user_id: Number(userId) }) }, token);
}

async function getNotifications(token) {
  const data = await apiRequest("/notifications/", {}, token);
  return Array.isArray(data) ? data : [];
}

async function markNotificationRead(id, token) {
  return apiRequest(`/notifications/${id}/read`, { method: "PATCH", body: JSON.stringify({}) }, token);
}

export default function App() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [roleChoice, setRoleChoice] = useState("admin");
  const [user, setUser] = useState(null);
  const [token, setToken] = useState("");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState("");
  const [logging, setLogging] = useState(false);

  const [tab, setTab] = useState("dashboard");
  const [equipment, setEquipment] = useState([]);
  const [repairRequests, setRepairRequests] = useState([]);
  const [technicians, setTechnicians] = useState([]);
  const [inspections, setInspections] = useState([]);
  const [staffMembers, setStaffMembers] = useState([]);
  const [teams, setTeams] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [selectedWeekOffset, setSelectedWeekOffset] = useState(0);
  const [selectedDate, setSelectedDate] = useState("");
  const [inspectionFormOpen, setInspectionFormOpen] = useState(false);
  const [inspectionForm, setInspectionForm] = useState({ asset_id: "", title: "Texniki baxış", frequency: "Aylıq", inspection_date: localDateKey(), technician_id: "", notes: "" });
  const [staffFormOpen, setStaffFormOpen] = useState(false);
  const [staffForm, setStaffForm] = useState({ full_name: "", email: "", password: "" });
  const [teamForm, setTeamForm] = useState({ team_name: "", description: "" });
  const [teamMemberChoice, setTeamMemberChoice] = useState({});
  const [selectedProfile, setSelectedProfile] = useState(null);
  const [requestsLoading, setRequestsLoading] = useState(false);
  const [requestError, setRequestError] = useState("");
  const [requestModal, setRequestModal] = useState(false);
  const [requestSaving, setRequestSaving] = useState(false);
  const [requestForm, setRequestForm] = useState({
    assetId: "",
    description: "",
    priority: "Orta",
    assignedTo: "",
  });
  const [apiConnected, setApiConnected] = useState(false);
  const [qrPage, setQrPage] = useState({
    loading: false,
    error: "",
    item: null,
  });

  const [logs, setLogs] = useState(INITIAL_LOGS);
  const [apiError, setApiError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("Hamısı");
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const [qrItem, setQrItem] = useState(null);
  const [copiedCode, setCopiedCode] = useState("");

  const emptyForm = {
    name: "",
    model: "",
    serialNumber: "",
    location: "",
    status: "Aktiv",
    imageUrl: "",
  };

  const [form, setForm] = useState(emptyForm);

  const isAdmin = user?.role === "admin";
  const isTechnician = user?.role === "technician";
  const canCreateRequest = isAdmin;

  // QR kodla açılan səhifənin məlumatlarını yüklə.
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
            item: mapEquipment(data),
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

  // Login olduqdan sonra avadanlıqları bazadan yüklə.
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

  // Login olduqdan sonra təmir müraciətlərini və texnikləri yüklə.
  useEffect(() => {
    if (!loggedIn || !token) return;

    let alive = true;
    setRequestsLoading(true);
    setRequestError("");

    Promise.all([getRepairRequests(token), getTechnicians(token), getInspections(token), getStaff(token), getNotifications(token)])
      .then(([requests, techs, planned, people, alerts]) => {
        if (!alive) return;
        setRepairRequests(requests);
        setTechnicians(techs);
        setInspections(planned);
        setStaffMembers(people);
        setNotifications(alerts);
        if (user?.role === "admin") {
          getTeams(token).then((items) => { if (alive) setTeams(items); }).catch(console.error);
        }
      })
      .catch((error) => {
        if (!alive) return;
        console.error(error);
        setRequestError(
          "Təmir müraciətləri yüklənmədi. Backend bağlantısını yoxlayın."
        );
      })
      .finally(() => {
        if (alive) setRequestsLoading(false);
      });

    return () => {
      alive = false;
    };
  }, [loggedIn, token, user?.role]);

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
  const weekStart = useMemo(() => {
    const now = new Date();
    const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7) + selectedWeekOffset * 7);
    return monday;
  }, [selectedWeekOffset]);
  const weeklyDays = useMemo(() => Array.from({ length: 7 }, (_, index) => {
    const date = new Date(weekStart);
    date.setDate(weekStart.getDate() + index);
    const key = localDateKey(date);
    const items = inspections.filter((item) => String(item.inspection_date).slice(0, 10) === key);
    return { date, key, items, count: items.length, day: ["B.e", "Ç.a", "Ç", "C.a", "C", "Ş", "B"][index] };
  }), [weekStart, inspections]);
  const dayColor = (x) => {
    if (x.status === "Tamamlandı") return "#16a34a";
    if (x.status === "Ləğv edildi") return "#94a3b8";
    if (String(x.inspection_date).slice(0, 10) < localDateKey()) return "#e11d48";
    return x.status === "İcradadır" ? "#2563eb" : "#f59e0b";
  };
  const maxWeek = Math.max(1, ...weeklyDays.map((x) => x.count));
  const selectedDayInspections = inspections.filter((item) => String(item.inspection_date).slice(0, 10) === selectedDate);
  const todayKey = localDateKey();
  const overdueInspections = inspections.filter((item) => item.status !== "Tamamlandı" && String(item.inspection_date).slice(0, 10) < todayKey);
  const upcomingInspections = inspections.filter((item) => item.status !== "Tamamlandı" && String(item.inspection_date).slice(0, 10) >= todayKey).sort((a, b) => String(a.inspection_date).localeCompare(String(b.inspection_date))).slice(0, 5);

  async function handleLogin(event) {
    event.preventDefault();
    setLoginError("");
    setLogging(true);

    try {
      const result = await apiRequest("/auth/login", {
        method: "POST",
        body: JSON.stringify({
          company_id: 1,
          email: email.trim(),
          password,
        }),
      });

      const receivedUser = result?.user;
      const receivedToken = result?.access_token;

      if (!receivedToken || !receivedUser?.role) {
        throw new Error("Backend gözlənilən login cavabını qaytarmadı.");
      }

      if (!["admin", "technician"].includes(
        String(receivedUser.role).toLowerCase()
      )) {
        throw new Error(
          "Bu sistemdə yalnız Admin və Texnik hesabları ilə giriş mümkündür."
        );
      }

      if (String(receivedUser.role).toLowerCase() !== roleChoice) {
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

      let message = error.message || "Giriş zamanı xəta baş verdi.";

      if (message.includes("Failed to fetch")) {
        message =
          "Login API-yə qoşulmaq mümkün olmadı. Backend və CORS ayarlarını yoxlayın.";
      } else if (message.includes("401")) {
        message = "Email və ya şifrə yanlışdır.";
      } else if (message.includes("422")) {
        message = "Login məlumatları düzgün göndərilməyib.";
      }

      setLoginError(message);
    } finally {
      setLogging(false);
    }
  }

  function logout() {
    setLoggedIn(false);
    setUser(null);
    setToken("");
    setPassword("");
    setEmail("");
    setTab("dashboard");
    setEquipment([]);
    setRepairRequests([]);
    setTechnicians([]);
    setInspections([]);
    setStaffMembers([]);
    setTeams([]);
    setNotifications([]);
    setRequestError("");
    setApiConnected(false);
    setApiError("");
  }

  function openAdd() {
    if (!isAdmin) return;

    setEditing(null);
    setForm(emptyForm);
    setApiError("");
    setModal(true);
  }

  function openEdit(item) {
    if (!isAdmin) return;

    setEditing(item.id);

    setForm({
      name: item.name,
      model: item.model || "",
      serialNumber: item.serialNumber || "",
      location: item.location || "",
      status: item.status,
      imageUrl: item.image || "",
    });

    setApiError("");
    setModal(true);
  }

  async function saveEquipment(event) {
    event.preventDefault();

    if (!isAdmin) return;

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

  async function deleteItem(item) {
    if (!isAdmin) return;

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
        "Silinmə baş tutmadı. Avadanlıq başqa qeydlərlə əlaqəli ola bilər."
      );
      console.error(error);
    }
  }

  function openRequestAdd() {
    if (!isAdmin) return;

    setRequestError("");
    setRequestForm({
      assetId: equipment[0]?.id ? String(equipment[0].id) : "",
      description: "",
      priority: "Orta",
      assignedTo: "",
    });
    setRequestModal(true);
  }

  async function refreshRepairRequests() {
    const [items, alerts] = await Promise.all([getRepairRequests(token), getNotifications(token)]);
    setRepairRequests(items);
    setNotifications(alerts);
  }

  async function saveRepairRequest(event) {
    event.preventDefault();

    if (!isAdmin) return;

    if (!requestForm.assetId || !requestForm.description.trim()) {
      setRequestError("Avadanlıq və müraciətin təsviri mütləqdir.");
      return;
    }

    setRequestSaving(true);
    setRequestError("");

    try {
      const result = await addRepairRequest(requestForm, token);
      await refreshRepairRequests();
      setRequestModal(false);

      setLogs((old) => [
        {
          text: `Yeni təmir müraciəti yaradıldı. ID: ${result?.request_id ?? "—"}`,
          time: "İndi",
        },
        ...old,
      ]);
    } catch (error) {
      console.error(error);
      setRequestError(error.message || "Təmir müraciəti yaradılmadı.");
    } finally {
      setRequestSaving(false);
    }
  }

  // Statusu yalnız Admin dəyişə bilər.
  async function changeRepairStatus(request, status) {
    if (!isAdmin) return;

    try {
      await updateRepairRequest(request.request_id, { status }, token);
      await refreshRepairRequests();

      setLogs((old) => [
        {
          text: `#${request.request_id} müraciətinin statusu: ${status}`,
          time: "İndi",
        },
        ...old,
      ]);

      setRequestError("");
    } catch (error) {
      console.error(error);
      setRequestError(error.message || "Müraciətin statusu dəyişdirilmədi.");
    }
  }

  // Admin müraciətə texnik təyin edə və ya təyinatı dəyişə bilər.
  async function changeRepairAssignment(request, assignedTo) {
    if (!isAdmin) return;

    try {
      await updateRepairRequest(
        request.request_id,
        { assignedTo },
        token
      );

      await refreshRepairRequests();
      setRequestError("");

      setLogs((old) => [
        {
          text: `#${request.request_id} müraciətinin texniki yeniləndi.`,
          time: "İndi",
        },
        ...old,
      ]);
    } catch (error) {
      console.error(error);
      setRequestError(error.message || "Texnik təyin edilmədi.");
    }
  }

  // Texnik işi bitirdikdə Admin təsdiqinə göndərir.
  async function reportWorkFinished(request) {
    if (!isTechnician) return;

    try {
      await updateRepairRequest(
        request.request_id,
        { status: "Yoxlama gözləyir" },
        token
      );

      await refreshRepairRequests();

      setLogs((old) => [
        {
          text: `#${request.request_id} təmir işi Admin təsdiqinə göndərildi.`,
          time: "İndi",
        },
        ...old,
      ]);

      setRequestError("");
    } catch (error) {
      console.error(error);
      setRequestError(
        error.message || "Təmir işi təsdiq üçün göndərilmədi."
      );
    }
  }

  async function reloadPlanning() {
    const [planned, people] = await Promise.all([getInspections(token), getStaff(token)]);
    setInspections(planned);
    setStaffMembers(people);
  }

  async function handleCreateInspection(event) {
    event.preventDefault();
    try {
      await saveInspection(inspectionForm, token);
      await reloadPlanning();
      setInspectionFormOpen(false);
      setInspectionForm({ asset_id: "", title: "Texniki baxış", frequency: "Aylıq", inspection_date: localDateKey(), technician_id: "", notes: "" });
    } catch (error) { window.alert(error.message || "Planlı baxış yaradılmadı"); }
  }

  async function finishInspection(item) {
    try {
      await updateInspection(item.inspection_id, { status: "Tamamlandı" }, token);
      await reloadPlanning();
    } catch (error) { window.alert(error.message || "Baxış tamamlanmadı"); }
  }

  async function removeInspection(item) {
    if (!window.confirm(`"${item.title}" baxışını silmək istəyirsiniz?`)) return;
    try { await deleteInspection(item.inspection_id, token); await reloadPlanning(); }
    catch (error) { window.alert(error.message || "Baxış silinmədi"); }
  }

  async function handleCreateStaff(event) {
    event.preventDefault();
    try {
      const person = await createStaff(staffForm, token);
      setStaffMembers((old) => [...old, person]);
      setTechnicians((old) => [...old, person]);
      setStaffForm({ full_name: "", email: "", password: "" });
      setStaffFormOpen(false);
    } catch (error) { window.alert(error.message || "Texnik hesabı yaradılmadı"); }
  }

  async function handleCreateTeam(event) {
    event.preventDefault();
    try {
      const team = await createTeam(teamForm, token);
      setTeams((old) => [...old, team]);
      setTeamForm({ team_name: "", description: "" });
    } catch (error) { window.alert(error.message || "Komanda yaradılmadı"); }
  }

  async function handleAddTeamMember(teamId) {
    const userId = teamMemberChoice[teamId];
    if (!userId) return;
    try {
      await addTeamMember(teamId, userId, token);
      setTeams(await getTeams(token));
      setTeamMemberChoice((old) => ({ ...old, [teamId]: "" }));
    } catch (error) { window.alert(error.message || "Komandaya üzv əlavə edilmədi"); }
  }

  async function readNotification(item) {
    try {
      await markNotificationRead(item.notification_id, token);
      setNotifications((old) => old.map((x) => x.notification_id === item.notification_id ? { ...x, is_read: true } : x));
    } catch (error) { console.error(error); }
  }

  async function copyCode(code) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(code);
      } else {
        const area = document.createElement("textarea");
        area.value = code;
        document.body.appendChild(area);
        area.select();
        const ok = document.execCommand("copy");
        area.remove();
        if (!ok) throw new Error("copy failed");
      }
      setCopiedCode(code);

      setTimeout(() => {
        setCopiedCode("");
      }, 2000);
    } catch (error) {
      console.error(error);
      window.alert("QR kodu kopyalamaq mümkün olmadı.");
    }
  }

  function printQr(item) {
    const image = document.querySelector(".fx-qr-box img");
    if (!image) return;
    const win = window.open("", "_blank", "width=420,height=520");
    if (!win) return window.alert("Brauzer yeni pəncərəni blokladı.");
    const doc = win.document;
    doc.title = "QR kod";
    doc.body.style.cssText = "text-align:center;font-family:sans-serif";
    const name = doc.createElement("h2");
    name.textContent = item.name;
    const place = doc.createElement("p");
    place.textContent = item.location || "";
    const img = doc.createElement("img");
    img.onload = () => { win.focus(); win.print(); };
    img.src = image.src;
    doc.body.append(name, place, img);
  }

  // QR səhifəsi login tələb etmədən göstərilir.
  if (window.location.pathname.startsWith("/equipment/qr/")) {
    const item = qrPage.item;

    return (
      <div className="fx" style={{ minHeight: "100vh", padding: 30 }}>


        <style>{CSS}</style>

        <main style={{
          maxWidth: 650,
          margin: "40px auto",
          padding: 28,
          background: "#fff",
          borderRadius: 18,
          boxShadow: "0 8px 35px rgba(0,0,0,0.08)"
        }}>
          <Brand />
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
              <p><b>Son texniki baxış:</b> {item.lastMaintenance}</p>
              <p><b>Növbəti texniki baxış:</b> {item.nextMaintenance}</p>
              <p><b>QR kod:</b> {item.code}</p>
            </div>
          )}
        </main>
      </div>
    );
  }

  // Login səhifəsi.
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
                  className={roleChoice === "technician" ? "selected" : ""}
                  onClick={() => setRoleChoice("technician")}
                >
                  <div style={{ fontSize: 22 }}>♧</div>
                  Texnik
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

                  <div className="fx-password-wrap">
                    <input
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Şifrənizi daxil edin"
                      autoComplete="current-password"
                      required
                    />

                    <button
                      type="button"
                      className="fx-password-toggle"
                      aria-label={showPassword ? "Şifrəni gizlət" : "Şifrəni göstər"}
                      title={showPassword ? "Şifrəni gizlət" : "Şifrəni göstər"}
                      onClick={() => setShowPassword((old) => !old)}
                    >
                      {showPassword ? (
                        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M3 3l18 18" /><path d="M10.6 10.6a2 2 0 002.8 2.8" /><path d="M9.9 5.2A10.8 10.8 0 0112 5c5 0 8.5 4.5 9.5 7-.4 1-1.2 2.1-2.3 3.1M6.2 6.2C4.3 7.5 3 9.5 2.5 12c.7 1.8 2.2 3.5 4.2 4.8A10.8 10.8 0 0012 19c1.2 0 2.3-.2 3.3-.6" /></svg>
                      ) : (
                        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M2.5 12S6 5 12 5s9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7z" /><circle cx="12" cy="12" r="3" /></svg>
                      )}
                    </button>
                  </div>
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

  // İstifadəçinin roluna uyğun müraciətlər.
  const visibleRepairRequests = isAdmin
    ? repairRequests
    : repairRequests.filter(
      (item) =>
        Number(item.assigned_to) ===
        Number(user?.user_id || user?.id)
    );

  return (
    <div className="fx">


      <style>{CSS}</style>

      <header className="fx-nav">
        <div className="fx-nav-inner">
          <Brand />

          <nav className="fx-nav-links">
            {TABS.filter(([id]) =>
              isAdmin || ["dashboard", "equipment", "requests", "inspections"].includes(id)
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
                {isAdmin ? "Administrator" : "Texnik"}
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
                  <div>
                    <h2>Həftəlik texniki baxış planı</h2>
                    <span className="fx-small">{weekStart.toLocaleDateString("az-AZ")} – {new Date(weekStart.getFullYear(), weekStart.getMonth(), weekStart.getDate() + 6).toLocaleDateString("az-AZ")}</span>
                  </div>
                  <div className="fx-actions">
                    <button className="fx-btn fx-light" onClick={() => setSelectedWeekOffset((v) => v - 1)}>‹ Əvvəlki</button>
                    <button className="fx-btn fx-light" onClick={() => setSelectedWeekOffset(0)}>Bu həftə</button>
                    <button className="fx-btn fx-light" onClick={() => setSelectedWeekOffset((v) => v + 1)}>Növbəti ›</button>
                  </div>
                </div>
                <div className="fx-bars">
                  {weeklyDays.map((day) => (
                    <button type="button" className="fx-bar" key={day.key} onClick={() => setSelectedDate(day.key)} style={{ border: selectedDate === day.key ? "1px solid #0f766e" : 0, background: selectedDate === day.key ? "#f0fdfa" : "transparent", cursor: "pointer" }}>
                      <span>{day.count}</span>
                      <div className="fx-bar-track"><div className="fx-bar-fill" style={{ height: `${day.count / maxWeek * 100}%`, display: "flex", flexDirection: "column" }}>{day.items.map((x) => <div key={x.inspection_id} style={{ flex: 1, background: dayColor(x) }} />)}</div></div>
                      <span>{day.day}</span>
                      <div className="fx-tip">
                        <strong>{day.date.toLocaleDateString("az-AZ")}</strong>
                        {!day.items.length && <div>Bu gün üçün planlı baxış yoxdur.</div>}
                        {day.items.map((x) => <div className="fx-tip-row" key={x.inspection_id} style={{ borderColor: dayColor(x), marginTop: 8 }}><strong>{x.equipment_name}</strong><div>{x.title}</div><div style={{ color: dayColor(x) }}>{x.status}</div><div>{x.technician_name || "Texnik təyin edilməyib"}</div>{x.notes && <div>Qeyd: {x.notes}</div>}</div>)}
                      </div>
                      <span className="fx-small">{day.date.getDate()}</span>
                    </button>
                  ))}
                </div>
                {selectedDate && <div style={{ marginTop: 16, borderTop: "1px solid #edf1f3", paddingTop: 12 }}>
                  <div className="fx-card-head"><strong>{new Date(`${selectedDate}T00:00:00`).toLocaleDateString("az-AZ")} — baxışlar</strong><button className="fx-btn fx-light" onClick={() => setSelectedDate("")}>Bağla</button></div>
                  {selectedDayInspections.length ? <RequestTable items={selectedDayInspections.map((x) => ({ id: `INS-${x.inspection_id}`, equipment: x.equipment_name, priority: x.frequency, status: x.status, date: x.inspection_date }))} /> : <p className="fx-muted">Bu gün üçün planlı baxış yoxdur.</p>}
                </div>}
              </section>

              <section className="fx-grid">
                <div className="fx-card fx-stat"><div className="fx-stat-label">Gecikmiş baxışlar</div><div className="fx-stat-number">{overdueInspections.length}</div><div className="fx-stat-note">Vaxtı keçmiş planlar</div></div>
                <div className="fx-card fx-stat"><div className="fx-stat-label">Yaxınlaşan baxışlar</div><div className="fx-stat-number">{upcomingInspections.length}</div><div className="fx-stat-note">Növbəti planlar</div></div>
                <div className="fx-card fx-stat"><div className="fx-stat-label">Tamamlanan baxışlar</div><div className="fx-stat-number">{inspections.filter((x) => x.status === "Tamamlandı").length}</div><div className="fx-stat-note">Ümumi tarixçə</div></div>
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
                  onQr={setQrItem}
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
                onQr={setQrItem}
              />
            </section>
          )}

          {tab === "requests" && (
            <section className="fx-card">
              <div className="fx-card-head">
                <div>
                  <h2>Sorğular və təmir müraciətləri</h2>
                  <span className="fx-small">
                    {isAdmin
                      ? `Bütün müraciətlər: ${visibleRepairRequests.length}`
                      : `Sizə təyin edilən müraciətlər: ${visibleRepairRequests.length}`}
                  </span>
                </div>

                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  <button
                    type="button"
                    className="fx-btn fx-light"
                    onClick={() => {
                      setRequestsLoading(true);
                      refreshRepairRequests()
                        .catch((error) =>
                          setRequestError(error.message || "Yenilənmədi")
                        )
                        .finally(() => setRequestsLoading(false));
                    }}
                    disabled={requestsLoading}
                  >
                    {requestsLoading ? "Yüklənir..." : "Yenilə"}
                  </button>

                  {canCreateRequest && (
                    <button
                      type="button"
                      className="fx-btn fx-primary"
                      onClick={openRequestAdd}
                      disabled={!equipment.length}
                    >
                      + Yeni müraciət
                    </button>
                  )}
                </div>
              </div>

              {requestError && <div className="fx-error">{requestError}</div>}

              {requestsLoading ? (
                <div className="fx-empty">Təmir müraciətləri yüklənir...</div>
              ) : (
                <RepairRequestsTable
                  items={visibleRepairRequests}
                  isAdmin={isAdmin}
                  isTechnician={isTechnician}
                  technicians={technicians}
                  onStatusChange={changeRepairStatus}
                  onAssign={changeRepairAssignment}
                  onWorkFinished={reportWorkFinished}
                />
              )}
            </section>
          )}

          {tab === "inspections" && (
            <section className="fx-card">
              <div className="fx-card-head">
                <div><h2>Planlı texniki baxış</h2><span className="fx-small">Bütün planlar və tamamlanma tarixçəsi</span></div>
                {isAdmin && <button className="fx-btn fx-primary" onClick={() => setInspectionFormOpen((v) => !v)}>+ Baxış planla</button>}
              </div>
              {inspectionFormOpen && isAdmin && <form onSubmit={handleCreateInspection} className="fx-request-form" style={{ padding: 15, background: "#f8fafc", borderRadius: 12, marginBottom: 16 }}>
                <div className="fx-field"><label>Avadanlıq</label><select required value={inspectionForm.asset_id} onChange={(e) => setInspectionForm({ ...inspectionForm, asset_id: e.target.value })}><option value="">Avadanlıq seçin</option>{equipment.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select></div>
                <div className="fx-field"><label>Baxış adı</label><input required value={inspectionForm.title} onChange={(e) => setInspectionForm({ ...inspectionForm, title: e.target.value })} /></div>
                <div className="fx-field"><label>Dövr</label><select value={inspectionForm.frequency} onChange={(e) => setInspectionForm({ ...inspectionForm, frequency: e.target.value })}>{["Həftəlik", "Aylıq", "Rüblük", "6 aylıq", "İllik", "Birdəfəlik"].map((x) => <option key={x}>{x}</option>)}</select></div>
                <div className="fx-field"><label>Tarix</label><input type="date" required value={inspectionForm.inspection_date} onChange={(e) => setInspectionForm({ ...inspectionForm, inspection_date: e.target.value })} /></div>
                <div className="fx-field"><label>Məsul texnik</label><select value={inspectionForm.technician_id} onChange={(e) => setInspectionForm({ ...inspectionForm, technician_id: e.target.value })}><option value="">Təyin edilməyib</option>{technicians.map((x) => <option key={x.user_id} value={x.user_id}>{x.full_name}</option>)}</select></div>
                <div className="fx-field"><label>Qeyd</label><input value={inspectionForm.notes} onChange={(e) => setInspectionForm({ ...inspectionForm, notes: e.target.value })} /></div>
                <div className="fx-modal-foot" style={{ gridColumn: "1/-1" }}><button type="button" className="fx-btn fx-light" onClick={() => setInspectionFormOpen(false)}>Ləğv et</button><button type="submit" className="fx-btn fx-primary">Yadda saxla</button></div>
              </form>}
              <div className="fx-table-wrap"><table className="fx-table"><thead><tr><th>Avadanlıq</th><th>Baxış</th><th>Dövr</th><th>Tarix</th><th>Texnik</th><th>Status</th><th>Əməliyyat</th></tr></thead><tbody>
                {inspections.filter((item, i, all) => { const done = (x) => ["Tamamlandı", "Ləğv edildi"].includes(x.status); return done(item) || all.findIndex((x) => !done(x) && x.asset_id === item.asset_id && x.title === item.title && x.frequency === item.frequency && x.technician_id === item.technician_id) === i; }).map((item) => <tr key={item.inspection_id}><td><strong>{item.equipment_name}</strong></td><td>{item.title}</td><td>{item.frequency}</td><td>{String(item.inspection_date).slice(0, 10)}</td><td>{item.technician_name || "Təyin edilməyib"}</td><td><Pill status={item.status} /></td><td>{isAdmin ? <div className="fx-actions"><select className="fx-status-select" value={item.status} onChange={async (e) => { const status = e.target.value; setInspections((old) => old.map((x) => x.inspection_id === item.inspection_id ? { ...x, status } : x)); try { await updateInspection(item.inspection_id, { status }, token); await reloadPlanning(); } catch (error) { window.alert(error.message || "Status dəyişdirilmədi"); await reloadPlanning(); } }}><option>Gözləyir</option><option>İcradadır</option><option>Tamamlandı</option><option>Ləğv edildi</option></select><button className="fx-btn fx-danger" onClick={() => removeInspection(item)}>Sil</button></div> : item.status !== "Tamamlandı" ? <button className="fx-btn fx-primary" onClick={() => finishInspection(item)}>Baxışı tamamla</button> : "—"}</td></tr>)}
                {!inspections.length && <tr><td colSpan="7" className="fx-empty">Hələ planlı baxış yoxdur.</td></tr>}
              </tbody></table></div>
            </section>
          )}

          {isAdmin && tab === "staff" && (
            <section className="fx-main" style={{ gap: 18 }}>
              <section className="fx-card">
                <div className="fx-card-head"><div><h2>Texniki komanda</h2><span className="fx-small">Real istifadəçi hesabları</span></div><button className="fx-btn fx-primary" onClick={() => setStaffFormOpen((v) => !v)}>+ Yeni texnik</button></div>
                {staffFormOpen && <form onSubmit={handleCreateStaff} className="fx-request-form" style={{ padding: 15, background: "#f8fafc", borderRadius: 12, marginBottom: 16 }}>
                  <div className="fx-field"><label>Ad və soyad</label><input required value={staffForm.full_name} onChange={(e) => setStaffForm({ ...staffForm, full_name: e.target.value })} /></div>
                  <div className="fx-field"><label>Email</label><input type="email" required value={staffForm.email} onChange={(e) => setStaffForm({ ...staffForm, email: e.target.value })} /></div>
                  <div className="fx-field"><label>İlkin şifrə (ən azı 8 simvol)</label><input type="password" minLength="8" required value={staffForm.password} onChange={(e) => setStaffForm({ ...staffForm, password: e.target.value })} /></div>
                  <div className="fx-modal-foot" style={{ gridColumn: "1/-1" }}><button type="button" className="fx-btn fx-light" onClick={() => setStaffFormOpen(false)}>Ləğv et</button><button type="submit" className="fx-btn fx-primary">Hesab yarat</button></div>
                </form>}
                {staffMembers.map((person) => <button type="button" className="fx-person" key={person.user_id} onClick={() => setSelectedProfile(person)} style={{ width: "100%", textAlign: "left", border: 0, background: "white", cursor: "pointer" }}><div><strong>{person.full_name}</strong><div className="fx-small">Texnik</div><div className="fx-small">{person.email}</div></div><span className="fx-small">Profilə bax →</span></button>)}
                {!staffMembers.length && <p className="fx-empty">Hələ texnik hesabı yoxdur.</p>}
              </section>
              <section className="fx-card">
                <div className="fx-card-head"><div><h2>Komandalar</h2><span className="fx-small">Texnikləri iş qruplarına bölün</span></div></div>
                <form onSubmit={handleCreateTeam} style={{ display: "grid", gridTemplateColumns: "1fr 1fr auto", gap: 8, marginBottom: 16 }}><input className="fx-search" placeholder="Komanda adı" required value={teamForm.team_name} onChange={(e) => setTeamForm({ ...teamForm, team_name: e.target.value })} /><input className="fx-search" placeholder="Təsvir" value={teamForm.description} onChange={(e) => setTeamForm({ ...teamForm, description: e.target.value })} /><button className="fx-btn fx-primary" type="submit">Komanda yarat</button></form>
                {teams.map((team) => <div key={team.team_id} style={{ padding: 14, border: "1px solid #edf1f3", borderRadius: 10, marginBottom: 10 }}><strong>{team.team_name}</strong><p className="fx-small">{team.description || "Təsvir yoxdur"}</p><div className="fx-small">Üzvlər: {team.members?.map((x) => x.full_name).join(", ") || "Hələ üzv yoxdur"}</div><div style={{ display: "flex", gap: 8, marginTop: 10 }}><select className="fx-search" value={teamMemberChoice[team.team_id] || ""} onChange={(e) => setTeamMemberChoice((old) => ({ ...old, [team.team_id]: e.target.value }))}><option value="">Texnik seçin</option>{staffMembers.filter((p) => !team.members?.some((m) => m.user_id === p.user_id)).map((p) => <option key={p.user_id} value={p.user_id}>{p.full_name}</option>)}</select><button type="button" className="fx-btn fx-light" onClick={() => handleAddTeamMember(team.team_id)}>Üzv əlavə et</button></div></div>)}
                {!teams.length && <p className="fx-empty">Hələ komanda yaradılmayıb.</p>}
              </section>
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
              <h2>Bildirişlər</h2>
              <div className="fx-actions"><span className="fx-small">{notifications.filter((x) => !x.is_read).length} oxunmamış</span><button className="fx-btn fx-light" onClick={async () => setNotifications(await getNotifications(token))}>Yenilə</button></div>
            </div>
            {notifications.slice(0, 6).map((item) => (
              <button type="button" key={item.notification_id} onClick={() => readNotification(item)} style={{ display: "block", width: "100%", textAlign: "left", border: 0, borderRadius: 9, padding: 11, marginBottom: 8, background: item.is_read ? "#f8fafc" : "#eff6ff", cursor: "pointer" }}>
                <strong style={{ fontSize: 12 }}>{item.title}</strong>
                <div className="fx-small" style={{ marginTop: 4 }}>{item.message}</div>
                <div className="fx-small" style={{ marginTop: 4 }}>{item.created_at ? new Date(item.created_at).toLocaleString("az-AZ") : ""} · {item.is_read ? "Oxunub" : "Oxunmayıb — kliklə oxu"}</div>
              </button>
            ))}
            {!notifications.length && <p className="fx-small">Yeni bildiriş yoxdur.</p>}
          </section>

          <section className="fx-card">
            <div className="fx-card-head"><h2>Planlama xəbərdarlıqları</h2></div>
            {overdueInspections.length > 0 && <div className="fx-notice" style={{ marginBottom: 10 }}>Gecikmiş baxış: {overdueInspections.length}</div>}
            {upcomingInspections.map((item) => <div className="fx-person" key={item.inspection_id}><div><strong>{item.equipment_name}</strong><div className="fx-small">{item.title}</div></div><span className="fx-small">{String(item.inspection_date).slice(0, 10)}</span></div>)}
            {!upcomingInspections.length && !overdueInspections.length && <p className="fx-small">Yaxınlaşan və ya gecikmiş baxış yoxdur.</p>}
          </section>

          <section className="fx-card">
            <div className="fx-card-head">
              <h2>Növbədəki komanda</h2>
            </div>

            {staffMembers.slice(0, 5).map((person) => (
              <button type="button" className="fx-person" key={person.user_id} onClick={() => setSelectedProfile(person)} style={{ width: "100%", textAlign: "left", border: 0, background: "white", cursor: "pointer" }}>
                <div><strong>{person.full_name}</strong><div className="fx-small">Texnik</div></div>
                <span className="fx-small">Profil →</span>
              </button>
            ))}
            {!staffMembers.length && <p className="fx-small">Komanda məlumatı yoxdur.</p>}
          </section>
        </aside>
      </div>

      {modal && isAdmin && (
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
                <label>Şəkil URL-i (istəyə bağlı)</label>
                <input type="url" value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} placeholder="https://..." />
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

      {requestModal && isAdmin && (
        <div
          className="fx-backdrop"
          onClick={() => !requestSaving && setRequestModal(false)}
        >
          <div className="fx-modal" onClick={(e) => e.stopPropagation()}>
            <h2>Yeni təmir müraciəti</h2>

            <p className="fx-muted">
              Müraciət backend-ə göndəriləcək və məlumat bazasında saxlanılacaq.
            </p>

            {requestError && <div className="fx-error">{requestError}</div>}

            <form onSubmit={saveRepairRequest}>
              <div className="fx-field">
                <label>Avadanlıq</label>
                <select
                  required
                  value={requestForm.assetId}
                  onChange={(e) =>
                    setRequestForm({
                      ...requestForm,
                      assetId: e.target.value,
                    })
                  }
                >
                  <option value="">Avadanlıq seçin</option>

                  {equipment.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name} — ID: {item.id}
                    </option>
                  ))}
                </select>
              </div>

              <div className="fx-field">
                <label>Prioritet</label>
                <select
                  value={requestForm.priority}
                  onChange={(e) =>
                    setRequestForm({
                      ...requestForm,
                      priority: e.target.value,
                    })
                  }
                >
                  <option>Aşağı</option>
                  <option>Orta</option>
                  <option>Yüksək</option>
                  <option>Kritik</option>
                </select>
              </div>

              <div className="fx-field">
                <label>Təyin olunan texnik</label>
                <select
                  value={requestForm.assignedTo}
                  onChange={(e) =>
                    setRequestForm({
                      ...requestForm,
                      assignedTo: e.target.value,
                    })
                  }
                >
                  <option value="">Hələ təyin edilməyib</option>

                  {technicians.map((person) => (
                    <option key={person.user_id} value={person.user_id}>
                      {person.full_name || person.email || `Texnik #${person.user_id}`}
                    </option>
                  ))}
                </select>
              </div>

              <div className="fx-field">
                <label>Nasazlığın təsviri</label>
                <textarea
                  required
                  rows="4"
                  value={requestForm.description}
                  onChange={(e) =>
                    setRequestForm({
                      ...requestForm,
                      description: e.target.value,
                    })
                  }
                  placeholder="Nasazlığı qısa təsvir edin..."
                  style={{
                    width: "100%",
                    border: "1px solid #d5dee3",
                    borderRadius: 9,
                    padding: 12,
                    resize: "vertical",
                  }}
                />
              </div>

              <div className="fx-modal-foot">
                <button
                  type="button"
                  className="fx-btn fx-light"
                  onClick={() => setRequestModal(false)}
                  disabled={requestSaving}
                >
                  Ləğv et
                </button>

                <button
                  type="submit"
                  className="fx-btn fx-primary"
                  disabled={requestSaving}
                >
                  {requestSaving ? "Göndərilir..." : "Müraciət yarat"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {selectedProfile && (
        <div className="fx-profile-overlay" onClick={() => setSelectedProfile(null)}>
          <div className="fx-profile-drawer" onClick={(e) => e.stopPropagation()}>
            <h2>Texnik profili</h2>
            <div className="fx-avatar" style={{ width: 58, height: 58, fontSize: 22, margin: "12px 0" }}>{(selectedProfile.full_name || "T").slice(0, 1).toUpperCase()}</div>
            <p><strong>{selectedProfile.full_name}</strong></p>
            <p className="fx-muted">{selectedProfile.email}</p>
            <p><Pill status="Aktiv" /> <span className="fx-small">Texnik</span></p>
            <div className="fx-modal-foot"><button className="fx-btn fx-primary" onClick={() => setSelectedProfile(null)}>Bağla</button></div>
          </div>
        </div>
      )}

      {qrItem && (
        <div className="fx-backdrop" onClick={() => setQrItem(null)}>
          <div className="fx-modal" onClick={(e) => e.stopPropagation()}>
            <h2 className="fx-card-title">{qrItem.name}</h2>
            <p className="fx-card-sub">{qrItem.location}</p>

            <div className="fx-qr-box" style={{ display: "grid", justifyItems: "center", gap: 8 }}>
              <QrMatrix equipment={qrItem} />
              <span className="fx-code">{qrItem.code}</span>
            </div>

            <div className="fx-modal-foot">
              <button
                type="button"
                className="fx-btn fx-light"
                onClick={() => copyCode(qrItem.code)}
              >
                {copiedCode === qrItem.code ? "Kopyalandı" : "Kodu kopyala"}
              </button>

              <button type="button" className="fx-btn fx-light" onClick={() => printQr(qrItem)}>
                Çap et
              </button>

              <button
                type="button"
                className="fx-btn fx-primary"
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

function EquipmentTable({
  items,
  isAdmin,
  onEdit,
  onDelete,
  onImage,
  onQr,
}) {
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
            <th>Növbəti baxış</th>
            <th>QR</th>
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
              <td>{item.nextMaintenance}</td>

              <td>
                <button
                  className="fx-btn fx-light"
                  onClick={() => onQr(item)}
                >
                  QR kod
                </button>
              </td>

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
                colSpan={isAdmin ? 9 : 8}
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

function RepairRequestsTable({
  items,
  isAdmin,
  isTechnician,
  technicians,
  onStatusChange,
  onAssign,
  onWorkFinished,
}) {
  return (
    <div className="fx-table-wrap">
      <table className="fx-table" style={{ minWidth: 900 }}>
        <thead>
          <tr>
            <th>ID</th>
            <th>Avadanlıq</th>
            <th>Təsvir</th>
            <th>Prioritet</th>
            <th>Texnik</th>
            <th>Status</th>
            <th>Tarix</th>
            {isTechnician && <th>Əməliyyat</th>}
          </tr>
        </thead>

        <tbody>
          {items.map((item) => (
            <tr key={item.request_id}>
              <td>
                <span className="fx-code">#{item.request_id}</span>
              </td>

              <td>
                <strong>
                  {item.equipment_name || `Avadanlıq #${item.asset_id}`}
                </strong>
              </td>

              <td>
                <div className="fx-request-description">
                  {item.description}
                </div>
              </td>

              <td>{item.priority}</td>

              <td>
                {isAdmin ? (
                  <select
                    className="fx-status-select"
                    value={item.assigned_to ?? ""}
                    onChange={(e) => onAssign(item, e.target.value)}
                  >
                    <option value="">Təyin edilməyib</option>

                    {technicians.map((person) => (
                      <option key={person.user_id} value={person.user_id}>
                        {person.full_name || person.email || `Texnik #${person.user_id}`}
                      </option>
                    ))}
                  </select>
                ) : (
                  item.assigned_to_name || "Sizə təyin edilib"
                )}
              </td>

              <td>
                {isAdmin ? (
                  <select
                    className="fx-status-select"
                    value={item.status}
                    onChange={(e) => onStatusChange(item, e.target.value)}
                  >
                    <option value="Gözləyir">Gözləyir</option>
                    <option value="Təmirdə">Təmirdə</option>
                    <option value="Yoxlama gözləyir">Yoxlama gözləyir</option>
                    <option value="Tamamlandı">Tamamlandı</option>
                  </select>
                ) : (
                  <Pill status={item.status} />
                )}
              </td>

              <td>
                {item.created_at
                  ? new Date(item.created_at).toLocaleDateString("az-AZ")
                  : "—"}
              </td>

              {isTechnician && (
                <td>
                  {item.status === "Təmirdə" ? (
                    <button
                      type="button"
                      className="fx-btn fx-primary"
                      onClick={() => onWorkFinished(item)}
                    >
                      İşi bitirdim
                    </button>
                  ) : item.status === "Yoxlama gözləyir" ? (
                    <span className="fx-small">
                      Admin təsdiqi gözlənilir
                    </span>
                  ) : (
                    <span className="fx-small">Əməliyyat yoxdur</span>
                  )}
                </td>
              )}
            </tr>
          ))}

          {!items.length && (
            <tr>
              <td className="fx-empty" colSpan={isTechnician ? 8 : 7}>
                {isAdmin
                  ? "Hələ təmir müraciəti yoxdur."
                  : "Sizə təyin edilmiş təmir müraciəti yoxdur."}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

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
