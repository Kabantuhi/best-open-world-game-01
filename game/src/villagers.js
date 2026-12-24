// 18 named villagers, 2 per district. Press E beside one to talk: each has a
// role, a home spot near their village houses and three lines of dialogue
// that point at the errands, the vehicles and the Red Meridian itself.
import { DISTRICTS } from './world-data.js';

const V = (name, role, district, dx, dy, colour, lines) => {
  const d = DISTRICTS.find(v => v.id === district);
  return { name, role, district, x: d.x + dx, y: d.y + dy, colour, lines, line: 0 };
};

export const VILLAGERS = [
  V('Sinta', 'Penjaga Menara Fajar', 'snow', 520, 430, '#e33', [
    'Menara Fajar Beku itu titik luncur glider terbaik. Tekan F di sana!',
    'Serigala senja takut cahaya. Di barat garis merah, kau aman.',
    'Seret garis fajar ke timur, dan salju pun ikut bangun.']),
  V('Bimo', 'Pembuat Sepatu Salju', 'snow', 1120, 720, '#36c', [
    'Jembatan Es Retak licin, tapi pemandangannya juara.',
    'Keping fajar berkilau merah. Kumpulkan 60, ya!',
    'Shift untuk lari. Stamina habis, jalan santai dulu.']),
  V('Raka', 'Penebang Pinus', 'pine', 620, 540, '#2a7', [
    'Pohon Ibu Pinus umurnya seribu tahun. Jangan ditebang!',
    'Kereta kuda menunggu di jalan desa. Tekan F untuk naik.',
    'Klik peta kecil? Klik dunia untuk pasang penanda jalan.']),
  V('Dewi', 'Peramu Obat Hutan', 'pine', 1150, 850, '#c3c', [
    'Lingkaran Batu Lumut bersinar saat fajar menyentuhnya.',
    'Tekan M untuk peta besar. Rute merah selalu menuntunmu.',
    'Hujan datang pergi. Tombol T mengganti cuaca.']),
  V('Agus', 'Penambang Abu', 'volcano', 700, 640, '#e80', [
    'Kawah Merah Menyala jangan didekati saat senja biru.',
    'Dari bibir kawah kau bisa meluncur pakai glider.',
    'Abu vulkanik membuat sawah di barat jadi subur.']),
  V('Laras', 'Penjaga Kuil Abu', 'volcano', 1120, 760, '#933', [
    'Kuil Abu Terakhir menyimpan lonceng fajar pertama.',
    'Garis merah itu bukan tembok. Itu pagi yang kau seret.',
    'Selesaikan 36 titipan, lalu fajar sampai ke laut timur.']),
  V('Putri', 'Penganyam Bambu', 'bamboo', 580, 620, '#3a3', [
    'Gerbang Bambu Raksasa berderit menyapa angin.',
    'Air Terjun Sembunyi jernih sekali. Berenang? Tidak bisa!',
    'Panggung Angin tempat glider menari. Coba tekan F.']),
  V('Joko', 'Penjaga Air Terjun', 'bamboo', 980, 470, '#069', [
    'Kolam air terjun hanya untuk perahu layar kecil.',
    'Di timur garis, desaku masih tidur biru. Bangunkan kami!',
    'Tekan E untuk bicara. Aku punya banyak cerita.']),
  V('Ayu', 'Petani Padi Merah', 'rice', 560, 660, '#d22', [
    'Lumbung Padi Merah penuh kalau fajar sudah lewat sini.',
    'Teras Cermin Langit memantulkan langit merah muda.',
    'Kereta kuda kami cepat di jalan tanah. Naiklah, tekan F.']),
  V('Bagus', 'Penggali Sumur', 'rice', 920, 820, '#840', [
    'Sumur Seribu Bintang dalam sekali. Jangan jatuh!',
    'Setiap titipan selesai, muatan fajar mengisi lagi.',
    'Lihat penunjuk arah di atas: utara selalu ke atas.']),
  V('Nina', 'Kapten Perahu Layar', 'harbour', 720, 800, '#06c', [
    'Perahu layar di dermaga siap berangkat. Tekan F di dekatnya!',
    'Mercusuar Karang Merah menuntun kapal pulang.',
    'Di laut, hanya layar dan glider yang bisa lewat.']),
  V('Rudi', 'Penjual Ikan Pagi', 'harbour', 480, 480, '#c60', [
    'Pasar Ikan Pagi ramai kalau garis fajar sudah sampai.',
    'Ikan segar! Dibayar pakai koin titipan, boleh juga.',
    'Hujan di pelabuhan membuat layar makin kencang.']),
  V('Sari', 'Penunjuk Oasis', 'desert', 740, 660, '#ca0', [
    'Oasis Bulan Sabit airnya manis. Minum dulu, kawan.',
    'Kubur Raja Pasir jangan diganggu. Serius.',
    'Menara Angin Gurun tinggi: glider meluncur jauh dari sana.']),
  V('Eko', 'Penggembala Unta', 'desert', 1050, 480, '#960', [
    'Untaku takut serigala senja. Bawa fajar ke sini cepat!',
    'Gurun di barat garis berwarna emas. Indah, kan?',
    'Jejak kaki di pasir hilang ditiup angin. Ikuti rute merah.']),
  V('Tari', 'Arkeolog Reruntuhan', 'ruins', 660, 580, '#759', [
    'Kuil Matahari Terbenam dibangun sebelum ada peta.',
    'Perpustakaan Batu menyimpan atlas garis merah pertama.',
    'Menara Jam Retak masih berdentang tiap fajar lewat.']),
  V('Fajar', 'Penjaga Perpustakaan', 'ruins', 980, 620, '#537', [
    'Namaku Fajar, pekerjaanku menunggu fajar. Lucu, ya?',
    'Tekan N untuk suara. Bleep-bleep itu lonceng kecil.',
    '36 titipan, 18 warga, 9 distrik. Atlas ini lengkap!']),
  V('Maya', 'Nelayan Danau', 'lake', 660, 620, '#098', [
    'Pulau Kura-Kura bergerak pelan. Atau aku yang mengantuk?',
    'Perahu layar bisa masuk danau juga. Coba saja!',
    'Kuil Air Tenang paling indah saat garis merah tiba.']),
  V('Dimas', 'Pembuat Jembatan Akar', 'lake', 920, 700, '#275', [
    'Jembatan Akar Danau tumbuh sendiri, aku cuma mengarahkan.',
    'Di seberang danau ada keping fajar terakhir. Ambil!',
    'Kalau semua distrik bangun, kita pesta di dermaga.']),
];
