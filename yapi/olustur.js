#!/usr/bin/env node
/*
  Site sayfaları üretici — OneZeroThree Studio

  Kullanım:  node yapi/olustur.js

  Ne yapar:
  - index.html içindeki <style> bloğunu + yapi/ek.css'i assets/site.css olarak yazar
  - index.html'deki AYARLAR'dan (marka, WhatsApp, e-posta) iletişim bilgilerini okur
  - yapi/sayfalar/*.html dosyalarından alt sayfaları üretir (ör. web-sitesi/diyetisyen/index.html)
  - Ortak alt bilgiyi (footer) index.html dahil tüm sayfalara yazar
  - sitemap.xml'i yeniden oluşturur

  İletişim bilgisini değiştirdiğinizde index.html'deki AYARLAR'ı güncelleyip bu komutu tekrar çalıştırın.
*/
const fs = require("fs");
const path = require("path");

const KOK = path.resolve(__dirname, "..");
const SITE = "https://onezerothree.digital";
const oku = (p) => fs.readFileSync(path.join(KOK, p), "utf8");
const yaz = (p, icerik) => {
  const tam = path.join(KOK, p);
  fs.mkdirSync(path.dirname(tam), { recursive: true });
  fs.writeFileSync(tam, icerik, "utf8");
};
const kacis = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// --- Ayarlar index.html'den ---
let index = oku("index.html");
const ayar = (ad) => ((index.match(new RegExp(ad + ':\\s*"([^"]*)"')) || [])[1] || "");
const A = {
  marka: ayar("markaAdi"),
  slogan: ayar("slogan"),
  ad: ayar("adSoyad"),
  wa: ayar("whatsapp").replace(/\D/g, ""),
  eposta: ayar("eposta"),
};
const telGorunen = A.wa.length === 12 ? `0${A.wa.slice(2, 5)} ${A.wa.slice(5, 8)} ${A.wa.slice(8, 10)} ${A.wa.slice(10)}` : "+" + A.wa;
const waLink = (mesaj) => `https://wa.me/${A.wa}?text=${encodeURIComponent(mesaj)}`;

// --- Ortak stil ---
const stil = (index.match(/<style>([\s\S]*?)<\/style>/) || [])[1];
if (!stil) throw new Error("index.html içinde <style> bulunamadı");
yaz("assets/site.css", "/* Bu dosya yapi/olustur.js tarafından üretilir; index.html <style> + yapi/ek.css */\n" + stil + oku("yapi/ek.css"));

// --- Sayfaları oku ---
const sayfaKlasoru = path.join(KOK, "yapi", "sayfalar");
const sayfalar = fs
  .readdirSync(sayfaKlasoru)
  .filter((f) => f.endsWith(".html"))
  .map((f) => {
    const ham = fs.readFileSync(path.join(sayfaKlasoru, f), "utf8");
    const m = ham.match(/^<!--(\{[\s\S]*?\})-->\s*/);
    if (!m) throw new Error(`${f}: başta <!--{...}--> bilgi bloğu yok`);
    return { dosya: f, ...JSON.parse(m[1]), govde: ham.slice(m[0].length) };
  })
  .sort((a, b) => (a.sira ?? 99) - (b.sira ?? 99));

const sektorler = sayfalar.filter((s) => s.tur === "sektor");
const yazilar = sayfalar.filter((s) => s.tur === "yazi").sort((a, b) => String(b.yayin).localeCompare(String(a.yayin)));
const url = (s) => `${SITE}/${s.yol}/`;
const tarihTR = (iso) => new Date(iso + "T12:00:00").toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" });

// --- Ortak alt bilgi ---
const altBilgi = `<footer class="alt">
  <div class="wrap alt-izgara">
    <div class="alt-marka">
      <b>${kacis(A.marka)}</b>
      <span>${kacis(A.slogan)} · ${kacis(A.ad)}</span>
      <span>Web sitesi kurulumu, sosyal medya yönetimi ve SEO</span>
      <a href="${kacis(waLink("Merhaba, hizmetleriniz hakkında bilgi almak istiyorum."))}" target="_blank" rel="noopener">WhatsApp: ${telGorunen}</a>
      ${A.eposta ? `<a href="mailto:${kacis(A.eposta)}">${kacis(A.eposta)}</a>` : ""}
    </div>
    <nav aria-label="Sektörler"><b>Sektörlere göre web sitesi</b>
${sektorler.map((s) => `      <a href="/${s.yol}/">${kacis(s.menuAdi || s.h1)}</a>`).join("\n")}
    </nav>
    <nav aria-label="Rehber"><b>Rehber</b>
${yazilar.map((s) => `      <a href="/${s.yol}/">${kacis(s.menuAdi || s.h1)}</a>`).join("\n")}
      <a href="/rehber/">Tüm yazılar</a>
    </nav>
    <nav aria-label="Site"><b>Site</b>
      <a href="/#hizmetler">Hizmetler</a>
      <a href="/#fiyatlar">Fiyatlar</a>
      <a href="/#ornekler">Örnek tasarımlar</a>
      <a href="/#iletisim">İletişim</a>
    </nav>
  </div>
  <div class="wrap alt-son"><span>© ${new Date().getFullYear()} ${kacis(A.marka)}</span><span>onezerothree.digital</span></div>
</footer>`;

// index.html'e alt bilgiyi yaz
if (!/<!--ALTBILGI-->[\s\S]*<!--\/ALTBILGI-->/.test(index)) throw new Error("index.html içinde <!--ALTBILGI--> işaretleri yok");
index = index.replace(/<!--ALTBILGI-->[\s\S]*<!--\/ALTBILGI-->/, `<!--ALTBILGI-->\n${altBilgi}\n<!--/ALTBILGI-->`);
fs.writeFileSync(path.join(KOK, "index.html"), index, "utf8");

// --- Şablon ---
const sablon = oku("yapi/sablon-sayfa.html");

function yerTutucular(metin) {
  return metin
    .replace(/\{\{wa\|([^}]+)\}\}/g, (_, mesaj) => kacis(waLink(mesaj.trim())))
    .replace(/\{\{telefon\}\}/g, telGorunen)
    .replace(/\{\{eposta\}\}/g, kacis(A.eposta))
    .replace(/\{\{rehberListesi\}\}/g, () =>
      yazilar
        .map(
          (y) => `  <a class="rehber-kart" href="/${y.yol}/"><h2>${kacis(y.h1)}</h2><p>${kacis(y.ozet || y.aciklama)}</p><span>Yazıyı oku →</span></a>`
        )
        .join("\n")
    )
    .replace(/\{\{sektorListesi\}\}/g, () =>
      sektorler
        .map(
          (s) => `  <a class="rehber-kart" href="/${s.yol}/"><h2>${kacis(s.h1)}</h2><p>${kacis(s.ozet || s.aciklama)}</p><span>Sayfaya git →</span></a>`
        )
        .join("\n")
    );
}

for (const s of sayfalar) {
  const yolParcalari = [{ ad: "Ana sayfa", url: `${SITE}/` }];
  if (s.ust) yolParcalari.push({ ad: s.ust.ad, url: `${SITE}/${s.ust.yol}/` });
  yolParcalari.push({ ad: s.h1, url: url(s) });

  const ld = [
    {
      "@type": "BreadcrumbList",
      itemListElement: yolParcalari.map((p, i) => ({ "@type": "ListItem", position: i + 1, name: p.ad, item: p.url })),
    },
  ];
  if (s.tur === "yazi") {
    ld.push({
      "@type": "Article",
      headline: s.h1,
      description: s.aciklama,
      datePublished: s.yayin,
      dateModified: s.guncelleme || s.yayin,
      inLanguage: "tr-TR",
      mainEntityOfPage: url(s),
      image: `${SITE}/og-image.png`,
      author: { "@type": "Person", name: A.ad },
      publisher: { "@id": `${SITE}/#isletme` },
    });
  }
  const jsonld = JSON.stringify({ "@context": "https://schema.org", "@graph": ld }, null, 2);

  const yolHtml = `<ol class="yol" aria-label="Sayfa yolu">${yolParcalari
    .map((p, i) => (i === yolParcalari.length - 1 ? `<li aria-current="page">${kacis(p.ad)}</li>` : `<li><a href="${p.url.replace(SITE, "")}">${kacis(p.ad)}</a></li>`))
    .join("")}</ol>`;

  const metaSatir = s.tur === "yazi" ? `<p class="meta">${kacis(A.ad)} · ${tarihTR(s.yayin)}</p>` : "";

  const html = sablon
    .replace(/\{\{baslik\}\}/g, kacis(s.baslik))
    .replace(/\{\{aciklama\}\}/g, kacis(s.aciklama))
    .replace(/\{\{kanonik\}\}/g, url(s))
    .replace(/\{\{ogTur\}\}/g, s.tur === "yazi" ? "article" : "website")
    .replace(/\{\{jsonld\}\}/g, jsonld.replace(/<\//g, "<\\/"))
    .replace(/\{\{marka\}\}/g, kacis(A.marka))
    .replace(/\{\{slogan\}\}/g, kacis(A.slogan))
    .replace(/\{\{altBilgi\}\}/g, altBilgi)
    .replace(/\{\{ctaBaslik\}\}/g, kacis(s.ctaBaslik || "İşletmenize özel ana sayfa taslağını 48 saatte ücretsiz hazırlıyorum"))
    .replace(/\{\{ctaMetin\}\}/g, kacis(s.ctaMetin || "Beğenmezseniz hiçbir yükümlülüğünüz yok. WhatsApp'tan yazmanız yeterli."))
    .replace(/\{\{ctaWa\}\}/g, kacis(waLink(s.waMesaj || "Merhaba, işletmem için 48 saatte hazırladığınız ücretsiz ana sayfa taslağını görmek istiyorum.")))
    .replace(/\{\{icerik\}\}/g, () => yerTutucular(s.govde).replace(/\{\{yol\}\}/g, yolHtml).replace(/\{\{meta\}\}/g, metaSatir));

  const kalan = html.match(/\{\{[^}]+\}\}/);
  if (kalan) throw new Error(`${s.dosya}: çözülmemiş yer tutucu ${kalan[0]}`);
  yaz(`${s.yol}/index.html`, html);
  console.log("✓", `/${s.yol}/`);
}

// --- Site haritası ---
const bugun = new Date().toISOString().slice(0, 10);
const adresler = [{ loc: `${SITE}/`, lastmod: bugun }, ...sayfalar.map((s) => ({ loc: url(s), lastmod: s.guncelleme || s.yayin || bugun }))];
yaz(
  "sitemap.xml",
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${adresler
    .map((a) => `  <url>\n    <loc>${a.loc}</loc>\n    <lastmod>${a.lastmod}</lastmod>\n  </url>`)
    .join("\n")}\n</urlset>\n`
);
console.log("✓ assets/site.css, index.html alt bilgisi, sitemap.xml (" + adresler.length + " adres)");
