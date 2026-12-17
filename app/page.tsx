import type { CSSProperties } from 'react';
import Director from '@/components/Director';
import MajorsIndex from '@/components/MajorsIndex';
import Nav from '@/components/Nav';
import SceneLayer from '@/components/SceneLayer';
import { MaskWords, SplitChars, Words } from '@/components/Split';
import { MAJORS, TIMELINE } from '@/lib/content';

export default function Home() {
  return (
    <>
      <noscript>
        <style>{`.loader{display:none!important}body.is-loading{overflow:auto!important}.major{visibility:visible!important;position:relative}`}</style>
      </noscript>
      <a className="skip-link" href="#sejarah">
        Lewati ke sejarah
      </a>

      {/* Layar pembuka */}
      <div className="loader" aria-hidden="true">
        <div className="loader__inner">
          <div className="loader__count">
            <span id="loaderNum">0</span>%
          </div>
          <p className="loader__line">Menyiapkan gedung Wikrama</p>
          <div className="loader__bar">
            <span />
          </div>
        </div>
      </div>

      <Nav />

      {/* Lapisan latar: langit, judul raksasa di belakang gedung, kanvas 3D, tirai gelap */}
      <div className="sky" aria-hidden="true" />
      <div className="backdrop-title" aria-hidden="true">
        <SplitChars text="Wikrama" />
      </div>
      <SceneLayer />
      <div className="veil" aria-hidden="true" />

      <main>
        <section className="hero" id="top" tabIndex={-1}>
          <div className="hero__copy">
            <h1 className="hero__title">SMK Wikrama Bogor</h1>
            <p className="hero__lead">
              Tumbuh dari sebuah gudang KUD pada 1996, kini sekolah kejuruan dengan tujuh jurusan di Jalan Raya Wangun,
              Bogor.
            </p>
          </div>
          <div className="hero__cue" aria-hidden="true">
            <span className="hero__cue-line" />
            Gulir untuk mulai
          </div>
        </section>

        <section className="intro" id="sejarah" tabIndex={-1}>
          <div className="panel intro__panel">
            <h2 className="reveal-lines">
              <MaskWords text="Semua berawal dari sebuah gudang." />
            </h2>
            <p>
              Pada 1996, Ir. Itasia Dina Sulvianti dan Dr. H. RP Agus Lelana mendirikan SMK Wikrama Bogor di bawah
              naungan Yayasan Prawitama. Kelas pertamanya menempati bekas gudang KUD, dengan satu jurusan, Sekretaris,
              dan 34 siswa.
            </p>
            <p>
              Sejak awal, sekolah ini dirancang untuk membentuk siswa yang berakhlak mulia serta cakap berbahasa Inggris
              dan memakai komputer.
            </p>
            <dl className="facts">
              <div>
                <dt>34</dt>
                <dd>siswa di angkatan pertama</dd>
              </div>
              <div>
                <dt>±5.000 m²</dt>
                <dd>lahan kampus Raya Wangun sejak 2001</dd>
              </div>
              <div>
                <dt>7</dt>
                <dd>jurusan yang dibuka hari ini</dd>
              </div>
            </dl>
          </div>
        </section>

        <section className="timeline" id="perjalanan" tabIndex={-1}>
          <div className="timeline__head">
            <h2>Tiga puluh tahun dalam satu kampus</h2>
            <p>Gulir terus. Gedung di belakang ikut tumbuh mengikuti tahunnya.</p>
          </div>
          <ol className="timeline__track">
            {TIMELINE.map(item => (
              <li className="tl-card" data-year={item.year} key={item.year}>
                <span className="tl-card__year">{item.year}</span>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </li>
            ))}
          </ol>
          <div className="timeline__rail" aria-hidden="true">
            <span className="timeline__progress" />
          </div>
        </section>

        <section className="motto" aria-label="Motto">
          <div className="motto__sticky">
            <blockquote className="motto__text">
              <Words text="Ilmu yang amaliah, amal yang ilmiah, akhlakul karimah." />
            </blockquote>
            <p className="motto__note">Motto yang dipegang Wikrama sejak 1996.</p>
          </div>
        </section>

        <section className="majors" id="jurusan" tabIndex={-1}>
          <div className="majors__pin">
            <div className="panel majors__panel">
              <div className="majors__head">
                <h2>Tujuh jurusan, satu kampus</h2>
                <p>
                  Gulir untuk berpindah jurusan, atau pilih langsung di bawah. Jendela gedung menyala dengan warna
                  jurusan yang sedang dibuka.
                </p>
              </div>

              <div className="majors__stage">
                {MAJORS.map(m => (
                  <article className="major" key={m.abbr} style={{ '--c': m.color } as CSSProperties}>
                    <p className="major__abbr">
                      <SplitChars text={m.abbr} />
                    </p>
                    <h3 className="major__name">{m.name}</h3>
                    <p className="major__desc">{m.desc}</p>
                    <div className="major__cols">
                      <div>
                        <h4>Yang dipelajari</h4>
                        <ul>
                          {m.learn.map(x => (
                            <li key={x}>{x}</li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <h4>Arah karier</h4>
                        <ul>
                          {m.career.map(x => (
                            <li key={x}>{x}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </article>
                ))}
              </div>

              <MajorsIndex />
            </div>
          </div>
        </section>

        <section className="dive" aria-hidden="true">
          <p className="dive__text">Selamat datang di Wikrama.</p>
        </section>

        <section className="visit" id="kunjungi" tabIndex={-1}>
          <h2>Datang langsung ke Raya Wangun.</h2>
          <div className="visit__grid">
            <div>
              <h3>Alamat</h3>
              <p>Jl. Raya Wangun, Kelurahan Sindangsari, Bogor Timur, Kota Bogor 16720</p>
            </div>
            <div>
              <h3>Telepon</h3>
              <p>
                <a href="tel:02518242411">0251-8242411</a>
              </p>
            </div>
            <div>
              <h3>Yayasan</h3>
              <p>Di bawah naungan Yayasan Prawitama sejak 1996.</p>
            </div>
          </div>
          <div className="visit__actions">
            <a className="btn" href="https://www.google.com/maps?q=-6.645192,106.843879" target="_blank" rel="noopener">
              Buka di Google Maps
            </a>
            <a className="btn btn--ghost" href="https://smkwikrama.sch.id" target="_blank" rel="noopener">
              Kunjungi situs resmi
            </a>
          </div>
        </section>

        <footer className="footer">
          <p>
            Situs ini proyek mandiri, bukan situs resmi SMK Wikrama Bogor. Model 3D kampus disusun dari foto dan video
            tur sekolah, jadi tetap sebuah tafsiran, bukan gambar kerja arsitektur. Urutan munculnya gedung pada
            linimasa hanyalah ilustrasi pertumbuhan sekolah, bukan tahun pembangunan sebenarnya. Data sejarah dari
            smkwikrama.sch.id.
          </p>
        </footer>
      </main>

      <Director />
    </>
  );
}
