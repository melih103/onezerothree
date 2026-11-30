#!/usr/bin/env node
/*
  Ana sayfa taslağı üretici — OneZeroThree Studio

  Kullanım:
    node taslaklar/olustur.js                 -> musteriler/ klasöründeki tüm işletmeler
    node taslaklar/olustur.js ornek-diyetisyen -> yalnızca musteriler/ornek-diyetisyen.json

  Çıktı: taslak/<dosya-adi>/index.html  (yayında: https://onezerothree.digital/taslak/<dosya-adi>/)
*/
const fs = require("fs");
const path = require("path");

const KOK = path.resolve(__dirname, "..");
const SABLON = fs.readFileSync(path.join(__dirname, "sablon.html"), "utf8");
const SEKTORLER = JSON.parse(fs.readFileSync(path.join(__dirname, "sektorler.json"), "utf8"));
const MUSTERI_KLASORU = path.join(__dirname, "musteriler");
const CIKTI_KLASORU = path.join(KOK, "taslak");

// Stüdyonun WhatsApp numarası sitenin ayar alanından okunur (tek kaynak).
const siteHtml = fs.readFileSync(path.join(KOK, "index.html"), "utf8");
const STUDYO_WA = ((siteHtml.match(/whatsapp:\s*"([^"]+)"/) || [])[1] || "").replace(/\D/g, "");

const kacis = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const rakam = (s) => String(s ?? "").replace(/\D/g, "");

function telefonNormalize(t) {
  let d = rakam(t);
  if (d.startsWith("0")) d = "90" + d.slice(1);
  if (d.length === 10) d = "90" + d;
  return d;
}
function telefonGorunen(d) {
  if (d.length === 12 && d.startsWith("90")) return `0${d.slice(2, 5)} ${d.slice(5, 8)} ${d.slice(8, 10)} ${d.slice(10)}`;
  return "+" + d;
}
function basHarfler(ad) {
  const kelimeler = ad.split(/\s+/).filter((k) => k && !/\.$/.test(k) && !/^(SMMM|YMM|Dr|Av|Dyt|Uzm)$/i.test(k));
  return kelimeler.slice(0, 2).map((k) => k[0].toLocaleUpperCase("tr")).join("") || ad[0].toLocaleUpperCase("tr");
}
function waLink(numara, mesaj) {
  return `https://wa.me/${numara}?text=${encodeURIComponent(mesaj)}`;
}

function taslakUret(dosyaAdi) {
  const veri = JSON.parse(fs.readFileSync(path.join(MUSTERI_KLASORU, dosyaAdi + ".json"), "utf8"));
  const sektorAdi = veri.sektor && SEKTORLER[veri.sektor] ? veri.sektor : "genel";
  const s = SEKTORLER[sektorAdi];
  const eksik = ["ad", "telefon", "ilce", "adres"].filter((k) => !veri[k]);
  if (eksik.length) throw new Error(`${dosyaAdi}.json içinde eksik alan: ${eksik.join(", ")}`);

  const tel = telefonNormalize(veri.telefon);
  const wa = telefonNormalize(veri.whatsapp || veri.telefon);
  const sehir = veri.sehir || "İstanbul";
  const cta = veri.cta || s.cta;
  const ctaHref = cta === "ara" ? `tel:+${tel}` : waLink(wa, veri.waMesaji || "Merhaba, bilgi almak istiyorum.");
  const hizmetler = veri.hizmetler && veri.hizmetler.length ? veri.hizmetler : s.hizmetler;
  const adimlar = veri.adimlar && veri.adimlar.length ? veri.adimlar : s.adimlar;

  const degerler = {
    ...s.renkler,
    fontBaslik: s.fontlar.baslik,
    fontGovde: s.fontlar.govde,
    baslikYedek: /serif|fraunces|garamond|playfair/i.test(s.fontlar.baslik) && !/sans/i.test(s.fontlar.baslik)
      ? 'Georgia, "Times New Roman", serif'
      : '"Segoe UI", system-ui, sans-serif',
    fontLink: s.fontlar.link,
    ad: kacis(veri.ad),
    unvan: kacis(veri.unvan || s.etiket),
    ilce: kacis(veri.ilce),
    sehir: kacis(sehir),
    adres: kacis(`${veri.adres}, ${veri.ilce}/${sehir}`),
    haritaSorgu: encodeURIComponent(`${veri.adres}, ${veri.ilce}, ${sehir}`),
    calismaSaatleri: kacis(veri.calismaSaatleri || "Çalışma saatleri eklenecek"),
    heroBaslik: kacis(veri.heroBaslik || s.heroBaslik),
    heroMetin: kacis(veri.heroMetin || s.heroMetin),
    hizmetBaslik: kacis(veri.hizmetBaslik || s.hizmetBaslik),
    hizmetAltBaslik: kacis(veri.hizmetAltBaslik || (sektorAdi === "diyetisyen" ? "Nasıl yardımcı oluyorum?" : "Neler yapıyoruz?")),
    hakkinda: kacis(veri.hakkinda || s.hakkinda),
    ctaMetni: kacis(veri.ctaMetni || s.ctaMetni),
    ctaKisa: cta === "ara" ? "Ara" : "WhatsApp",
    ctaHref: kacis(ctaHref),
    ctaHedef: cta === "ara" ? "" : 'target="_blank" rel="noopener"',
    telHref: `tel:+${tel}`,
    waHref: kacis(waLink(wa, "Merhaba, bilgi almak istiyorum.")),
    telefonGorunen: telefonGorunen(tel),
    basHarfler: kacis(veri.basHarfler || basHarfler(veri.ad)),
    studioWa: kacis(waLink(STUDYO_WA, `Merhaba, ${veri.ad} için hazırladığınız ana sayfa taslağını gördüm.`)),
    yil: String(new Date().getFullYear()),
    epostaSatiri: veri.eposta
      ? `<li><span class="ik" aria-hidden="true">@</span><div><span>E-posta</span><a href="mailto:${kacis(veri.eposta)}">${kacis(veri.eposta)}</a></div></li>`
      : "",
    hizmetlerHtml: hizmetler
      .map((h) => `        <article class="hizmet"><h3>${kacis(h.ad)}</h3><p>${kacis(h.aciklama)}</p></article>`)
      .join("\n"),
    adimlarHtml: adimlar.map((a) => `        <li>${kacis(a)}</li>`).join("\n"),
  };

  const html = SABLON.replace(/\{\{(\w+)\}\}/g, (_, k) => {
    if (!(k in degerler)) throw new Error(`Şablonda tanımsız alan: {{${k}}}`);
    return degerler[k];
  });

  const hedef = path.join(CIKTI_KLASORU, dosyaAdi);
  fs.mkdirSync(hedef, { recursive: true });
  fs.writeFileSync(path.join(hedef, "index.html"), html, "utf8");
  return `https://onezerothree.digital/taslak/${dosyaAdi}/`;
}

const istenen = process.argv.slice(2);
const liste = istenen.length
  ? istenen
  : fs.readdirSync(MUSTERI_KLASORU).filter((f) => f.endsWith(".json")).map((f) => f.replace(/\.json$/, ""));

let hata = false;
for (const ad of liste) {
  try {
    console.log("✓", ad, "→", taslakUret(ad));
  } catch (e) {
    hata = true;
    console.error("✗", ad, "-", e.message);
  }
}
process.exit(hata ? 1 : 0);
