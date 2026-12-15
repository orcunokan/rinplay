# Değişiklik günlüğü

RinPlay'in kullanıcılara ve katkı verenlere yansıyan değişikliklerini burada sürüm ve tarih sırasıyla tutuyoruz. Yeni kayıtları [sürüm rehberine](RELEASING.md) göre ekle.

## Yayımlanmamış

## [0.3.0](https://github.com/orcunokan/rinplay/releases/tag/v0.3.0) · 2026-12-15

### Düzeltildi

- iOS görsellerindeki @2x ve @3x gibi ölçek ekleri tek başına hassas dosya uyarısı oluşturmaz.
- Kurulumsuz inceleme kayıt ve yedekleme kodunu veri dosyalarından ayırır. Adayları kaynak, test, belge ve üretilmiş dosya sırasıyla gösterir.
- Yol haritasında `Open:`, `TODO`, `☐` ve numaralı açık kutucuklar da sayılır.

### Eklendi

- Olumsuz A/B sonucu diğer kanıtların önüne geçer. Az tekrarlı, çakışan veya ortancası iyileşirken p95’i kötüleşen ölçümler kararsız kalır.
- `--puanla`, `--deney` ve `--defter` ile kanıta dayalı karşılaştırma, sürüm uyumu, örneklem hesabı, tekrarlı ölçümler ve tahminlerin takibi. [Karar rehberi](studio/PLAN.md)
- Onaylı testlerde adım başına süre ve çıktı sınırı ayarlanabilir. Varsayılanlar 120 saniye ve akış başına 1 MiB.
- `--incele --json` çıktısı, atlama nedenleri, maskeli klasör örnekleri, `.claude/rules` varlık kontrolü ve macOS üzerinde otomatik testler.

### Geçiş

Kurulumsuz kullanımda yeni ZIP’i ayrı bir dizinde aç. Var olan paket klasörünü silme veya üzerine yazma. Eski planlar için seçenek bağlantısı zorunlu değildir. Her oyunun yerel karar kayıtlarını ayrı tut. Flutter bağımlılıklarını hazırlayan tam proje kopyası bu sürümde yok.

## [0.2.0](https://github.com/orcunokan/rinplay/releases/tag/v0.2.0) · 2026-12-15

### Eklendi

- `node studio/kontrol.mjs --hedef "../Oyun" --incele` ile kurulum yapmadan teknoloji işaretlerini, proje kurallarını, açık görevleri ve test dosyalarını bulabilirsin. Araç proje komutlarını çalıştırmaz. [İnceleme rehberi](studio/MEVCUT.md)

### Değişti

- İlk inceleme sohbette tamamlanır. Ajan çalışan davranışları, doğrulanmış eksikleri ve bilinmeyenleri ayırır. Kayıtlı uygulama planı için kurulu pakette ayrıca `RinPlay uygulama planı hazırla` yaz.

### Geçiş

- Yalnız incelemek için yeni paketi oyunun dışında aç. Mevcut 0.1.0 kurulumunu değiştirmen gerekmez. Kurulu paketi yenileyeceksen önce aktif işi kapat ve özel kayıtlarını koru. Yeni paketi ayrı kopyada dene. Değiştirilmemiş 0.1.0 kısayolları tanınır. Özel bağlantıların üzerine yazılmaz.

## [0.1.0](https://github.com/orcunokan/rinplay/releases/tag/v0.1.0) · 2026-12-15

### Eklendi

- `RinPlay karşılaştır v1 R01` ile seçili adımın testleri, geri alma sonucu ve aynı koşullardaki önce/sonra ölçümleri. [Örnek rapor](ornekler/yeniden-dene.md)
- Yerel taramayı tekrarlanabilir bir örnekte ölçen [hız testi](PERFORMANCE.md). Kök ve derin klasör senaryoları ayrı gösteriliyor.
- Windows ve Ubuntu testleri, temiz kurulumla ZIP karşılaştırması, SHA-256 özeti ve yeniden üretilebilir paketleme.
- MIT lisansı, Türkçe katkı rehberi, hata ve öneri formları, PR şablonu ve özel güvenlik bildirimi.

### Değişti

- Dağıtım için tek sürüm kaynağı `VERSION`. ZIP ve doğrulama dosyası GitHub Releases üzerinden sunuluyor.
- Yeni kurulumda yerel plan ve yedek klasörleri paketin kendi Git dışlama kurallarına alındı.
- Uygulama onayında eylem ve sürüm kontrolü sıkılaştırıldı. Salt rapor talebi adım onayı olarak kullanılamaz.

### Düzeltildi

- Windows'ta Git kökü ve oyun klasörü aynı yerin uzun ve kısa yollarıyla gösterildiğinde oluşabilen yanlış üst depo uyarısı giderildi. Linux'ta dizin bağlantısı testi düzeltildi.

### Geçiş

[Önceki 6.2 paketi](https://github.com/orcunokan/rinplay/tree/3f9fceca670939865504426448829b3450293626) Git geçmişinde korunuyor. Yeni açık kaynak sürüm serisi `0.1.0` ile başlıyor. Oyunların plan numaraları bağımsızdır. Eski klasörü ve yerel bağlantıları yeni paketin üstüne taşımadan önce işi kapat, yedekleri koru ve yeni kurulumu ayrı bir proje kopyasında doğrula. Otomatik kayıt taşıma yok.
