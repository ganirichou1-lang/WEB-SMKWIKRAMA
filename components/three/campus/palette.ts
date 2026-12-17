/* Warna gedung SMK Wikrama Bogor, dicocokkan dari foto & video sekolah. */
export const PALETTE = {
  cream: '#F1E8BC',      // dinding kelas krem/kuning pucat
  lime: '#B9CF63',       // dinding lantai dasar hijau limau
  mint: '#D5E4A9',       // dinding menara tengah hijau pucat
  red: '#B5473D',        // dinding bata merah (gedung selatan)
  orange: '#EF8A22',     // balok tepi, kolom, railing
  orangeDeep: '#D7721B',
  maroon: '#7F2F2B',     // menara tangga & kusen gelap
  roof: '#A3402F',       // genteng tanah liat
  roofDark: '#8A3428',
  roofBrown: '#6C4A3A',  // atap datar cokelat
  slab: '#F4F1E8',       // pelat lantai / plafon
  white: '#F6F6F2',
  frame: '#5A3A27',      // kusen kayu cokelat
  door: '#7A5235',
  glass: '#2A383E',
  wood: '#5E3D29',
  black: '#1F2121',
  steps: '#A3382F',      // tangga keramik merah
  stoneDark: '#585955',
  water: '#4D9BD2',
  courtGreen: '#3F926A',
  courtTeal: '#2D7767',
  courtRed: '#C3493F',
  line: '#F2F2EC',
  paving: '#C7C9BE',
  pavingDark: '#B4B7AC',
  asphalt: '#50585D',
  grass: '#7BAE5E',
  soil: '#8A6446',
  soilDark: '#6A4C35',
  trunk: '#6B4C34',
  leaf1: '#3E8E4D',
  leaf2: '#5DAA58',
  leaf3: '#2E7743',
  umbrella: '#5BAE62',
  cloud: '#FFFFFF',
} as const;

export type WallColor = 'cream' | 'lime' | 'mint' | 'red';
