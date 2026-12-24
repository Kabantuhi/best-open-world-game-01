// 36 errands: one long playable chain that weaves through all 9 districts.
// Each errand names its giver (a villager), its destination (a landmark), a
// coin reward and one line of story. Arrive at the red beacon to complete it;
// the next errand lights up at once and the route ribbon re-draws itself.
import { LANDMARKS } from './world-data.js';
import { VILLAGERS } from './villagers.js';

// [title, giverIndex, landmarkIndex, rewardCoins, story]
const RAW = [
  ['Seret Fajar Pertama', 8, 12, 20, 'Bawa garis merah ke Lumbung Padi Merah.'],
  ['Cermin di Teras Sawah', 8, 13, 25, 'Periksa pantulan fajar di Teras Cermin Langit.'],
  ['Air Sumur Bintang', 9, 14, 25, 'Timba seember air dari Sumur Seribu Bintang.'],
  ['Anyaman untuk Gerbang', 6, 9, 30, 'Antar anyaman bambu ke Gerbang Raksasa.'],
  ['Dengar Air Terjun', 7, 10, 30, 'Catat bunyi Air Terjun Sembunyi.'],
  ['Tari di Panggung Angin', 6, 11, 35, 'Uji glider dari Panggung Angin.'],
  ['Sepatu untuk Penebang', 1, 4, 35, 'Antar sepatu salju ke Pondok Penebang.'],
  ['Salam Pohon Ibu', 2, 3, 40, 'Sampaikan salam ke Pohon Ibu Pinus.'],
  ['Batu Lumut Bersinar', 3, 5, 40, 'Lihat Lingkaran Batu Lumut menyala.'],
  ['Lonceng Menara Beku', 0, 0, 50, 'Bunyikan lonceng Menara Fajar Beku.'],
  ['Seberangi Jembatan Es', 1, 1, 45, 'Periksa retakan Jembatan Es.'],
  ['Doa Kuil Salju', 0, 2, 45, 'Nyalakan lilin di Kuil Salju Sunyi.'],
  ['Abu untuk Sawah', 4, 6, 55, 'Ambil sekarung abu dari bibir kawah.'],
  ['Jembatan Lava Kering', 4, 7, 50, 'Pastikan Jembatan Lava aman dilewati.'],
  ['Lonceng Abu Terakhir', 5, 8, 55, 'Dengarkan lonceng Kuil Abu Terakhir.'],
  ['Ikan untuk Pasar Pagi', 11, 17, 40, 'Bawa ikan segar ke Pasar Ikan Pagi.'],
  ['Layar Pertama', 10, 16, 50, 'Berlayar dari Dermaga Perahu Layar.'],
  ['Nyalakan Mercusuar', 10, 15, 70, 'Nyalakan Mercusuar Karang Merah.'],
  ['Air Oasis untuk Unta', 13, 18, 45, 'Isi kantong air di Oasis Bulan Sabit.'],
  ['Jangan Ganggu Raja Pasir', 12, 19, 50, 'Periksa segel Kubur Raja Pasir.'],
  ['Angin Menara Gurun', 12, 20, 55, 'Rasakan angin di Menara Angin Gurun.'],
  ['Bayangan Kuil Senja', 14, 21, 55, 'Ukur bayangan Kuil Matahari Terbenam.'],
  ['Atlas di Perpustakaan', 15, 22, 60, 'Baca atlas garis merah pertama.'],
  ['Jam yang Retak', 14, 23, 60, 'Dengar dentang Menara Jam Retak.'],
  ['Sapa Pulau Kura-Kura', 16, 24, 60, 'Berlayar menyapa Pulau Kura-Kura.'],
  ['Akar yang Tumbuh', 17, 25, 60, 'Arahkan akar Jembatan Akar Danau.'],
  ['Air Tenang Terakhir', 16, 26, 75, 'Bawa fajar ke Kuil Air Tenang.'],
  ['Padi untuk Pelabuhan', 8, 17, 65, 'Antar padi merah ke pasar pelabuhan.'],
  ['Bambu untuk Dermaga', 6, 16, 65, 'Antar bambu untuk perahu layar.'],
  ['Pinus untuk Mercusuar', 2, 15, 80, 'Antar kayu pinus ke mercusuar.'],
  ['Salju untuk Oasis', 1, 18, 80, 'Bawa es salju menyeberangi atlas.'],
  ['Abu untuk Perpustakaan', 5, 22, 85, 'Antar tinta abu ke perpustakaan.'],
  ['Bintang untuk Kuil Air', 9, 26, 90, 'Bawa air sumur bintang ke danau.'],
  ['Fajar di Puncak Beku', 0, 0, 100, 'Kembali ke menara saat fajar penuh.'],
  ['Fajar di Kawah Merah', 4, 6, 110, 'Berdiri di kawah saat garis tiba.'],
  ['Fajar Sampai ke Laut', 10, 15, 150, 'Selesaikan atlas: fajar di mercusuar.'],
];

export const QUESTS = RAW.map(([title, giver, target, reward, story], i) => ({
  n: i + 1, title, reward, story,
  giver: VILLAGERS[giver], target: LANDMARKS[target],
}));
