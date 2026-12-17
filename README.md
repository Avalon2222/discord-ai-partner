# Discord AI Partner

> Your AI co-founder in Discord. Partner brainstorming bisnis yang selalu online, ditenagai Groq.

Bot Discord kecil untuk server privat tim founder. Mention bot-nya, lalu ajak diskusi soal ide layanan, pricing, nama brand, cara cari klien pertama, atau apa pun yang lagi dipikirkan. Bot menjawab dalam Bahasa Indonesia santai, ingat percakapan terakhir di tiap channel, dan bisa dipindah ke model lain tanpa ubah kode.

## Fitur

- **Jawab saat di-mention** atau saat pesannya dibalas (reply). Bisa juga diset supaya selalu menjawab di channel tertentu.
- **Memori per channel**: 20 pesan terakhir tiap channel disimpan di RAM, jadi diskusi nyambung. Ketik `reset` ke bot untuk mengosongkan.
- **Provider LLM bisa diganti** lewat env: `groq` (default, gratis) atau `anthropic` (Claude). Tambah provider baru cukup satu file di `src/providers/`.
- **Pesan panjang dipotong otomatis** supaya tidak kena batas 2000 karakter Discord.
- **Health check HTTP** di `/` supaya bisa di-host gratis sebagai web service.

## Menjalankan di lokal

```bash
npm install
cp .env.example .env   # isi DISCORD_TOKEN dan GROQ_API_KEY
npm start
```

Tes unit: `npm test`.

## Konfigurasi

| Variabel | Default | Keterangan |
|---|---|---|
| `DISCORD_TOKEN` | | Token bot dari [Discord Developer Portal](https://discord.com/developers/applications), tab Bot |
| `LLM_PROVIDER` | `groq` | `groq` atau `anthropic` |
| `GROQ_API_KEY` | | Dari [console.groq.com/keys](https://console.groq.com/keys) |
| `GROQ_MODEL` | `llama-3.3-70b-versatile` | Model Groq yang dipakai |
| `ANTHROPIC_API_KEY` | | Hanya kalau `LLM_PROVIDER=anthropic` |
| `ANTHROPIC_MODEL` | `claude-haiku-5-5` | Model Claude yang dipakai |
| `BOT_NAME` | `Partner` | Nama bot di system prompt |
| `COMPANY_NAME` | | Nama perusahaan, kalau sudah diputuskan |
| `ALWAYS_REPLY_CHANNELS` | | ID channel (pisah koma) yang dijawab tanpa mention |
| `MEMORY_MESSAGES` | `20` | Jumlah pesan yang diingat per channel |
| `PORT` | `3000` | Port health check |

## Setup di Discord

1. Buat aplikasi di [Discord Developer Portal](https://discord.com/developers/applications), masuk tab **Bot**, klik **Reset Token** dan simpan token-nya.
2. Masih di tab Bot, nyalakan **Message Content Intent** (wajib, tanpa ini bot tidak bisa membaca pesan).
3. Tab **OAuth2 → URL Generator**: centang scope `bot`, permission `Send Messages`, `Read Message History`, `View Channels`. Buka URL yang dihasilkan untuk mengundang bot ke server.

## Deploy gratis di Render

Repo ini sudah membawa `render.yaml`. Di Render pilih **New → Blueprint**, hubungkan repo ini, lalu isi `DISCORD_TOKEN` dan `GROQ_API_KEY`.

Render free tier menidurkan service setelah 15 menit tanpa request. Workflow `keep-alive.yml` mengetuk health check tiap 10 menit; isi variable `HEALTH_URL` di **Settings → Secrets and variables → Actions → Variables** dengan URL Render-nya.

## Struktur

```
src/
  index.js          # koneksi Discord + alur jawab
  prompt.js         # system prompt (kepribadian bot)
  memory.js         # memori per channel
  utils.js          # pemotong pesan & pembersih mention
  providers/
    index.js        # pemilih provider dari env
    groq.js
    anthropic.js
tests/              # tes unit (node --test)
```

## Lisensi

MIT
