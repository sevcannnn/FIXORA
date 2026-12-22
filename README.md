# Fixora
Avadanlıqlara texniki xidməti idarə edən sistem.

## Funksiyalar
- Admin və Texnik girişi (JWT)
- Avadanlıqların əlavə edilməsi, redaktəsi, silinməsi
- QR kodla avadanlıq məlumatı
- Təmir müraciətləri və planlı baxışlar
- Texniklər, komandalar, bildirişlər

## Texnologiyalar
React (Vite, Nginx), FastAPI, SQLAlchemy, PostgreSQL, Docker Compose, Tailscale

## Arxitektura
Brauzer → Frontend (VM 1, port 5173)
Brauzer → Backend API (VM 1, port 8001)
Backend → PostgreSQL (VM 2, port 5433)

## Quraşdırma
1. `git clone https://github.com/sevcannnn/FIXORA.git`
2. `backend/.env` faylı yaradın:

       DATABASE_URL=postgresql+psycopg2://USER:PASSWORD@DB_IP:5433/fixora_db
       SECRET_KEY=uzun_tesadufi_metn

3. `docker-compose.yml`, `frontend/Dockerfile` və `backend/app/main.py`-dəki IP ünvanını öz serverinizə uyğunlaşdırın.
4. `sudo docker compose up -d --build`

## Ünvanlar
- Sayt: http://100.106.202.118:5173
- API sənədi: http://100.106.202.118:8001/docs

## Əsas API-lər
| Metod | Ünvan | İşi |
|---|---|---|
| POST | /auth/login | Giriş |
| GET, POST | /equipment/ | Avadanlıqları görmək, əlavə etmək |
| PUT, DELETE | /equipment/{id} | Redaktə, silmək |
| GET, POST | /requests/ | Təmir müraciətləri |
| GET, POST | /inspections/ | Planlı baxışlar |
| GET, POST | /staff/ | Texniklər |

## Xətaları yoxlamaq
`sudo docker compose logs --tail=50 backend`
## Yeniliklər

Layihədə edilən son dəyişikliklər, yeni funksiyalar və düzəlişlər haqqında ətraflı məlumat üçün [FIXORA_YENILIKLER.md](./FIXORA_YENILIKLER.md) faylına baxın.


## System Architecture

```mermaid
flowchart LR
    U["Users<br/>Web Browser"]

    CF["Cloudflare Tunnel<br/>Public Access"]

    subgraph VM1["Virtual Machine 1 – Frontend & Backend"]
        FE["Frontend<br/>React + Nginx"]
        BE["Backend<br/>FastAPI"]
        FE <-->|"API Requests"| BE
    end

    subgraph VM2["Virtual Machine 2 – Database"]
        DB[("PostgreSQL<br/>Database")]
    end

    U --> CF
    CF --> FE
    BE <-->|"Database Connection"| DB

    style U fill:#2563eb,color:#fff
    style CF fill:#f59e0b,color:#fff
    style FE fill:#0d9488,color:#fff
    style BE fill:#7c3aed,color:#fff
    style DB fill:#334155,color:#fff
```


