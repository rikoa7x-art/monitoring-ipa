# Perumda TRS - Monitoring IPA | Dashboard Kualitas Air

Aplikasi web modern berbasis **React + TypeScript + Tailwind CSS + Recharts** untuk memantau kualitas dan kuantitas air pada **Instalasi Pengolahan Air (IPA)** secara real-time maupun melalui pencatatan hasil uji laboratorium operator.

## Fitur Utama

1. **Pemantauan Multi-Tahap Proses IPA (SCADA Flow)**
   - **Tahap 01 — Air Baku (Intake)**: Pemantauan kekeruhan sungai, pH, TDS, konduktivitas, suhu, debit sadapan, dan level muka air intake.
   - **Tahap 02 — Koagulasi & Sedimentasi**: Evaluasi kinerja flokulasi & *clarifier/tube settler* (% efisiensi penurunan kekeruhan).
   - **Tahap 03 — Filtrasi (Rapid Sand Filter)**: Pemantauan kejernihan hasil saringan pasir dan deteksi indikasi filter jenuh (*backwash*).
   - **Tahap 04 — Reservoir & Distribusi**: Pemantauan kualitas air bersih siap distribusi mengacu pada **Permenkes RI No. 2 Tahun 2023** (termasuk Sisa Klor Bebas `0.2 – 0.8 mg/L` dan Kekeruhan `< 3.0 NTU`).

2. **Parameter Lengkap**
   - **Kekeruhan (Turbidity)** dalam `NTU`
   - **Derajat Keasaman (pH)** lengkap dengan indikator skala pH
   - **Sisa Klor Bebas (Free Chlorine)** dalam `mg/L`
   - **TDS** (`mg/L`) & **Konduktivitas / DHL** (`µS/cm`)
   - **Suhu Air** (`°C`)
   - **Debit Aliran (Flow Rate)** dalam `L/detik` dan konversi `m³/jam`
   - **Level Bak / Clearwell Reservoir** dalam `%` dan ketinggian `meter`

3. **Simulasi Gangguan & Sistem Alarm SOP**
   - Uji skenario operasional langsung dari header: *Operasi Normal*, *Hujan Deras Hulu (Lonjakan Kekeruhan)*, *Gangguan Dosing Klorin*, dan *Filter Pasir Jenuh*.
   - Peringatan otomatis lengkap dengan **rekomendasi tindakan korektif SOP operator IPA** serta fitur *Acknowledge (ACK)*.

4. **Input Manual Uji Lab & Ekspor CSV**
   - Formulir pencatatan hasil uji sampel berkala oleh analis lab/operator shift (tersimpan otomatis di `localStorage`).
   - Unduh laporan riwayat data ke format `.csv` (kompatibel dengan Microsoft Excel).

## Cara Menjalankan

```bash
npm install
npm run dev
```

Buka URL lokal yang ditampilkan di terminal (umumnya `http://localhost:5173`).
