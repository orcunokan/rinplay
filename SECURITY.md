# Güvenlik ve veri koruma

## Bir güvenlik sorunu bulduysan

[GitHub üzerinden özel bildirim gönder](https://github.com/orcunokan/rinplay/security/advisories/new). Form kullanılamıyorsa [yeni bir kayıtta](https://github.com/orcunokan/rinplay/issues/new) yalnızca özel iletişim kanalı iste. Sorunun ayrıntılarını herkese açık kayıtlarda veya PR'larda paylaşma.

Özel bildirimde RinPlay sürümünü, ortamı, beklenen davranışı ve gözlediğin etkiyi belirt. Kişisel veri, erişim anahtarı, gerçek oyun kodu veya ham günlük ekleme. Küçük, anonim bir örnek yeterlidir.

## RinPlay projede neyi değiştirir?

- Taşınabilir paket oyun kökündeki `RinPlay/` klasöründe çalışır. Kısa komutları bağlarsan oyun kökünde eksik olan `.agents/skills/rinplay/SKILL.md` ve `.claude/skills/rinplay/SKILL.md` dosyaları da oluşturulur.
- Kurulumsuz ön inceleme yalnız belirtilen hedefi tarar. Proje komutu çalıştırmaz, kayıt açmaz. Çıktı göreli dosya adları içerebilir. Paylaşmadan önce kontrol et.
- İlk incelemede ajan ilgili kaynakları okur ve yalnız sohbette rapor verir. Ayrı bir plan istenirse kurulu pakette planlar ve raporlar `RinPlay/docs/` içinde, aday kopyalar ve yedekler `RinPlay/.alan/` içinde tutulur. Oyun kaynakları bu kopyalarda da bulunabilir.
- Paket içindeki `.gitignore` hem `docs/` hem `.alan/` klasörünü dışlar. Gizli dosyalar dahil tüm paketi kopyala. Git'in zaten izlediği dosyaları ve göndereceğin farkı ayrıca kontrol et. Kayıtları herkese açık paylaşımlardan, eşitlemeden ve oyun derlemesinden çıkar. Başka bir projeye temiz paketi taşı.
- Aktarım öncesi [plandaki](studio/PLAN.md) dosyaları, gerçek farkı ve test komutunu incele. Yalnız seçtiğin adımı onayla. Dosya kaldırma, yayın ve dış paylaşım ayrı izin gerektirir.

**Testler işletim sistemi düzeyinde yalıtılmaz.** Test programı, çalıştıran hesabın izinleriyle önce adayda, sonra oyun kökünde çalışır. Ortam değişkenlerine de erişebilir. Yalnızca güvendiğin, canlı servislere bağlanmayan ve oyuna yazmayan testleri kullan. Aktarımdan önce bağımsız yedek al ve aynı dosyalara yazan diğer işlemleri durdur.

## Aktarım kesilirse

RinPlay, aktarımdan önce değişecek mevcut dosyaları yedekler. Hata durumunda önceki içeriği geri yüklemeyi dener. Çakışma veya doğrulanamayan yedek, geri dönüşün tamamlanmasını engelleyebilir.

1. Oyun kökünde `node RinPlay/studio/kontrol.mjs --suzgec durum` ile işlem kaydını kontrol et.
2. Önceki işlem kapandıysa ve geri dönüş onay kapsamındaysa `node RinPlay/studio/kontrol.mjs --suzgec kurtar` çalıştır.
3. Çakışma sürerse yeni aktarım başlatma. Kilidi, günlüğü ve yedekleri koru. Mevcut dosya, aday, asıl ve yedeği ayrı bir kopyada karşılaştır. Hangi değişikliklerin korunacağı netleşmeden dosyaların üzerine yazma.

Tamamlanan bir adımı geri almak için [test ve geri alma rehberine](studio/SUZGEC.md) bak.
