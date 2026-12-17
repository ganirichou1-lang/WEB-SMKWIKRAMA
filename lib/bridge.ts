/*
 * Aksi navigasi yang dipakai komponen React (menu, tombol jurusan).
 * Director mengisi fungsi aslinya setelah Lenis & ScrollTrigger siap;
 * sebelum itu dipakai cadangan sederhana di bawah.
 */
export const fallbackBridge = {
  scrollToId(id: string) {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  },
  goToMajor(index: number) {
    void index;
    fallbackBridge.scrollToId('jurusan');
  },
};

export const bridge = { ...fallbackBridge };
