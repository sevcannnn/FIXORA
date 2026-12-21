# Fixora – yenilənmiş layihə

Bu paket əvvəl göndərdiyiniz Fixora layihəsinin üzərində hazırlanıb.

## Əlavə edilən funksiyalar

- Login səhifəsində şifrəni göstərmək/gizlətmək üçün göz işarəsi.
- Yalnız Admin və Texnik hesablarının girişinə icazə.
- Həftəlik planlı baxış qrafiki: əvvəlki/növbəti həftə, gün seçimi və günün baxış siyahısı.
- Qrafik sütununun üzərində dayananda həmin günün avadanlıq və baxış adları görünür.
- Həftəlik, aylıq, rüblük, 6 aylıq və illik təkrarlanan planlar (növbəti 12 ay üçün tarixlər yaradılır).
- Baxışın məsul texnikə təyin edilməsi; texnik yalnız öz baxışlarını görə və tamamlaya bilər.
- Gecikmiş və yaxınlaşan baxışların paneli.
- Son və növbəti texniki baxış tarixlərinin avadanlıq siyahısında göstərilməsi.
- Texnik hesabının Admin tərəfindən yaradılması.
- Komanda yaratmaq və texnikləri komandaya əlavə etmək.
- Texnik profilinin sağ paneldə göstərilməsi.
- Təmir təyinatı və yoxlama gözləyən təmir barədə bildirişlər; bildirişləri oxunmuş kimi işarələmək.
- Avadanlıq üçün şəkil URL-i daxil etmək.

## Dəyişdirilən / əlavə edilən fayllar

- `frontend/src/App.jsx`
- `backend/app/models.py`
- `backend/app/schemas.py`
- `backend/app/main.py`
- `backend/app/routes/auth.py`
- `backend/app/routes/equipment.py`
- `backend/app/routes/requests.py`
- `backend/app/routes/inspections.py` (yeni)
- `backend/app/routes/staff.py` (yeni)
- `backend/app/routes/notifications.py` (yeni)

## Verilənlər bazası

Mövcud məlumatları silən əməliyyat yoxdur. Backend işə düşəndə `create_all` yeni `inspections`, `teams`, `team_members`, `notifications` cədvəllərini yaradır. `assets` cədvəlinə yalnız `image_url` sütunu əlavə olunur (`ADD COLUMN IF NOT EXISTS`). Mövcud cədvəllər və qeydlər saxlanılır.

## Quraşdırma

1. Layihəni serverdə `~/Fixora` qovluğuna çıxarın (mövcud layihənin üzərinə köçürməzdən əvvəl backup saxlayın).
2. `backend/.env` faylını əvvəlki serverdən olduğu kimi saxlayın; bu paketə məxfi `.env` daxil edilməyib.
3. Database SSH tunnel-i əvvəlki qaydada açıq saxlayın.
4. Layihə qovluğunda:

```bash
sudo docker compose up -d --build
sudo docker compose ps
sudo docker compose logs --tail=80 backend
```

5. Frontend: `http://100.106.202.118:5173/`
6. Swagger: `http://100.106.202.118:8001/docs`

Qeyd: Frontend kodu TypeScript parser ilə JSX sintaksis yoxlamasından, backend Python faylları isə sintaksis yoxlamasından keçirilib. Bu iş mühitində `npm ci` şəbəkə vaxt aşımına düşdüyünə görə tam Vite build burada icra edilə bilmədi; Docker build serverdə aparılmalıdır.
