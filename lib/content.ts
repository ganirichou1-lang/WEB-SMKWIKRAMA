/* Isi situs: linimasa sejarah dan tujuh jurusan SMK Wikrama Bogor.
   Sumber sejarah: smkwikrama.sch.id (halaman sejarah sekolah). */

export type TimelineItem = { year: number; title: string; text: string };

export const TIMELINE: TimelineItem[] = [
  {
    year: 1996,
    title: 'Kelas pertama di bekas gudang KUD',
    text: 'Wikrama berdiri di bawah Yayasan Prawitama. Jurusan pertamanya Sekretaris, dengan 34 siswa.',
  },
  {
    year: 1997,
    title: 'Tiga pegangan',
    text: 'Sekolah dirancang berakhlak mulia, berbasis bahasa Inggris, dan berbasis komputer.',
  },
  {
    year: 1998,
    title: 'Garasi jadi ruang kelas',
    text: 'Siswa baru melonjak menjadi 120 orang. Wikrama menyewa Villa Andhika dan memakai garasinya sebagai kelas.',
  },
  {
    year: 1999,
    title: 'Moving class',
    text: 'Siswa mulai berpindah ke ruang mata pelajaran, tidak lagi menetap di satu kelas.',
  },
  {
    year: 2001,
    title: 'Pindah ke Raya Wangun',
    text: 'Secara bertahap sekolah pindah ke gedung baru di lahan sekitar 5.000 m², Kelurahan Sindangsari, Bogor Timur.',
  },
  {
    year: 2002,
    title: 'Akreditasi melompat',
    text: 'Status sekolah naik langsung dari terdaftar menjadi disamakan.',
  },
  {
    year: 2003,
    title: 'Program TIK dibuka',
    text: 'Program Teknik Informatika dan Komunikasi mulai menerima siswa.',
  },
  {
    year: 2004,
    title: 'Sekolah model kecakapan hidup',
    text: 'Wikrama ditunjuk sebagai sekolah model bidang kecakapan hidup. Bursa kerja khususnya dipercaya Kemenaker RI.',
  },
  {
    year: 2005,
    title: 'Tempat uji kompetensi',
    text: 'Menjadi tempat uji kompetensi LSP-APSI dan menjuarai Go Green School Competition.',
  },
  {
    year: 2011,
    title: 'Multimedia dan sekolah saudara',
    text: 'Program Multimedia dibuka. SMK Wikrama 1 Jepara dan SMK Wikrama 1 Garut berdiri.',
  },
  {
    year: 2012,
    title: 'Adiwiyata Mandiri',
    text: 'Penghargaan sekolah berbudaya lingkungan ini diserahkan langsung oleh Presiden Susilo Bambang Yudhoyono.',
  },
  {
    year: 2013,
    title: 'Bermitra dengan GIZ',
    text: 'Bekerja sama dengan GIZ dari Jerman, membuka SMK Wikrama 1 Bekasi, dan menjadi SMK berprestasi tingkat nasional.',
  },
  {
    year: 2015,
    title: 'Bergabung dengan jaringan UNESCO',
    text: 'Menjadi LSP untuk paket Multimedia dan anggota ASPnet, jaringan sekolah UNESCO.',
  },
  {
    year: 2016,
    title: 'Juara hackathon Google',
    text: 'Tim paket RPL meraih Juara I Hackathon Google Developer.',
  },
  {
    year: 2021,
    title: 'SMK Pusat Keunggulan',
    text: "Terpilih sebagai pelaksana Program SMK Pusat Keunggulan dan bergabung dengan SEAMEO School's Network.",
  },
  {
    year: 2022,
    title: 'Terbaik di keamanan siber',
    text: 'Dinilai SMK PK terbaik dalam program keamanan siber Mastercard Academy.',
  },
];

export type Major = {
  abbr: string;
  name: string;
  /** Warna teks (kontras cukup di atas panel terang). */
  color: string;
  /** Warna jendela gedung yang menyala. */
  glow: string;
  desc: string;
  learn: string[];
  career: string[];
};

export const MAJORS: Major[] = [
  {
    abbr: 'PPLG',
    name: 'Pengembangan Perangkat Lunak dan Gim',
    color: '#2F5BD3',
    glow: '#5B8CFF',
    desc: 'Membuat perangkat lunak dari ide sampai siap dipakai: aplikasi web, aplikasi mobile, dan gim. Tim dari jurusan ini, saat masih bernama RPL, menjuarai Hackathon Google Developer pada 2016.',
    learn: ['Pemrograman web dan mobile', 'Basis data', 'Desain antarmuka (UI/UX)', 'Pengembangan gim'],
    career: ['Web developer', 'Mobile developer', 'Game developer', 'Software tester'],
  },
  {
    abbr: 'TJKT',
    name: 'Teknik Jaringan Komputer dan Telekomunikasi',
    color: '#0E7F76',
    glow: '#2ED3C2',
    desc: 'Merancang, memasang, dan merawat jaringan, dari kabel dan fiber optik sampai server dan keamanan siber. Pada 2022 Wikrama dinilai SMK PK terbaik di program keamanan siber Mastercard Academy.',
    learn: ['Instalasi jaringan dan fiber optik', 'Administrasi server', 'Keamanan siber', 'Telekomunikasi nirkabel'],
    career: ['Teknisi jaringan', 'Network administrator', 'Analis keamanan siber', 'Teknisi telekomunikasi'],
  },
  {
    abbr: 'DKV',
    name: 'Desain Komunikasi Visual',
    color: '#B8336A',
    glow: '#FF5C9D',
    desc: 'Mengolah pesan menjadi gambar, video, dan identitas visual yang mudah dipahami. Bidang ini meneruskan program Multimedia yang dibuka Wikrama pada 2011.',
    learn: ['Desain grafis dan tipografi', 'Fotografi dan videografi', 'Animasi', 'Branding'],
    career: ['Desainer grafis', 'Ilustrator', 'Editor video', 'Content creator'],
  },
  {
    abbr: 'MPLB',
    name: 'Manajemen Perkantoran dan Layanan Bisnis',
    color: '#8A6100',
    glow: '#FFC23D',
    desc: 'Mengelola pekerjaan kantor yang membuat organisasi berjalan rapi: surat-menyurat, arsip, agenda, dan pelayanan. Bidang ini berakar dari Sekretaris, jurusan pertama Wikrama pada 1996.',
    learn: ['Korespondensi dan kearsipan', 'Aplikasi perkantoran', 'Layanan pelanggan', 'Pengelolaan agenda dan rapat'],
    career: ['Staf administrasi', 'Sekretaris', 'Resepsionis', 'Customer service'],
  },
  {
    abbr: 'PMN',
    name: 'Pemasaran',
    color: '#B4501A',
    glow: '#FF8A3D',
    desc: 'Memahami cara produk sampai ke tangan pembeli, di toko maupun lewat internet. Siswa belajar menjual, mempromosikan, dan mengelola toko daring.',
    learn: ['Digital marketing', 'Penjualan dan negosiasi', 'Pengelolaan toko daring', 'Riset pasar'],
    career: ['Digital marketer', 'Sales executive', 'Admin e-commerce', 'Wirausaha'],
  },
  {
    abbr: 'Kuliner',
    name: 'Kuliner',
    color: '#A8352A',
    glow: '#FF5A45',
    desc: 'Mengolah bahan menjadi hidangan yang aman, lezat, dan layak jual, dari persiapan di dapur sampai penyajian di meja.',
    learn: ['Masakan Indonesia dan kontinental', 'Pastry dan bakery', 'Higiene dan sanitasi', 'Manajemen dapur'],
    career: ['Cook', 'Pastry chef', 'Staf katering', 'Wirausaha kuliner'],
  },
  {
    abbr: 'Perhotelan',
    name: 'Perhotelan',
    color: '#5B43B8',
    glow: '#A68BFF',
    desc: 'Melayani tamu dengan standar industri hospitality, dari meja depan sampai kamar dan restoran.',
    learn: ['Front office', 'Housekeeping', 'Layanan makanan dan minuman', 'Bahasa Inggris pelayanan'],
    career: ['Front office agent', 'Room attendant', 'Waiter dan waitress', 'Guest relation officer'],
  },
];
