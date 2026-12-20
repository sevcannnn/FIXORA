import { useEffect, useMemo, useRef, useState } from "react";
import QRCode from "qrcode";

const API_BASE =
  (typeof import.meta !== "undefined" &&
    import.meta.env &&
    import.meta.env.VITE_API_URL) ||
  "";

const FALLBACK_EQUIPMENT = [
  {
    id: 1,
    companyId: 1,
    name: "HVAC Kompressor #04",
    model: "Carrier 30XA",
    serialNumber: "SN-HVAC-04",
    code: "QR-HVAC-04",
    location: "Otel · 3-cü mərtəbə",
    status: "Aktiv",
    lastMaintenance: "2026-11-18",
  },
  {
    id: 2,
    companyId: 1,
    name: "CNC Freze Dəzgahı",
    model: "Haas VF-2",
    serialNumber: "SN-CNC-02",
    code: "QR-CNC-02",
    location: "Zavod · Sex B",
    status: "Təmirdə",
    lastMaintenance: "2026-12-09",
  },
  {
    id: 3,
    companyId: 1,
    name: "MRT Soyutma Bloku",
    model: "Siemens Chiller",
    serialNumber: "SN-MED-11",
    code: "QR-MED-11",
    location: "Klinika · Radiologiya",
    status: "Aktiv",
    lastMaintenance: "2026-12-01",
  },
  {
    id: 4,
    companyId: 1,
    name: "Sənaye Generatoru 250kVA",
    model: "Cummins C250D5",
    serialNumber: "SN-GEN-01",
    code: "QR-GEN-01",
    location: "Əsas Blok · Zirzəmi",
    status: "Nasaz",
    lastMaintenance: "2026-10-27",
  },
];

function statusFromApi(status) {
  const s = String(status || "").toLowerCase();
  if (s === "active" || s === "aktiv") return "Aktiv";
  if (s === "repair" || s === "maintenance" || s === "təmirdə") return "Təmirdə";
  if (s === "faulty" || s === "broken" || s === "nasaz") return "Nasaz";
  return "Aktiv";
}

function statusToApi(status) {
  if (status === "Təmirdə") return "maintenance";
  if (status === "Nasaz") return "broken";
  return "active";
}

function mapEquipmentFromApi(row) {
  const qrText = row.qr_code ? String(row.qr_code) : `EQ-${row.asset_id}`;
  return {
    id: row.asset_id,
    companyId: row.company_id,
    name: row.asset_name,
    model: row.model || "",
    serialNumber: row.serial_number,
    code: qrText,
    location: row.location,
    status: statusFromApi(row.status),
    lastMaintenance: row.created_at
      ? String(row.created_at).slice(0, 10)
      : row.purchase_date || new Date().toISOString().slice(0, 10),
  };
}

async function fetchEquipmentList() {
  if (!API_BASE) throw new Error("API disabled");
  const res = await fetch(`${API_BASE}/equipment/`);
  if (!res.ok) throw new Error(`GET /equipment failed: ${res.status}`);
  const data = await res.json();
  return Array.isArray(data) ? data.map(mapEquipmentFromApi) : [];
}

async function createEquipmentApi(payload) {
  if (!API_BASE) throw new Error("API disabled");
  const body = {
    company_id: Number(payload.companyId) || 1,
    asset_name: payload.name.trim(),
    model: payload.model?.trim() || null,
    serial_number:
      payload.serialNumber?.trim() || payload.code.trim().toUpperCase(),
    location: payload.location.trim() || "Əsas bina",
    status: statusToApi(payload.status),
    category_id: null,
  };

  const res = await fetch(`${API_BASE}/equipment/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`POST /equipment failed: ${res.status}`);
  const created = await res.json();
  return mapEquipmentFromApi(created);
}

async function updateEquipmentApi(id, payload) {
  if (!API_BASE) throw new Error("API disabled");
  const body = {
    company_id: Number(payload.companyId) || 1,
    asset_name: payload.name.trim(),
    serial_number: payload.serialNumber?.trim() || null,
    location: payload.location.trim() || "Əsas bina",
    status: statusToApi(payload.status),
  };

  const res = await fetch(`${API_BASE}/equipment/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`PUT /equipment/${id} failed: ${res.status}`);
  const updated = await res.json();
  return mapEquipmentFromApi(updated);
}

async function deleteEquipmentApi(id) {
  if (!API_BASE) throw new Error("API disabled");
  const res = await fetch(`${API_BASE}/equipment/${id}`, {
    method: "DELETE",
  });
  if (!res.ok) throw new Error(`DELETE /equipment/${id} failed: ${res.status}`);
}

const STYLES = `
  .fx2-app {
    min-height: 100vh;
    width: 100%;
    background: #f4f7f8;
    color: #0f172a;
    font-family: "Inter", "Segoe UI", system-ui, -apple-system, sans-serif;
    font-variant-numeric: tabular-nums;
  }

  .fx2-nav-wrap {
    position: sticky;
    top: 0;
    z-index: 30;
    background: rgba(255, 255, 255, 0.94);
    backdrop-filter: blur(10px);
    border-bottom: 1px solid #dbe4e8;
  }

  .fx2-topbar {
    max-width: 1480px;
    margin: 0 auto;
    min-height: 64px;
    padding: 8px 24px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 14px;
    flex-wrap: wrap;
  }

  .fx2-brand {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .fx2-logo-svg {
    flex-shrink: 0;
    display: block;
  }

  .fx2-brand-name {
    font-size: 15px;
    font-weight: 800;
    letter-spacing: 0.06em;
    color: #0f172a;
  }

  .fx2-tabs {
    display: flex;
    align-items: center;
    gap: 4px;
    background: #eef3f5;
    padding: 4px;
    border-radius: 10px;
    border: 1px solid #dce5e9;
    flex-wrap: wrap;
  }

  .fx2-tab {
    padding: 6px 12px;
    border-radius: 7px;
    border: none;
    background: transparent;
    color: #475569;
    font-size: 12.5px;
    font-weight: 500;
    cursor: pointer;
    white-space: nowrap;
    transition: all 0.15s ease;
  }

  .fx2-tab:hover {
    color: #0f172a;
  }

  .fx2-tab.active {
    background: #ffffff;
    color: #0f766e;
    font-weight: 600;
    box-shadow: 0 1px 2px rgba(15, 23, 42, 0.06);
  }

  .fx2-top-right {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .fx2-search {
    width: 190px;
    height: 36px;
    padding: 0 12px;
    border-radius: 8px;
    border: 1px solid #cbd5e1;
    background: #f8fafc;
    font-size: 13px;
    color: #0f172a;
    outline: none;
  }

  .fx2-search:focus {
    border-color: #0f766e;
    background: #ffffff;
  }

  .fx2-btn {
    height: 36px;
    padding: 0 15px;
    border-radius: 8px;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
    border: 1px solid transparent;
    white-space: nowrap;
  }

  .fx2-btn-primary {
    background: #0f766e;
    color: #ffffff;
  }

  .fx2-btn-primary:hover {
    background: #115e59;
  }

  .fx2-btn-ghost {
    background: #ffffff;
    border-color: #cbd5e1;
    color: #334155;
  }

  .fx2-btn-sm {
    height: 28px;
    padding: 0 9px;
    border-radius: 6px;
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
    border: 1px solid #cbd5e1;
    background: #ffffff;
    color: #0f172a;
  }

  .fx2-btn-sm:hover {
    background: #f8fafc;
  }

  .fx2-btn-del {
    height: 28px;
    padding: 0 10px;
    border-radius: 6px;
    background: #fff1f2;
    border: 1px solid #fecdd3;
    color: #be123c;
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
  }

  .fx2-row-actions {
    display: flex;
    align-items: center;
    gap: 6px;
    flex-wrap: wrap;
  }

  .fx2-filters {
    display: flex;
    align-items: center;
    gap: 6px;
    flex-wrap: wrap;
    margin-bottom: 14px;
  }

  .fx2-filter-btn {
    padding: 5px 11px;
    border-radius: 999px;
    border: 1px solid #cbd5e1;
    background: #ffffff;
    color: #475569;
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
  }

  .fx2-filter-btn.active {
    background: #0f766e;
    border-color: #0f766e;
    color: #ffffff;
  }

  .fx2-container {
    max-width: 1480px;
    margin: 0 auto;
    padding: 26px 28px 48px;
    display: grid;
    grid-template-columns: 1fr 330px;
    gap: 24px;
    align-items: start;
  }

  .fx2-main {
    display: flex;
    flex-direction: column;
    gap: 20px;
    min-width: 0;
  }

  .fx2-hero {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 16px;
    padding-bottom: 6px;
  }

  .fx2-hero h1 {
    margin: 0;
    font-size: 26px;
    font-weight: 800;
    letter-spacing: -0.03em;
    color: #0f172a;
  }

  .fx2-hero p {
    margin: 4px 0 0;
    font-size: 13.5px;
    color: #64748b;
  }

  .fx2-chip {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    padding: 6px 12px;
    border-radius: 999px;
    background: #f0fdfa;
    border: 1px solid #99f6e4;
    color: #0f766e;
    font-size: 12px;
    font-weight: 600;
    white-space: nowrap;
  }

  .fx2-chip-dot {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: #0d9488;
  }

  .fx2-card {
    background: #ffffff;
    border: 1px solid #dbe4e8;
    border-radius: 14px;
    padding: 20px;
    box-shadow: 0 1px 2px rgba(15, 23, 42, 0.03);
  }

  .fx2-card-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 16px;
    gap: 10px;
  }

  .fx2-card-title {
    margin: 0;
    font-size: 15px;
    font-weight: 700;
    color: #0f172a;
  }

  .fx2-card-sub {
    font-size: 12px;
    color: #64748b;
  }

  .fx2-bento {
    display: grid;
    grid-template-columns: 1.35fr 1fr 1fr;
    gap: 16px;
  }

  .fx2-kpi-dark {
    background: linear-gradient(145deg, #0f766e 0%, #0369a1 100%);
    color: #ffffff;
    border-color: #0f766e;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }

  .fx2-kpi-label {
    font-size: 12px;
    font-weight: 600;
    color: #64748b;
    text-transform: uppercase;
    letter-spacing: 0.05em;
  }

  .fx2-kpi-dark .fx2-kpi-label {
    color: #ccfbf1;
  }

  .fx2-kpi-num {
    font-size: 34px;
    font-weight: 800;
    letter-spacing: -0.03em;
    margin-top: 10px;
  }

  .fx2-kpi-foot {
    margin-top: 10px;
    font-size: 12.5px;
    color: #64748b;
  }

  .fx2-kpi-dark .fx2-kpi-foot {
    color: #e0f2fe;
  }

  .fx2-bars {
    display: grid;
    grid-template-columns: repeat(7, 1fr);
    gap: 12px;
    height: 165px;
    align-items: end;
    padding-top: 12px;
  }

  .fx2-bar-col {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: flex-end;
    height: 100%;
    gap: 8px;
  }

  .fx2-bar-val {
    font-size: 11px;
    font-weight: 600;
    color: #64748b;
  }

  .fx2-bar-track {
    width: 100%;
    max-width: 34px;
    background: #e2ecee;
    border-radius: 6px;
    display: flex;
    align-items: flex-end;
    overflow: hidden;
  }

  .fx2-bar-fill {
    width: 100%;
    background: #0284c7;
    border-radius: 6px;
    transition: height 0.2s;
  }

  .fx2-bar-fill.peak {
    background: #0f766e;
  }

  .fx2-bar-day {
    font-size: 12px;
    font-weight: 600;
    color: #475569;
  }

  .fx2-table-wrap {
    overflow-x: auto;
  }

  .fx2-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 13px;
  }

  .fx2-table th {
    text-align: left;
    padding: 10px 12px;
    font-size: 11px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: #64748b;
    border-bottom: 1px solid #dbe4e8;
  }

  .fx2-table td {
    padding: 13px 12px;
    border-bottom: 1px solid #f1f5f9;
    color: #1e293b;
  }

  .fx2-table tbody tr:last-child td {
    border-bottom: none;
  }

  .fx2-table tbody tr:hover {
    background: #f8fafc;
  }

  .fx2-code {
    font-family: ui-monospace, Consolas, monospace;
    font-size: 12px;
    background: #f0f9ff;
    border: 1px solid #bae6fd;
    padding: 3px 7px;
    border-radius: 6px;
    color: #0369a1;
    max-width: 165px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    display: inline-block;
  }

  .fx2-code-btn {
    cursor: pointer;
  }

  .fx2-pill {
    display: inline-flex;
    align-items: center;
    padding: 3px 9px;
    border-radius: 999px;
    font-size: 11.5px;
    font-weight: 600;
  }

  .pill-ok { background: #ecfdf5; color: #047857; }
  .pill-warn { background: #fffbeb; color: #b45309; }
  .pill-bad { background: #fff1f2; color: #be123c; }

  .fx2-rail {
    display: flex;
    flex-direction: column;
    gap: 18px;
    position: sticky;
    top: 96px;
  }

  .fx2-feed {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .fx2-feed li {
    padding: 11px 12px;
    border-radius: 10px;
    background: #f8fafc;
    border: 1px solid #e2e8f0;
    font-size: 12.5px;
    line-height: 1.45;
  }

  .fx2-feed-time {
    display: block;
    margin-top: 4px;
    font-size: 11px;
    color: #64748b;
  }

  .fx2-staff-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 10px 0;
    border-bottom: 1px solid #f1f5f9;
    font-size: 13px;
  }

  .fx2-staff-row:last-child {
    border-bottom: none;
    padding-bottom: 0;
  }

  .fx2-avatar {
    width: 30px;
    height: 30px;
    border-radius: 8px;
    background: #e6f4f1;
    color: #0f766e;
    font-size: 11.5px;
    font-weight: 700;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .fx2-staff-info {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .fx2-backdrop {
    position: fixed;
    inset: 0;
    background: rgba(15, 23, 42, 0.45);
    backdrop-filter: blur(2px);
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 16px;
    z-index: 100;
  }

  .fx2-modal {
    width: 100%;
    max-width: 450px;
    background: #ffffff;
    border-radius: 14px;
    padding: 22px;
    box-shadow: 0 24px 50px rgba(15, 23, 42, 0.2);
    border: 1px solid #dbe4e8;
  }

  .fx2-field {
    display: flex;
    flex-direction: column;
    gap: 5px;
    margin-top: 11px;
  }

  .fx2-field label {
    font-size: 12px;
    font-weight: 600;
    color: #334155;
  }

  .fx2-field input,
  .fx2-field select {
    height: 38px;
    padding: 0 12px;
    border-radius: 8px;
    border: 1px solid #cbd5e1;
    font-size: 13.5px;
  }

  .fx2-modal-foot {
    display: flex;
    justify-content: flex-end;
    gap: 8px;
    margin-top: 18px;
  }

  .fx2-qr-box {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 10px;
    padding: 18px;
    margin-top: 14px;
    border-radius: 12px;
    background: #f8fafc;
    border: 1px solid #dbe4e8;
  }

  @media (max-width: 1120px) {
    .fx2-container {
      grid-template-columns: 1fr;
    }
    .fx2-rail {
      position: static;
    }
  }

  @media (max-width: 820px) {
    .fx2-bento {
      grid-template-columns: 1fr;
    }
    .fx2-container {
      padding: 18px 16px 40px;
    }
  }
`;

const TABS = [
  { id: "dashboard", label: "Ümumi baxış" },
  { id: "equipment", label: "Avadanlıqlar" },
  { id: "requests", label: "Sorğular" },
  { id: "repairs", label: "Təmir" },
  { id: "inspections", label: "Planlı baxış" },
  { id: "staff", label: "Komanda" },
];

const STATUS_FILTERS = ["Hamısı", "Aktiv", "Təmirdə", "Nasaz"];

const INITIAL_REQUESTS = [
  { id: "REQ-104", equipment: "CNC Freze Dəzgahı", reporter: "QR Skan · Sex B", priority: "Yüksək", status: "Təmirdə", date: "2026-12-19" },
  { id: "REQ-105", equipment: "Sənaye Generatoru 250kVA", reporter: "Növbətçi mühəndis", priority: "Kritik", status: "Gözləyir", date: "2026-12-20" },
  { id: "REQ-106", equipment: "HVAC Kompressor #04", reporter: "QR Skan · 3-cü mərtəbə", priority: "Orta", status: "Tamamlandı", date: "2026-12-15" },
];

const WEEKLY = [
  { day: "B.e", count: 4 },
  { day: "Ç.a", count: 7 },
  { day: "Ç", count: 5 },
  { day: "C.a", count: 9 },
  { day: "C", count: 6 },
  { day: "Ş", count: 3 },
  { day: "B", count: 2 },
];

const INITIAL_LOGS = [
  { id: 1, text: "QR-CNC-02 üçün yeni təmir sorğusu qəbul edildi.", time: "15 dəq əvvəl" },
  { id: 2, text: "HVAC Kompressor #04 üzrə planlı baxış qeydə alındı.", time: "2 saat əvvəl" },
  { id: 3, text: "MRT Soyutma Bloku statusu 'Aktiv' olaraq yeniləndi.", time: "Dünən" },
];

const INSPECTIONS = [
  { id: 1, equipment: "MRT Soyutma Bloku", date: "2026-12-28", assignee: "Rəşad Əliyev", cycle: "Aylıq" },
  { id: 2, equipment: "HVAC Kompressor #04", date: "2026-01-12", assignee: "Leyla Məmmədova", cycle: "Rüblük" },
];

const STAFF = [
  { id: 1, name: "Rəşad Əliyev", initials: "RƏ", role: "Baş texnik", shift: "Gündüz", tasks: 2 },
  { id: 2, name: "Leyla Məmmədova", initials: "LM", role: "HVAC mühəndisi", shift: "Növbəli", tasks: 1 },
  { id: 3, name: "Tural Hüseynov", initials: "TH", role: "Elektrik ustası", shift: "Gecə", tasks: 3 },
];

function FixoraLogo() {
  return (
    <div className="fx2-brand">
      <svg
        className="fx2-logo-svg"
        viewBox="0 0 36 36"
        width="32"
        height="32"
        fill="none"
        aria-label="Fixora loqosu"
      >
        <rect x="2" y="2" width="32" height="32" rx="9" fill="#0f766e" />
        <path
          d="M10 10H16M10 10V16M26 10H20M26 10V16M10 26H16M10 26V20M26 26H20M26 26V20"
          stroke="#f0fdfa"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <circle cx="18" cy="18" r="3.4" fill="#99f6e4" />
        <path
          d="M18 11.5V13.8M18 22.2V24.5M11.5 18H13.8M22.2 18H24.5"
          stroke="#f0fdfa"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
      <span className="fx2-brand-name">FIXORA</span>
    </div>
  );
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

function RequestTable({ items }) {
  return (
    <div className="fx2-table-wrap">
      <table className="fx2-table">
        <thead>
          <tr>
            <th>Sorğu</th>
            <th>Avadanlıq</th>
            <th>Mənbə</th>
            <th>Prioritet</th>
            <th>Status</th>
            <th>Tarix</th>
          </tr>
        </thead>
        <tbody>
          {items.map((r) => (
            <tr key={r.id}>
              <td><span className="fx2-code">{r.id}</span></td>
              <td><strong>{r.equipment}</strong></td>
              <td>{r.reporter}</td>
              <td>{r.priority}</td>
              <td><StatusPill status={r.status} /></td>
              <td>{r.date}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function App() {
  const [tab, setTab] = useState("dashboard");
  const [equipment, setEquipment] = useState(FALLBACK_EQUIPMENT);
  const [apiConnected, setApiConnected] = useState(false);
  const [qrPage, setQrPage] = useState({
    loading: false,
    error: "",
    item: null,
  });
  const [requests] = useState(INITIAL_REQUESTS);
  const [logs, setLogs] = useState(INITIAL_LOGS);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("Hamısı");

  const [modalMode, setModalMode] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [qrItem, setQrItem] = useState(null);
  const [copiedCode, setCopiedCode] = useState("");
  const [saving, setSaving] = useState(false);
  const searchRef = useRef(null);

  const [form, setForm] = useState({
    companyId: "1",
    name: "",
    serialNumber: "",
    code: "",
    location: "",
    status: "Aktiv",
  });

  useEffect(() => {
    let active = true;
    fetchEquipmentList()
      .then((list) => {
        if (!active) return;
        setEquipment(list);
        setApiConnected(true);
      })
      .catch(() => {
        if (!active) return;
        setApiConnected(false);
      });
    return () => {
      active = false;
    };
  }, []);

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

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") {
        setModalMode(null);
        setQrItem(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const filteredEquipment = useMemo(() => {
    const q = search.trim().toLowerCase();
    return equipment.filter((item) => {
      const matchesStatus = statusFilter === "Hamısı" || item.status === statusFilter;
      if (!matchesStatus) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.code.toLowerCase().includes(q) ||
        item.location.toLowerCase().includes(q) ||
        (item.serialNumber || "").toLowerCase().includes(q)
      );
    });
  }, [equipment, search, statusFilter]);

  const peak = Math.max(...WEEKLY.map((d) => d.count));
  const activeReqCount = requests.filter((r) => r.status !== "Tamamlandı").length;
  const repairCount = equipment.filter((e) => e.status === "Təmirdə").length;

  function openAddModal() {
    setEditingId(null);
    setForm({
      companyId: "1",
      name: "",
      serialNumber: "",
      code: "",
      location: "",
      status: "Aktiv",
    });
    setModalMode("add");
  }

  function openEditModal(item) {
    setEditingId(item.id);
    setForm({
      companyId: String(item.companyId || 1),
      name: item.name,
      serialNumber: item.serialNumber || item.code,
      code: item.code,
      location: item.location,
      status: item.status,
    });
    setModalMode("edit");
  }

  async function handleSaveEquipment(e) {
    e.preventDefault();
    if (!form.name.trim()) return;
    setSaving(true);

    const normalizedCode = (form.serialNumber || form.code || `EQ-${Date.now()}`)
      .trim()
      .toUpperCase();

    if (modalMode === "edit" && editingId !== null) {
      const payload = {
        companyId: Number(form.companyId) || 1,
        name: form.name.trim(),
        serialNumber: form.serialNumber.trim() || normalizedCode,
        code: form.code.trim() || normalizedCode,
        location: form.location.trim() || "Əsas bina",
        status: form.status,
      };

      try {
        const updated = await updateEquipmentApi(editingId, payload);
        setEquipment((prev) =>
          prev.map((row) => (row.id === editingId ? updated : row))
        );
        setApiConnected(true);
        setLogs((prev) => [
          { id: Date.now(), text: `${updated.name} bazada yeniləndi.`, time: "İndicə" },
          ...prev,
        ]);
      } catch {
        setEquipment((prev) =>
          prev.map((row) => (row.id === editingId ? { ...row, ...payload } : row))
        );
        setLogs((prev) => [
          { id: Date.now(), text: `${payload.name} (lokal) yeniləndi.`, time: "İndicə" },
          ...prev,
        ]);
      } finally {
        setSaving(false);
        setModalMode(null);
      }
      return;
    }

    try {
      const created = await createEquipmentApi({
        companyId: form.companyId,
        name: form.name,
        serialNumber: normalizedCode,
        code: normalizedCode,
        location: form.location,
        status: form.status,
      });
      setEquipment((prev) => [created, ...prev]);
      setApiConnected(true);
      setLogs((prev) => [
        { id: Date.now(), text: `${created.name} bazaya əlavə edildi.`, time: "İndicə" },
        ...prev,
      ]);
    } catch {
      const localItem = {
        id: Date.now(),
        companyId: Number(form.companyId) || 1,
        name: form.name.trim(),
        serialNumber: normalizedCode,
        code: normalizedCode,
        location: form.location.trim() || "Əsas bina",
        status: form.status,
        lastMaintenance: new Date().toISOString().slice(0, 10),
      };
      setEquipment((prev) => [localItem, ...prev]);
      setLogs((prev) => [
        { id: Date.now(), text: `${localItem.name} (lokal) əlavə edildi.`, time: "İndicə" },
        ...prev,
      ]);
    } finally {
      setSaving(false);
      setModalMode(null);
    }
  }

  async function deleteEquipment(id) {
    const target = equipment.find((e) => e.id === id);
    try {
      await deleteEquipmentApi(id);
      setEquipment((prev) => prev.filter((e) => e.id !== id));
      setApiConnected(true);
      if (target) {
        setLogs((prev) => [
          { id: Date.now(), text: `${target.name} bazadan silindi.`, time: "İndicə" },
          ...prev,
        ]);
      }
    } catch {
      setEquipment((prev) => prev.filter((e) => e.id !== id));
      if (target) {
        setLogs((prev) => [
          { id: Date.now(), text: `${target.name} siyahıdan silindi.`, time: "İndicə" },
          ...prev,
        ]);
      }
    }
  }

  function copyCode(code) {
    navigator.clipboard?.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(""), 1600);
  }

  const currentTab = TABS.find((t) => t.id === tab);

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
    <div className="fx2-app">
      <style>{STYLES}</style>

      <div className="fx2-nav-wrap">
        <header className="fx2-topbar">
          <FixoraLogo />

          <nav className="fx2-tabs" aria-label="Əsas naviqasiya">
            {TABS.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`fx2-tab ${tab === item.id ? "active" : ""}`}
                onClick={() => setTab(item.id)}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="fx2-top-right">
            <input
              ref={searchRef}
              type="search"
              className="fx2-search"
              placeholder="Axtar (QR / ad / SN)..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <button type="button" className="fx2-btn fx2-btn-primary" onClick={openAddModal}>
              + Yeni
            </button>
          </div>
        </header>
      </div>

      <div className="fx2-container">
        <main className="fx2-main">
          <div className="fx2-hero">
            <div>
              <h1>{currentTab?.label}</h1>
              <p>Avadanlıqların izlənməsi, QR nasazlıq bildirişləri və texniki baxış mərkəzi.</p>
            </div>
            <span className="fx2-chip">
              <span className="fx2-chip-dot" />
              {apiConnected ? "FastAPI qoşulu" : "Sistem stabil · Mock rejim"}
            </span>
          </div>

          {tab === "dashboard" && (
            <>
              <section className="fx2-bento">
                <div className="fx2-card fx2-kpi-dark">
                  <div className="fx2-kpi-label">Ümumi avadanlıq fondu</div>
                  <div className="fx2-kpi-num">{equipment.length}</div>
                  <div className="fx2-kpi-foot">Aktiv QR inventar · {repairCount} təmirdə</div>
                </div>

                <div className="fx2-card">
                  <div className="fx2-kpi-label">Aktiv sorğular</div>
                  <div className="fx2-kpi-num">{activeReqCount}</div>
                  <div className="fx2-kpi-foot">İcra və gözləmə mərhələsində</div>
                </div>

                <div className="fx2-card">
                  <div className="fx2-kpi-label">Texniki heyət</div>
                  <div className="fx2-kpi-num">{STAFF.length}</div>
                  <div className="fx2-kpi-foot">Növbədə olan əməkdaşlar</div>
                </div>
              </section>

              <section className="fx2-card">
                <div className="fx2-card-head">
                  <h2 className="fx2-card-title">Həftəlik texniki icra dinamikası</h2>
                  <span className="fx2-card-sub">Bağlanan sorğu sayı</span>
                </div>
                <div className="fx2-bars">
                  {WEEKLY.map((d) => (
                    <div key={d.day} className="fx2-bar-col">
                      <span className="fx2-bar-val">{d.count}</span>
                      <div className="fx2-bar-track" style={{ height: "110px" }}>
                        <div
                          className={`fx2-bar-fill ${d.count === peak ? "peak" : ""}`}
                          style={{ height: `${Math.round((d.count / peak) * 100)}%` }}
                        />
                      </div>
                      <span className="fx2-bar-day">{d.day}</span>
                    </div>
                  ))}
                </div>
              </section>

              <section className="fx2-card">
                <div className="fx2-card-head">
                  <h2 className="fx2-card-title">Son texniki sorğular</h2>
                  <span className="fx2-card-sub">{requests.length} qeyd</span>
                </div>
                <RequestTable items={requests} />
              </section>
            </>
          )}

          {tab === "equipment" && (
            <section className="fx2-card">
              <div className="fx2-card-head">
                <h2 className="fx2-card-title">Avadanlıqlar ({filteredEquipment.length})</h2>
                <button type="button" className="fx2-btn fx2-btn-primary" onClick={openAddModal}>
                  + Avadanlıq əlavə et
                </button>
              </div>

              <div className="fx2-filters" role="group" aria-label="Status filterləri">
                {STATUS_FILTERS.map((st) => (
                  <button
                    key={st}
                    type="button"
                    className={`fx2-filter-btn ${statusFilter === st ? "active" : ""}`}
                    onClick={() => setStatusFilter(st)}
                  >
                    {st}
                  </button>
                ))}
              </div>

              <div className="fx2-table-wrap">
                <table className="fx2-table">
                  <thead>
                    <tr>
                      <th>Avadanlıq</th>
                      <th>QR / ID</th>
                      <th>Yerləşmə</th>
                      <th>Status</th>
                      <th>Son baxış</th>
                      <th>Əməliyyat</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredEquipment.map((item) => (
                      <tr key={item.id}>
                        <td><strong>{item.name}</strong></td>
                        <td>
                          <button
                            type="button"
                            className="fx2-code fx2-code-btn"
                            onClick={() => setQrItem(item)}
                            title={item.code}
                          >
                            {item.code}
                          </button>
                        </td>
                        <td>{item.location}</td>
                        <td><StatusPill status={item.status} /></td>
                        <td>{item.lastMaintenance}</td>
                        <td>
                          <div className="fx2-row-actions">
                            <button type="button" className="fx2-btn-sm" onClick={() => setQrItem(item)}>
                              QR
                            </button>
                            <button type="button" className="fx2-btn-sm" onClick={() => openEditModal(item)}>
                              Düzəliş
                            </button>
                            <button type="button" className="fx2-btn-del" onClick={() => deleteEquipment(item.id)}>
                              Sil
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {tab === "requests" && (
            <section className="fx2-card">
              <div className="fx2-card-head">
                <h2 className="fx2-card-title">Texniki sorğular</h2>
                <span className="fx2-card-sub">{requests.length} qeyd</span>
              </div>
              <RequestTable items={requests} />
            </section>
          )}

          {tab === "repairs" && (
            <section className="fx2-card">
              <div className="fx2-card-head">
                <h2 className="fx2-card-title">Aktiv təmir işləri</h2>
                <span className="fx2-card-sub">{activeReqCount} aktiv</span>
              </div>
              <RequestTable items={requests.filter((r) => r.status !== "Tamamlandı")} />
            </section>
          )}

          {tab === "inspections" && (
            <section className="fx2-card">
              <div className="fx2-card-head">
                <h2 className="fx2-card-title">Planlı texniki baxış</h2>
                <span className="fx2-card-sub">{INSPECTIONS.length} cədvəl</span>
              </div>
              <div className="fx2-table-wrap">
                <table className="fx2-table">
                  <thead>
                    <tr>
                      <th>Avadanlıq</th>
                      <th>Tarix</th>
                      <th>Məsul şəxs</th>
                      <th>Dövr</th>
                    </tr>
                  </thead>
                  <tbody>
                    {INSPECTIONS.map((row) => (
                      <tr key={row.id}>
                        <td><strong>{row.equipment}</strong></td>
                        <td>{row.date}</td>
                        <td>{row.assignee}</td>
                        <td>{row.cycle}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {tab === "staff" && (
            <section className="fx2-card">
              <div className="fx2-card-head">
                <h2 className="fx2-card-title">Texniki heyət</h2>
                <span className="fx2-card-sub">{STAFF.length} əməkdaş</span>
              </div>
              <div className="fx2-table-wrap">
                <table className="fx2-table">
                  <thead>
                    <tr>
                      <th>Ad Soyad</th>
                      <th>Vəzifə</th>
                      <th>Növbə</th>
                      <th>Aktiv iş</th>
                    </tr>
                  </thead>
                  <tbody>
                    {STAFF.map((s) => (
                      <tr key={s.id}>
                        <td><strong>{s.name}</strong></td>
                        <td>{s.role}</td>
                        <td>{s.shift}</td>
                        <td>{s.tasks}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </main>

        <aside className="fx2-rail">
          <div className="fx2-card">
            <div className="fx2-card-head">
              <h2 className="fx2-card-title">Canlı əməliyyat axını</h2>
            </div>
            <ul className="fx2-feed">
              {logs.map((item) => (
                <li key={item.id}>
                  {item.text}
                  <span className="fx2-feed-time">{item.time}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="fx2-card">
            <div className="fx2-card-head">
              <h2 className="fx2-card-title">Növbədəki komanda</h2>
            </div>
            {STAFF.map((s) => (
              <div key={s.id} className="fx2-staff-row">
                <div className="fx2-staff-info">
                  <div className="fx2-avatar">{s.initials}</div>
                  <div>
                    <strong>{s.name}</strong>
                    <div className="fx2-card-sub">{s.role}</div>
                  </div>
                </div>
                <span className="fx2-code">{s.tasks} iş</span>
              </div>
            ))}
          </div>
        </aside>
      </div>

      {modalMode && (
        <div className="fx2-backdrop" onClick={() => setModalMode(null)}>
          <div className="fx2-modal" onClick={(e) => e.stopPropagation()}>
            <h2 className="fx2-card-title">
              {modalMode === "edit" ? "Avadanlığı redaktə et" : "Yeni avadanlıq əlavə et"}
            </h2>
            <form onSubmit={handleSaveEquipment}>
              <div className="fx2-field">
                <label htmlFor="f-name">Avadanlığın adı (asset_name)</label>
                <input
                  id="f-name"
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  placeholder="Split Kondisioner #08"
                />
              </div>
              <div className="fx2-field">
                <label htmlFor="f-sn">Seriya nömrəsi (serial_number)</label>
                <input
                  id="f-sn"
                  type="text"
                  required
                  value={form.serialNumber}
                  onChange={(e) => setForm((f) => ({ ...f, serialNumber: e.target.value }))}
                  placeholder="SN-AC-08"
                />
              </div>
              <div className="fx2-field">
                <label htmlFor="f-company">Şirkət ID (company_id)</label>
                <input
                  id="f-company"
                  type="number"
                  min="1"
                  required
                  value={form.companyId}
                  onChange={(e) => setForm((f) => ({ ...f, companyId: e.target.value }))}
                />
              </div>
              <div className="fx2-field">
                <label htmlFor="f-loc">Yerləşmə (location)</label>
                <input
                  id="f-loc"
                  type="text"
                  value={form.location}
                  onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))}
                  placeholder="2-ci mərtəbə · Qəbul"
                />
              </div>
              <div className="fx2-field">
                <label htmlFor="f-st">Status</label>
                <select
                  id="f-st"
                  value={form.status}
                  onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}
                >
                  <option value="Aktiv">Aktiv</option>
                  <option value="Təmirdə">Təmirdə</option>
                  <option value="Nasaz">Nasaz</option>
                </select>
              </div>
              <div className="fx2-modal-foot">
                <button type="button" className="fx2-btn fx2-btn-ghost" onClick={() => setModalMode(null)}>
                  Ləğv et
                </button>
                <button type="submit" className="fx2-btn fx2-btn-primary" disabled={saving}>
                  {saving ? "Göndərilir..." : "Yadda saxla"}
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
              <button type="button" className="fx2-btn fx2-btn-ghost" onClick={() => copyCode(qrItem.code)}>
                {copiedCode === qrItem.code ? "Kopyalandı" : "Kodu kopyala"}
              </button>
              <button type="button" className="fx2-btn fx2-btn-primary" onClick={() => setQrItem(null)}>
                Bağla
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}