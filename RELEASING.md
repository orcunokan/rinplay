# RinPlay sürümü yayımlama

Sürüm numarasının tek kaynağı [VERSION](VERSION) dosyasıdır. Etiket bu numaranın başına `v` eklenerek oluşturulur. Oyundaki `v1 R01` ise bir planı ve adımını belirtir. RinPlay güncellendiğinde oyun planları yeniden numaralandırılmaz.

## Sürümü hazırla

1. Her anlamlı değişikliği kısa bir Türkçe commit özetiyle kaydet ve kendi dalına push et. Kullanıcıya etkisini [CHANGELOG.md](CHANGELOG.md) içindeki **Yayımlanmamış** bölümüne yaz. [Katkı rehberindeki](CONTRIBUTING.md) inceleme adımlarını izle.
2. [Anlamsal Sürümleme](https://semver.org/lang/tr/) esaslarını kullan. RinPlay'in `0.x` döneminde uyumlu hata düzeltmeleri için son sayıyı, yeni özellikler ve uyumsuz değişiklikler için ortadaki sayıyı artır. Uyumsuzlukları ve geçiş adımlarını açıkça belirt.
3. [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) düzeninde değişiklikleri sürüm ve tarih başlığı altına taşı. Yeni katkılar için **Yayımlanmamış** başlığını koru. README’de iki dilde sürüm ve indirme bağlantılarını, örnek komutları ve GitHub About açıklamasını kontrol et. Sürüm değişikliklerini inceleyip `main` dalına birleştir.

## Test et ve paketle

Yayımlanacak commit'in temiz bir kopyasında, kaynak kökünde Node.js 24 ile çalıştır.

```sh
node --test
node tools/benchmark.mjs
node tools/paket.mjs
```

Başarısız test varsa dur. Atlanan testleri ve [hız ölçümünün](PERFORMANCE.md) koşullarını sürüm notuna yaz. `dist/` altında `RinPlay-0.3.0.zip` ve `RinPlay-0.3.0.zip.sha256` oluşur. ZIP'i boş bir klasörde ve örnek bir mevcut oyunda dene. Özel proje kayıtları, yedekler veya anahtarlar varsa yayımlama.

Paketleyici aynı isimde farklı içerik bulursa durur. Deneme için temiz bir dizin kullan. Yayımlanmış paketi veya etiketi değiştirme. İçerik değiştiyse yeni sürüm çıkar.

## Etiketle ve doğrula

Yayın yetkin varsa test edilen commit'in uzak `main` ile eşleştiğini doğrula. Örnekteki numarayı `VERSION` ile eşleştir.

```sh
git tag -a v0.3.0 -m "RinPlay 0.3.0 sürümünü yayımla"
git push origin v0.3.0
```

[GitHub Releases](https://github.com/orcunokan/rinplay/releases) sayfasında bu etiketi seç. Türkçe sürüm notunu ekle. ZIP ile `.sha256` dosyasını birlikte yayımla. İkisini de yeniden indir. İndirme dizininde PowerShell ile doğrula.

```powershell
$zip = 'RinPlay-0.3.0.zip'
$beklenen = ((Get-Content -LiteralPath "$zip.sha256" -Raw).Trim() -split '\s+')[0]
if ((Get-FileHash -LiteralPath $zip -Algorithm SHA256).Hash -ne $beklenen) {
  throw 'SHA-256 eşleşmedi. Paketi kullanma.'
}
```

Özetin paketleme sırasında yazdırılan değerle de eşleştiğini doğrula. `sha256sum` bulunan sistemlerde `sha256sum -c RinPlay-0.3.0.zip.sha256` komutu da kullanılabilir.

## Sorun çıkarsa

Etkilenen sürüme uyarı ekle. Son doğrulanmış pakete yönlendir. Mevcut projenin `RinPlay/docs/` ve `RinPlay/.alan/` kayıtlarını koru. Hatalı değişikliği yeni bir commit ile geri al veya düzelt. Testleri tekrarla ve yeni bir sürüm yayımla.
