# Multi-Agent Public Policy & Urban Incident Coordinator (Frontend MVP)

Sistem antarmuka cerdas berbasis **Next.js 14 (App Router) + TypeScript + Tailwind CSS + Leaflet.js** untuk mengorkestrasi 4 agen AI otonom dalam penanganan aduan masyarakat dan insiden perkotaan.

> **Catatan:** Repo ini berisi frontend TypeScript (Next.js) dan backend JavaScript (Express + LangGraph) di folder `backend/`.

---

## 🚀 Fitur Utama Frontend

1. **Panel 1: Portal Laporan Warga (LaporWarga AI)**
   - Form input ramah warga dengan dukungan bahasa non-baku/gaul/daerah.
   - Pilihan preset skenario krisis instan (*Jalan Amblas Pasar, Pohon Tumbang Kabel Listrik, Banjir Lumpur, Kabel Semrawut Sekolah*).
   - Pratinjau foto dengan deteksi objek Computer Vision (Bounding Box).
   - Pemilih koordinat GPS interaktif dengan peta Leaflet.

2. **Panel 2: Live Agent Orchestration Console**
   - Visualisasi alur 4 agen spesialis:
     - **Agen 1: Intake & Multimodal Triage Agent** (Konversi teks bebas ke JSON & Visi Komputer).
     - **Agen 2: Policy & Jurisdiction Reasoning Agent** (Penalaran kewenangan RAG Perda/Kepwal).
     - **Agen 3: Impact & Resource Optimizer Agent** (API Cuaca BMKG & Kalkulasi Urgensi P1–P4).
     - **Agen 4: Action & Critic Agent** (Audit Mandiri / Self-Correction & Drafting SPT).
   - Streaming terminal log waktu-nyata dengan filter per-agen.
   - Kontrol kecepatan simulasi (0.5x, 1x, 2x) dan JSON inspector untuk juri teknis.

3. **Panel 3: Executive Decision & Heatmap Dashboard**
   - Peta sebaran insiden kota dengan radius dampak dan indikator prioritas (P1–P4).
   - **Kartu Keputusan Cerdas**: Ringkasan instansi pelaksana, konteks cuaca, dan unit lapangan terdekat.
   - **Rantai Penalaran (*Reasoning Trace*)**: Kutipan Perda & Kepwal yang sah hasil RAG.
   - **Draf Resmi Surat Perintah Tugas (SPT)**: Tampilan kop surat resmi dan tombol cetak/PDF.
   - **Pratinjau Notifikasi Warga**: Balasan WhatsApp empati otomatis.
   - **Human-in-the-Loop**: Tombol *"Approve & Dispatch Unit"* dengan efek selebrasi konfeti.

4. **Tampilan Live Demo Split View**:
   - Memadukan ketiga panel dalam satu alur terpadu untuk presentasi panggung tanpa perlu berpindah-pindah tab.

---

## 🛠 Cara Menjalankan Frontend

Proyek tersimpan di direktori:
```bash
/Users/rendialfian/.gemini/antigravity/scratch/urban-incident-coordinator
```

Jalankan server pengembangan:
```bash
cd /Users/rendialfian/.gemini/antigravity/scratch/urban-incident-coordinator
npm run dev
```
Buka browser di: [http://localhost:3000](http://localhost:3000)

---

## 🤝 Integrasi dengan Backend `urban-back` (Express + LangGraph)

Repo backend: https://github.com/Neptsss/urban-back

Backend disertakan di folder `backend/` (branch **`crud`** — generate decision + CRUD + status approval, tanpa database). Pipeline agen identik dengan branch `main`.

Frontend sudah dilengkapi **Backend Integration Bridge** (`src/lib/backendClient.ts`):
- Default: mode **Simulasi SSE Bawaan** (bisa didemo offline tanpa backend).
- Saat halaman dibuka, frontend otomatis mengecek `GET /health`. Kalau backend aktif, mode **live langsung aktif** — tidak perlu membuka Settings.
- Bisa diatur manual juga: login sebagai **petugas** → klik ikon **Settings (⚙)** di sidebar → pilih **"Hubungkan FastAPI Teman"** → isi URL → **Tes Ping** → **Simpan & Tutup**. Pilih **"Simulasi SSE Bawaan"** untuk mematikan backend.
- URL juga bisa diatur lewat `.env.local`:
  ```dotenv
  NEXT_PUBLIC_BACKEND_URL=http://localhost:8000
  ```

### Alur yang terjadi saat tombol simulasi ditekan
1. `POST /api/incidents` dengan `{ description, location, latitude, longitude, imageUrl }`.
2. Backend mengembalikan `{ incident: { id } }` (UUID). ID inilah yang dipakai frontend.
3. Frontend membuka `GET /api/stream?incident_id=<uuid>` via `EventSource` (SSE).
4. Event yang dipetakan frontend: `log`, `state_update`, `decision_ready`, `error`
   (`agent_progress` diabaikan karena frontend punya visualisasi sendiri).
5. Jika POST/SSE gagal, frontend otomatis **fallback ke simulasi lokal**.

Saat tombol **Approve & Dispatch** ditekan (mode live), frontend mengirim dua PATCH ke backend:
```http
PATCH /api/incidents/:id/status  {"status":"approved","note":"...","changedBy":"..."}
PATCH /api/incidents/:id/status  {"status":"dispatched","note":"...","changedBy":"..."}
```
Transisi backend: `awaiting_approval → approved → dispatched`. Untuk laporan yang belum pernah diproses backend, tombol tetap memperbarui UI lokal tanpa error.

Contoh event SSE dari backend:
```text
event: message
data: {"type":"log","log":{"id":"...","agentRole":"triage","agentName":"Triage Agent","timestamp":"...","type":"thought","content":"...","meta":{}}}

```

Event terakhir:
```text
event: message
data: {"type":"decision_ready","decision":{ ...MultiAgentDecision... }}

```

### Menjalankan semuanya
```bash
npm run install:all    # install dependency frontend + backend (sekali saja)
npm run dev:all        # frontend :3000 + backend :8000 dalam satu perintah
```

Atau manual:
```bash
npm run dev            # terminal 1: frontend
npm run dev:backend    # terminal 2: backend
```

`npm run dev:all` otomatis membuat `backend/.env` dari `.env.example` bila belum ada, jadi clone segar langsung bisa demo. Ctrl+C menghentikan kedua server sekaligus.

Konfigurasi ada di `backend/.env`:
```dotenv
PORT=8000
GEMINI_API_KEY=key_anda       # dari Google AI Studio
DEMO_MODE=false               # Gemini dipakai lebih dulu
CORS_ORIGIN=http://localhost:3000
```

**Fallback otomatis:** dengan `DEMO_MODE=false`, backend memanggil Gemini `gemini-3.5-flash-lite` lebih dulu. Kalau key expired, kuota habis, atau network error, pipeline otomatis jatuh ke **keputusan demo deterministik** — tidak perlu mengubah `.env` di tengah demo. Log `Fallback demo aktif...` muncul di SSE agar transparan.

Catatan:
- `@langchain/google-genai` harus menerima key lewat field `apiKey` (sudah diatur di ke-4 agent). Menaruhnya hanya di `.env` tidak cukup.
- Biarkan `.env` kosong + `DEMO_MODE=true` jika ingin demo offline instan tanpa AI.
- `.env` tidak ikut ter-commit; siapkan dari `.env.example` di environment deploy.

### Peta / tile map

Peta memakai **Leaflet**. Sejak ~Agustus 2026, tile CARTO (`basemaps.cartocdn.com`) mewajibkan API key dan menampilkan watermark *"API KEY REQUIRED"* kalau tidak ada key.

Pilih penyedia lewat `.env.local` (lalu restart `npm run dev:all`):

```dotenv
NEXT_PUBLIC_MAP_TILE=esri    # default — Esri World Street Map, gratis, TANPA API key
# NEXT_PUBLIC_MAP_TILE=osm   # alternatif — OpenStreetMap, tapi bisa kena rate limit / blokir IP
# NEXT_PUBLIC_MAP_TILE=carto # butuh NEXT_PUBLIC_CARTO_API_KEY
```

- **`esri` (default):** Esri World Street Map. Gratis, tanpa key, dan paling stabil untuk demo (tidak ada watermark / blokir IP). Pastikan browser terkoneksi internet.
- **`osm`:** tile OpenStreetMap. Gratis tanpa key, tetapi server publiknya membatasi pemakaian dan bisa memblokir IP (tile jadi gambar *"403 Access blocked"*). Tidak disarankan untuk demo.
- **`carto` (opsional):** gaya Voyager lebih clean. Daftar key gratis (tanpa kartu kredit) di https://carto.com/basemaps/apikey/, lalu:
  ```dotenv
  NEXT_PUBLIC_MAP_TILE=carto
  NEXT_PUBLIC_CARTO_API_KEY=key_anda_di_sini
  ```
  Kode memakai parameter yang benar, `?key=` (bukan `?api_key=`).

Logika pemilihan tile ada di `src/components/LeafletMap.tsx`. Atribusi OpenStreetMap/CARTO/Esri wajib dipertahankan sesuai lisensi.

### Penyesuaian yang dilakukan frontend terhadap payload backend
- `AgentState.status` `"pending"` → `"idle"` (sesuai tipe `src/types/index.ts`).
- `timestamp` ISO dari backend → format `HH:mm:ss` untuk terminal log.
- `rainProbability` (number) → string untuk ditampilkan di dashboard.
- `citizenResponseDraft.channel` `"Aplikasi"` → `"Aplikasi Lapor"`.

Semua mapping ada di `src/lib/backendClient.ts`.
