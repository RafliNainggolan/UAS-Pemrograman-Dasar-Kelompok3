const readline: {
  createInterface(options: { input: unknown; output: unknown }): {
    question(prompt: string, callback: (answer: string) => void): void;
    close(): void;
  };
} = eval("require")("readline");

// ============================================================================
// 1. INTERFACE / TIPE DATA (TypeScript Typing)
// ============================================================================
interface DataPengiriman {
  idResi: string;
  namaPengirim: string;
  namaPenerima: string;
  beratAktual: number;
  panjang: number;
  lebar: number;
  tinggi: number;
  jarak: number;
  layanan: string;
  namaLayanan: string;
  zona: string;
  namaZona: string;
  beratVolumetrik: number;
  beratTagihan: number;
  tarifPerKg: number;
  ongkirDasar: number;
  biayaTambahan: number;
  totalOngkir: number;
  waktuInput: string;
}

// ============================================================================
// 2. KONSTANTA TETAP (DARI UTS)
// ============================================================================
const PEMBAGI_VOLUMETRIK: number = 6000;
const BATAS_JARAK: number = 100;
const BATAS_BERAT: number = 5;

// [MATERI UAS]: STRUKTUR DATA ARRAY
// Digunakan sebagai in-memory database untuk menyimpan kumpulan data paket
const databasePengiriman: DataPengiriman[] = [];
// Membuat nomor resi yang tidak sama dengan data sebelumnya
    function buatIdResiUnik(): string {
    const dasar = `EXP-${Date.now()}`;
    let idResi = dasar;
    let nomor = 1;

    while (databasePengiriman.some((data) => data.idResi === idResi)) {
    idResi = `${dasar}-${nomor}`;
    nomor++;
    }
    return idResi;
    }

// Helper Readline dengan Promise (menggantikan callback hell dari versi UTS)
const rl = readline.createInterface({
  input: eval("process.stdin"),
  output: eval("process.stdout"),
});

const tanya = (pertanyaan: string): Promise<string> => {
  return new Promise((resolve) => {
    rl.question(pertanyaan, (jawaban) => {
      resolve(jawaban.trim());
    });
  });
};

// ============================================================================
// 3. [MATERI UAS]: FUNGSI FORMAT RUPIAH
// ============================================================================
function formatRupiah(angka: number): string {
  return "Rp" + angka.toLocaleString("id-ID");
}

// ============================================================================
// 4. [MATERI UAS & UTS]: FUNGSI LOGIKA PERHITUNGAN ONGKIR
// Mempertahankan operator, if-else, switch, dan nested conditional dari UTS
// ============================================================================
function hitungKalkulasiOngkir(
  beratAktual: number,
  panjang: number,
  lebar: number,
  tinggi: number,
  jarak: number,
  layanan: string,
  zona: string
): {
  valid: boolean;
  pesanError?: string;
  beratVolumetrik: number;
  beratTagihan: number;
  tarifPerKg: number;
  namaLayanan: string;
  namaZona: string;
  ongkirDasar: number;
  biayaTambahan: number;
  totalOngkir: number;
} {
  let tarifPerKg = 0;
  let namaLayanan = "";
  let layananValid = true;

  // [MATERI UTS]: SWITCH 1 - Memilih tarif per kg berdasarkan layanan
  switch (layanan) {
    case "1":
      tarifPerKg = 5000;
      namaLayanan = "Reguler (3-5 hari)";
      break;
    case "2":
      tarifPerKg = 7000;
      namaLayanan = "Express (1-2 hari)";
      break;
    case "3":
      tarifPerKg = 9000;
      namaLayanan = "Overnight (24 jam)";
      break;
    default:
      layananValid = false;
      namaLayanan = "Tidak Valid";
      break;
  }

  // [MATERI UTS]: IF 1 & EKSPRESI OPERATOR LOGIKA - Memeriksa validitas input
  const inputAngkaValid =
    Number.isFinite(beratAktual) &&
    Number.isFinite(panjang) &&
    Number.isFinite(lebar) &&
    Number.isFinite(tinggi) &&
    Number.isFinite(jarak) &&
    beratAktual > 0 &&
    panjang > 0 &&
    lebar > 0 &&
    tinggi > 0 &&
    jarak > 0 &&
    layananValid &&
    tarifPerKg > 0;

  if (!inputAngkaValid) {
    return {
      valid: false,
      pesanError: "Input data angka tidak valid atau layanan di luar pilihan!",
      beratVolumetrik: 0,
      beratTagihan: 0,
      tarifPerKg: 0,
      namaLayanan: "",
      namaZona: "",
      ongkirDasar: 0,
      biayaTambahan: 0,
      totalOngkir: 0,
    };
  }

  // [MATERI UTS]: EKSPRESI ARITMATIKA - Menghitung berat volumetrik
  const beratVolumetrik = (panjang * lebar * tinggi) / PEMBAGI_VOLUMETRIK;

  // [MATERI UTS]: IF 2 - Membandingkan berat volumetrik vs berat aktual
  let beratTagihan = 0;
  if (beratVolumetrik > beratAktual) {
    beratTagihan = Math.ceil(beratVolumetrik);
  } else {
    beratTagihan = Math.ceil(beratAktual);
  }

  // [MATERI UTS]: EKSPRESI ARITMATIKA - Menghitung ongkir dasar
  const ongkirDasar = beratTagihan * tarifPerKg;

  let biayaTambahan = 0;
  let namaZona = "Non-Surcharge";
  // Validasi pilihan zona pengiriman
  if (
    jarak > BATAS_JARAK &&
    beratTagihan >= BATAS_BERAT &&
    !["1", "2", "3"].includes(zona)
  ) {
    return {
      valid: false,
      pesanError: "Pilihan zona tidak valid! Silakan pilih zona 1 sampai 3.",
      beratVolumetrik,
      beratTagihan,
      tarifPerKg,
      namaLayanan,
      namaZona: "",
      ongkirDasar: 0,
      biayaTambahan: 0,
      totalOngkir: 0,
    };
  }
  // [MATERI UTS]: NESTED CONDITIONAL (IF BERSARANG & SWITCH DI DALAM IF)
  // IF 3: Memeriksa apakah jarak melebihi batas (100 km)
  if (jarak > BATAS_JARAK) {
    // IF 4: Memeriksa apakah berat paket >= batas berat (5 kg)
    if (beratTagihan >= BATAS_BERAT) {
      // SWITCH 2: Menentukan biaya surcharge berdasarkan zona
      switch (zona) {
        case "1":
          namaZona = "Zona 1 (0-40 km)";
          biayaTambahan = 3000;
          break;
        case "2":
          namaZona = "Zona 2 (40-80 km)";
          biayaTambahan = 7000;
          break;
        case "3":
          namaZona = "Zona 3 (80-120 km)";
          biayaTambahan = 11000;
          break;
        default:
          namaZona = "Zona Tidak Dikenal";
          biayaTambahan = 0;
          break;
      }
    } else {
      // Berat di bawah 5 kg meskipun jarak > 100 km
      biayaTambahan = 0;
      namaZona = "Tanpa Biaya (Berat < 5kg)";
    }
  } else {
    // Jarak <= 100 km
    biayaTambahan = 0;
    namaZona = "Bebas Biaya Zona (Jarak <= 100km)";
  }

  // [MATERI UTS]: OPERATOR PENJUMLAHAN - Total Ongkir
  const totalOngkir = ongkirDasar + biayaTambahan;

  return {
    valid: true,
    beratVolumetrik,
    beratTagihan,
    tarifPerKg,
    namaLayanan,
    namaZona,
    ongkirDasar,
    biayaTambahan,
    totalOngkir,
  };
}

// ============================================================================
// 5. [MATERI UAS]: OPERASI CRUD (Create, Read, Update, Delete) & Search
// ============================================================================

// --- CREATE: Tambah Data Pengiriman Baru ---
async function menuTambahPengiriman(): Promise<void> {
  console.log("\n========================================");
  console.log("       INPUT PENGIRIMAN PAKET BARU      ");
  console.log("========================================");

  const namaPengirim = await tanya("Nama Pengirim               : ");
  const namaPenerima = await tanya("Nama Penerima               : ");
  // Validasi nama pengirim dan penerima
  if (namaPengirim === "" || namaPenerima === "") {
  console.log("\nGagal Menyimpan: Nama pengirim dan penerima tidak boleh kosong!");
  return;
  }
  const beratAktual = Number(await tanya("Berat aktual paket (kg, angka saja)     : "));
  const panjang = Number(await tanya("Panjang dimensi (cm, angka saja)        : "));
  const lebar = Number(await tanya("Lebar dimensi (cm, angka saja)          : "));
  const tinggi = Number(await tanya("Tinggi dimensi (cm, angka saja)         : "));
  const jarak = Number(await tanya("Jarak pengiriman (km, angka saja)       : "));

  console.log("\nPilihan Layanan:");
  console.log("1. Reguler (3-5 hari kerja)  - Rp5.000/kg");
  console.log("2. Express (1-2 hari kerja)  - Rp7.000/kg");
  console.log("3. Overnight (dalam 24 jam)  - Rp9.000/kg");
  const layanan = await tanya("Pilih Layanan (1-3)         : ");

  console.log("\nPilihan Zona Tambahan (jika jarak > 100km & berat >= 5kg):");
  console.log("1. Zona 1 (0-40 km)   - +Rp3.000");
  console.log("2. Zona 2 (40-80 km)  - +Rp7.000");
  console.log("3. Zona 3 (80-120 km) - +Rp11.000");
  const zona = await tanya("Pilih Zona Pengiriman (1-3) : ");

  // Panggil fungsi perhitungan
  const hasil = hitungKalkulasiOngkir(
    beratAktual,
    panjang,
    lebar,
    tinggi,
    jarak,
    layanan,
    zona
  );

  if (!hasil.valid) {
    console.log(`\nGagal Menyimpan: ${hasil.pesanError}`);
    return;
  }

  // Buat ID Resi unik otomatis
  const idResi = buatIdResiUnik();
  const waktuInput = new Date().toLocaleString("id-ID");

  const dataBaru: DataPengiriman = {
    idResi,
    namaPengirim,
    namaPenerima,
    beratAktual,
    panjang,
    lebar,
    tinggi,
    jarak,
    layanan,
    namaLayanan: hasil.namaLayanan,
    zona,
    namaZona: hasil.namaZona,
    beratVolumetrik: hasil.beratVolumetrik,
    beratTagihan: hasil.beratTagihan,
    tarifPerKg: hasil.tarifPerKg,
    ongkirDasar: hasil.ongkirDasar,
    biayaTambahan: hasil.biayaTambahan,
    totalOngkir: hasil.totalOngkir,
    waktuInput,
  };

  // [MATERI UAS]: Menambahkan data ke array dengan method push()
  databasePengiriman.push(dataBaru);

  console.log("\n========================================");
  console.log("          RINCIAN TIKET RESI            ");
  console.log("========================================");
  console.log(`Nomor Resi        : ${dataBaru.idResi}`);
  console.log(`Pengirim/Penerima : ${dataBaru.namaPengirim} ➡️ ${dataBaru.namaPenerima}`);
  console.log(`Layanan           : ${dataBaru.namaLayanan}`);
  console.log(`Berat Aktual      : ${dataBaru.beratAktual} kg`);
  console.log(`Berat Volumetrik  : ${dataBaru.beratVolumetrik.toFixed(2)} kg`);
  console.log(`Berat Tagihan     : ${dataBaru.beratTagihan} kg`);
  console.log(`Tarif / Kg        : ${formatRupiah(dataBaru.tarifPerKg)}`);
  console.log(`Ongkir Dasar      : ${formatRupiah(dataBaru.ongkirDasar)}`);
  console.log(`Biaya Tambahan    : ${formatRupiah(dataBaru.biayaTambahan)} (${dataBaru.namaZona})`);
  console.log(`----------------------------------------`);
  console.log(`TOTAL ONGKIR      : ${formatRupiah(dataBaru.totalOngkir)}`);
  console.log("========================================");
  console.log(" Data pengiriman paket berhasil disimpan ke sistem!");
}

// --- READ: Tampilkan Seluruh Data Pengiriman ---

// --- READ: Tampilkan Seluruh Data dan Detail berdasarkan ID ---
async function menuTampilkanSemuaPengiriman(): Promise<void> {
  console.log("\n==========================================================================================");
  console.log("                            DAFTAR PENGIRIMAN PAKET TERSIMPAN                             ");
  console.log("==========================================================================================");

  if (databasePengiriman.length === 0) {
    console.log("Belum ada data pengiriman yang tersimpan.");
    return;
  }

  console.log(
    "| No | No. Resi   | Pengirim   | Penerima   | Layanan   | Berat Tagih | Jarak (km) | Total Ongkir |"
  );
  console.log(
    "|----+------------+------------+------------+-----------+-------------+------------+--------------|"
  );

  // Menampilkan seluruh data menggunakan for
  for (let i = 0; i < databasePengiriman.length; i++) {
    const p = databasePengiriman[i];
    const layanan =
      p.layanan === "1" ? "Reguler" :
      p.layanan === "2" ? "Express" : "Overnight";

    console.log(
      `| ${i + 1} | ${p.idResi} | ${p.namaPengirim} | ${p.namaPenerima} | ${layanan} | ${p.beratTagihan} kg | ${p.jarak} | ${formatRupiah(p.totalOngkir)} |`
    );
  }

  console.log("==========================================================================================");
  console.log(`Total Paket Terdaftar: ${databasePengiriman.length} paket.`);

  // Meminta nomor resi untuk menampilkan detail paket
  const resiDetail = await tanya(
    "\nMasukkan No. Resi untuk melihat detail (Enter untuk kembali): "
  );

  if (resiDetail === "") {
    return;
  }

  // Mencari data berdasarkan ID menggunakan find()
  const dataDetail = databasePengiriman.find(
    (data) => data.idResi.toLowerCase() === resiDetail.toLowerCase()
  );

  if (!dataDetail) {
    console.log("Data dengan nomor resi tersebut tidak ditemukan.");
    return;
  }

  console.log("\n========================================");
  console.log("           DETAIL DATA PAKET            ");
  console.log("========================================");
  console.log(`Nomor Resi       : ${dataDetail.idResi}`);
  console.log(`Nama Pengirim    : ${dataDetail.namaPengirim}`);
  console.log(`Nama Penerima    : ${dataDetail.namaPenerima}`);
  console.log(`Berat Aktual     : ${dataDetail.beratAktual} kg`);
  console.log(`Dimensi          : ${dataDetail.panjang} x ${dataDetail.lebar} x ${dataDetail.tinggi} cm`);
  console.log(`Berat Volumetrik : ${dataDetail.beratVolumetrik.toFixed(2)} kg`);
  console.log(`Berat Tagihan    : ${dataDetail.beratTagihan} kg`);
  console.log(`Layanan          : ${dataDetail.namaLayanan}`);
  console.log(`Jarak            : ${dataDetail.jarak} km`);
  console.log(`Zona             : ${dataDetail.namaZona}`);
  console.log(`Ongkir Dasar     : ${formatRupiah(dataDetail.ongkirDasar)}`);
  console.log(`Biaya Tambahan   : ${formatRupiah(dataDetail.biayaTambahan)}`);
  console.log(`Total Ongkir     : ${formatRupiah(dataDetail.totalOngkir)}`);
  console.log(`Tanggal Input    : ${dataDetail.waktuInput}`);
  console.log("========================================");
}

// --- SEARCH: Cari Paket berdasarkan Resi / Nama + Filter Layanan ---
async function menuCariPengiriman(): Promise<void> {
  console.log("\n========================================");
  console.log("          PENCARIAN DATA PAKET          ");
  console.log("========================================");

  if (databasePengiriman.length === 0) {
    console.log("Database masih kosong. Tidak ada data untuk dicari.");
    return;
  }

  const keyword = (
    await tanya("Masukkan No. Resi atau Nama Pengirim/Penerima: ")
  ).toLowerCase();

  if (keyword === "") {
    console.log("Kata kunci pencarian tidak boleh kosong!");
    return;
  }
  
  // Mencari nomor resi yang cocok secara tepat menggunakan find()
  const dataDitemukan = databasePengiriman.find(
    (item) => item.idResi.toLowerCase() === keyword
  );

  console.log("\nFilter berdasarkan jenis layanan:");
  console.log("0. Semua Layanan");
  console.log("1. Reguler");
  console.log("2. Express");
  console.log("3. Overnight");

  const filterLayanan = await tanya("Pilih filter layanan (0-3): ");

  if (!["0", "1", "2", "3"].includes(filterLayanan)) {
    console.log("Pilihan filter tidak valid.");
    return;
  }

  // Menyaring data berdasarkan kata kunci dan jenis layanan menggunakan filter()
  const hasilCari: DataPengiriman[] = databasePengiriman.filter((item) => {
    const cocokResiTepat =
      dataDitemukan !== undefined &&
      item.idResi === dataDitemukan.idResi;

    const cocokKataKunci =
      cocokResiTepat ||
      item.idResi.toLowerCase().includes(keyword) ||
      item.namaPenerima.toLowerCase().includes(keyword) ||
      item.namaPengirim.toLowerCase().includes(keyword);

    const cocokLayanan =
      filterLayanan === "0" || item.layanan === filterLayanan;

    return cocokKataKunci && cocokLayanan;
  });

  if (hasilCari.length === 0) {
    console.log(`Tidak ditemukan data untuk kata kunci "${keyword}" dengan filter tersebut.`);
  } else {
    console.log(`\nDitemukan ${hasilCari.length} data yang cocok:`);

    for (const data of hasilCari) {
      console.log("----------------------------------------");
      console.log(`Resi          : ${data.idResi}`);
      console.log(`Pengirim      : ${data.namaPengirim}`);
      console.log(`Penerima      : ${data.namaPenerima}`);
      console.log(`Layanan       : ${data.namaLayanan}`);
      console.log(`Jarak & Zona  : ${data.jarak} km (${data.namaZona})`);
      console.log(`Berat Tagihan : ${data.beratTagihan} kg`);
      console.log(`Total Biaya   : ${formatRupiah(data.totalOngkir)}`);
      console.log(`Tanggal Input : ${data.waktuInput}`);
    }

    console.log("----------------------------------------");
    console.log(`Jumlah hasil pencarian: ${hasilCari.length} data.`);
  }
}

// --- UPDATE: Ubah Data Paket & Hitung Ulang Ongkir ---
async function menuUbahPengiriman(): Promise<void> {
  console.log("\n========================================");
  console.log("       PERBARUI DATA PENGIRIMAN         ");
  console.log("========================================");

  if (databasePengiriman.length === 0) {
    console.log("Database masih kosong.");
    return;
  }

  const resiTarget = await tanya("Masukkan No. Resi yang ingin diubah: ");

  // Mencari posisi data menggunakan findIndex()
  const indexDitemukan = databasePengiriman.findIndex(
  (data) => data.idResi.toLowerCase() === resiTarget.toLowerCase()
  );

  if (indexDitemukan === -1) {
    console.log(` Paket dengan nomor resi ${resiTarget} tidak ditemukan.`);
    return;
  }

  const paketLama = databasePengiriman[indexDitemukan];
  console.log(`\nData saat ini untuk resi ${paketLama.idResi}:`);
  console.log(`Pengirim: ${paketLama.namaPengirim}, Penerima: ${paketLama.namaPenerima}`);
  console.log(`Berat: ${paketLama.beratAktual} kg, Jarak: ${paketLama.jarak} km, Layanan: ${paketLama.namaLayanan}`);
  console.log("Silakan masukkan data baru (tekan Enter langsung jika tidak ingin mengubah):\n");

  const inputPengirim = await tanya(`Nama Pengirim baru [${paketLama.namaPengirim}]: `);
  const inputPenerima = await tanya(`Nama Penerima baru [${paketLama.namaPenerima}]: `);
  const inputBerat = await tanya(`Berat Aktual (kg) [${paketLama.beratAktual}]: `);
  const inputPanjang = await tanya(`Panjang (cm) [${paketLama.panjang}]: `);
  const inputLebar = await tanya(`Lebar (cm) [${paketLama.lebar}]: `);
  const inputTinggi = await tanya(`Tinggi (cm) [${paketLama.tinggi}]: `);
  const inputJarak = await tanya(`Jarak (km) [${paketLama.jarak}]: `);
  const inputLayanan = await tanya(`Layanan (1-3) [${paketLama.layanan}]: `);
  const inputZona = await tanya(`Zona (1-3) [${paketLama.zona}]: `);

  // Ambil nilai baru atau gunakan nilai lama jika kosong
  const beratAktualBaru = inputBerat ? Number(inputBerat) : paketLama.beratAktual;
  const panjangBaru = inputPanjang ? Number(inputPanjang) : paketLama.panjang;
  const lebarBaru = inputLebar ? Number(inputLebar) : paketLama.lebar;
  const tinggiBaru = inputTinggi ? Number(inputTinggi) : paketLama.tinggi;
  const jarakBaru = inputJarak ? Number(inputJarak) : paketLama.jarak;
  const layananBaru = inputLayanan ? inputLayanan : paketLama.layanan;
  const zonaBaru = inputZona ? inputZona : paketLama.zona;

  // Hitung ulang ongkir dengan fungsi kalkulasi
  const hasilBaru = hitungKalkulasiOngkir(
    beratAktualBaru,
    panjangBaru,
    lebarBaru,
    tinggiBaru,
    jarakBaru,
    layananBaru,
    zonaBaru
  );

  if (!hasilBaru.valid) {
    console.log(`\n Gagal Update: ${hasilBaru.pesanError}`);
    return;
  }

  // Update object di dalam array
  databasePengiriman[indexDitemukan] = {
    ...paketLama,
    namaPengirim: inputPengirim || paketLama.namaPengirim,
    namaPenerima: inputPenerima || paketLama.namaPenerima,
    beratAktual: beratAktualBaru,
    panjang: panjangBaru,
    lebar: lebarBaru,
    tinggi: tinggiBaru,
    jarak: jarakBaru,
    layanan: layananBaru,
    zona: zonaBaru,
    namaLayanan: hasilBaru.namaLayanan,
    namaZona: hasilBaru.namaZona,
    beratVolumetrik: hasilBaru.beratVolumetrik,
    beratTagihan: hasilBaru.beratTagihan,
    tarifPerKg: hasilBaru.tarifPerKg,
    ongkirDasar: hasilBaru.ongkirDasar,
    biayaTambahan: hasilBaru.biayaTambahan,
    totalOngkir: hasilBaru.totalOngkir,
  };

  console.log(`\n Data resi ${paketLama.idResi} berhasil diperbarui!`);
  console.log(`Total Ongkir Baru: ${formatRupiah(hasilBaru.totalOngkir)}`);
}

// --- DELETE: Hapus Data Pengiriman ---
async function menuHapusPengiriman(): Promise<void> {
  console.log("\n========================================");
  console.log("         HAPUS DATA PENGIRIMAN          ");
  console.log("========================================");

  if (databasePengiriman.length === 0) {
    console.log(" Database masih kosong.");
    return;
  }

  const resiHapus = await tanya("Masukkan No. Resi yang ingin dihapus: ");

  // Mencari posisi data yang akan dihapus menggunakan findIndex()
  const indexHapus = databasePengiriman.findIndex(
    (data) => data.idResi.toLowerCase() === resiHapus.toLowerCase()
  );

  if (indexHapus === -1) {
    console.log(` Data resi ${resiHapus} tidak ditemukan.`);
    return;
  }

  const konfirmasi = await tanya(
    `Apakah Anda yakin ingin menghapus data resi ${databasePengiriman[indexHapus].idResi}? (y/n): `
  );

  if (konfirmasi.toLowerCase() === "y") {
    // [MATERI UAS]: Menghapus elemen dari array dengan splice()
    const terhapus = databasePengiriman.splice(indexHapus, 1);
    console.log(` Paket dengan nomor resi ${terhapus[0].idResi} berhasil dihapus.`);
  } else {
    console.log("Penghapusan data dibatalkan.");
  }
}

// ============================================================================
// 6. [MATERI UAS]: MAIN LOOP PROGRAM (WHILE & SWITCH MENU UTAMA)
// ============================================================================
async function main(): Promise<void> {
  let berjalan = true;

  // [MATERI UAS]: PENGULANGAN (WHILE LOOP) agar program tidak langsung keluar
  while (berjalan) {
    console.log("\n========================================================");
    console.log("    APLIKASI MANAJEMEN ONGKIR PAKET (CONSOLE TS)        ");
    console.log("========================================================");
    console.log("1. Buat Pengiriman Baru (Hitung Ongkir)");
    console.log("2. Tampilkan Semua Pengiriman");
    console.log("3. Cari Data Pengiriman (Resi / Nama)");
    console.log("4. Ubah Data Pengiriman");
    console.log("5. Hapus Data Pengiriman");
    console.log("6. Keluar dari Aplikasi");
    console.log("--------------------------------------------------------");

    const pilihan = await tanya("Pilih Menu (1-6): ");

    // [MATERI UTS]: SWITCH CASE untuk routing menu
    switch (pilihan) {
      case "1":
        await menuTambahPengiriman();
        break;
      case "2":
        await menuTampilkanSemuaPengiriman();
        break;
      case "3":
        await menuCariPengiriman();
        break;
      case "4":
        await menuUbahPengiriman();
        break;
      case "5":
        await menuHapusPengiriman();
        break;
      case "6":
        console.log("\nTerima kasih telah menggunakan sistem kalkulasi ongkir. Sampai jumpa!");
        berjalan = false;
        rl.close();
        break;
      default:
        console.log("Pilihan tidak valid. Silakan pilih menu nomor 1 sampai 6.");
        break;
    }
  }
}

// Jalankan program utama
main().catch((eror) => {
  console.error("Terjadi kesalahan sistem:", eror);
  rl.close();
});
