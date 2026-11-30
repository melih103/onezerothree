# 48 saatte ücretsiz taslak: nasıl hazırlanır?

Bir işletme taslak istediğinde 15–30 dakikada hazır bir ana sayfa önizlemesi üretirsiniz.

## 1. İşletmenin bilgilerini toplayın

WhatsApp'tan şunları isteyin (ya da Google Haritalar kaydından alın):

- İşletme adı ve unvanı (ör. "Dyt. Ayşe Yılmaz", "Diyetisyen")
- Telefon ve varsa farklı bir WhatsApp numarası
- İlçe ve açık adres
- Çalışma saatleri
- Sunduğu 3–4 hizmet (isterse kısa açıklamalarıyla)
- İsterse kısa bir "hakkında" metni ve e-posta adresi

Bilmediğiniz bir bilgiyi uydurmayın. Hizmetler ve hakkında metni boş kalırsa sektöre uygun genel metin kullanılır; çalışma saatleri boşsa "Çalışma saatleri eklenecek" yazar.

## 2. Müşteri dosyasını oluşturun

`taslaklar/musteriler/` klasöründe bir örneği kopyalayıp adını değiştirin. Dosya adı taslağın adresi olur; Türkçe karakter ve boşluk kullanmayın.

Örnek: `taslaklar/musteriler/ayse-yilmaz-diyetisyen.json`

```json
{
  "sektor": "diyetisyen",
  "ad": "Dyt. Ayşe Yılmaz",
  "unvan": "Diyetisyen",
  "telefon": "0532 123 45 67",
  "ilce": "Kadıköy",
  "adres": "Caferağa Mah. Moda Cad. No:10",
  "calismaSaatleri": "Hafta içi 10:00–19:00",
  "hizmetler": [
    { "ad": "Kişiye özel beslenme programı", "aciklama": "..." },
    { "ad": "Online danışmanlık", "aciklama": "..." }
  ],
  "hakkinda": "..."
}
```

**Sektörler:** `klinik`, `diyetisyen`, `avukat`, `mali-musavir`, `genel` (diğer tüm işletmeler).

**İsteğe bağlı alanlar:** `whatsapp`, `eposta`, `sehir` (varsayılan İstanbul), `heroBaslik`, `heroMetin`, `ctaMetni`, `cta` (`"ara"` veya `"whatsapp"`), `adimlar`, `hizmetBaslik`.

## 3. Taslağı üretin ve yayınlayın

```powershell
node taslaklar/olustur.js ayse-yilmaz-diyetisyen
```

```powershell
git add taslak taslaklar; git commit -m "Taslak: Ayşe Yılmaz"; git push
```

Bir iki dakika sonra taslak şu adreste açılır:
`https://onezerothree.digital/taslak/ayse-yilmaz-diyetisyen/`

Taslak sayfaları Google'a kapalıdır (`noindex` ve robots.txt). Sayfanın üstündeki bant, işletmenin bunun bir taslak olduğunu anlamasını ve beğenirse size tek dokunuşla WhatsApp'tan yazmasını sağlar.

## 4. Sektör kuralları

- **Avukatlar:** Avukatlık mesleğinde reklam yasağı var. Sitede yalnızca bilgilendirici içerik olsun: "en iyi", "kesin kazanırız", başarı oranı, müvekkil yorumu veya ücret bilgisi eklemeyin.
- **Klinik ve diyetisyenler:** Sağlık hizmetlerinin tanıtımında da kısıtlamalar var. "Kesin sonuç", "garantili kilo kaybı", önce/sonra fotoğrafı veya hasta yorumu eklemeyin.
- Hiçbir sektörde uydurma yorum, istatistik veya referans kullanmayın.

Bu notlar genel bilgidir; işletme sahibi kendi meslek kuruluşunun kurallarını en iyi bilen kişidir, şüpheli bir metinde ona danışın.
