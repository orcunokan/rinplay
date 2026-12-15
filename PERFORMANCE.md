# RinPlay 0.3.0 tarama ölçümü

15 Aralık 2026 · macOS arm64, Darwin 25.5.0 · Node.js 24.24.0 · 5 ısınma ve 31 ölçüm

| Proje işareti | Tarama | Sonuç | 0.2.0 ortanca / p95 (ms) | 0.3.0 ortanca / p95 (ms) | JSON (bayt) |
| --- | --- | --- | ---: | ---: | ---: |
| Kökte | Tam | `existing` | 1,615 / 4,939 | 1,761 / 2,264 | 843 |
| Kökte | Hızlı | `existing` | 0,077 / 0,124 | 0,081 / 0,124 | 58 |
| Üç dizin aşağıda | Tam | `existing` | 1,606 / 2,010 | 1,551 / 1,748 | 858 |
| Üç dizin aşağıda | Hızlı | `uncertain` | 0,710 / 0,839 | 0,684 / 0,813 | 213 |

Önceki sürümün aynı ortamdaki kayıtlı sonuçlarıyla karşılaştırıldığında kökteki tarama ortancaları yükseldi, iç dizindekiler düştü. Bu değerler betimleyici ölçümlerdir. 31 tekrar ile p95 iyileşmesi kararı verilmez.

## RinPlay 0.2.0 tarama ölçümü

15 Aralık 2026 · macOS arm64, Darwin 25.5.0 · Node.js 24.24.0 · Her satır ve sürüm için 31 ölçüm

Aynı makinede 0.1.0 etiketi ve 0.2.0 kaynaklarıyla çalıştırılan yerel envanter ölçümleri aşağıda yer alıyor. Her iki sürümde sınıflandırma ve JSON boyutu aynı kaldı.

| Proje işareti | Tarama | Sonuç | 0.1.0 ortanca / p95 (ms) | 0.2.0 ortanca / p95 (ms) | JSON (bayt) |
| --- | --- | --- | ---: | ---: | ---: |
| Kökte | Tam | `existing` | 2,087 / 2,575 | 1,615 / 4,939 | 843 |
| Kökte | Hızlı | `existing` | 0,087 / 0,148 | 0,077 / 0,124 | 58 |
| Üç dizin aşağıda | Tam | `existing` | 1,943 / 2,247 | 1,606 / 2,010 | 858 |
| Üç dizin aşağıda | Hızlı | `uncertain` | 0,884 / 0,999 | 0,710 / 0,839 | 213 |

Ortancalar düştü. Kök işaretiyle tam taramanın p95 süresi ise yükseldi. Tek ölçüm dizisinden genel bir hız garantisi çıkarılamaz. Kurulumsuz incelemenin ek belge okumaları, rapor üretimi ve ajanın değerlendirmesi bu ölçümün dışındadır.

## Kendi bilgisayarında dene

Kaynak depoda Node.js ile çalıştır. Ek paket gerekmez.

```sh
node tools/benchmark.mjs
```

Komut sistemin geçici dizininde ayrı bir örnek proje oluşturur, sonuçları JSON olarak yazdırır ve örnek projeyi temizler. Oyun dosyalarını kullanmaz. Karşılaştırılabilir sonuçlar için aynı bilgisayar, Node.js sürümü ve benzer sistem yüküyle çalıştır. Aynı sırada test paketini veya derlemeyi çalıştırma.

## 0.1.0 için önceki Windows ölçümü

15 Aralık 2026 · Windows 10.0.19045 x64 · Node.js 24.11.1 · Her satır için 31 ölçüm

| Proje işareti | Tarama | Sonuç | Ortanca (ms) | p95 (ms) | JSON (bayt) |
| --- | --- | --- | ---: | ---: | ---: |
| Kökte | Tam | `existing` | 8,105 | 13,328 | 843 |
| Kökte | Hızlı | `existing` | 0,835 | 1,309 | 58 |
| Üç dizin aşağıda | Tam | `existing` | 6,854 | 12,505 | 858 |
| Üç dizin aşağıda | Hızlı | `uncertain` | 3,235 | 5,629 | 213 |

Tam tarama, bulunan dosyaları gruplandırır ve her grupta en fazla 24 örnek gösterir. Hızlı tarama ilk geliştirme izinde veya 500 öğe sınırında durur. Kök işareti örneğinde iki yöntem aynı sınıflandırmaya farklı kapsamlarla ulaşır. Alt dizin örneğinde hızlı sonuç tek başına yetersiz kalır. Ardından gereken doğrulama süresi tabloya dahil değildir.

## Nasıl ölçülüyor?

- Örnek ağaçta boş bir `RinPlay/` dizini, `ui/` altında on klasöre dağıtılmış 1.000 boş `.png` dosyası ve bir `project.godot` dosyası bulunur. İkinci senaryoda yalnızca proje işareti `ui/page0/logic/` altına taşınır.
- [Ölçüm betiği](tools/benchmark.mjs) aynı Node.js sürecinde [envanter işlevini](studio/envanter.mjs) doğrudan çağırır. Her yöntem ve senaryo için beş ısınma turundan sonra 31 tekrar yapılır. Her turda ilk çalışan yöntem değişir. Sıralanmış ölçümlerin 16. değeri ortanca, 30. değeri p95 olarak alınır.
- Süre yalnızca işlevin çalışmasını kapsar. Node.js açılışı, örnek dosyaların hazırlanması, JSON dönüşümü ve sohbet yanıtı ölçüm dışındadır. JSON boyutu iki yöntem için de girintisiz UTF-8 çıktının bayt sayısıdır. Token tüketimi, oyun FPS'i, cihaz performansı ve sunucu gecikmesi bu ölçümden çıkarılamaz.
- [Otomatik test](test/benchmark.test.mjs) sınıflandırmayı, ölçümlerin biçimini ve geçici dizinin temizlendiğini doğrular. Donanıma bağlı bir hız eşiği koymaz.

Bir tarama değişikliği önerirken önce ve sonra aynı senaryoyu çalıştır. İki sürümün commit kimliğini, ortamı, süreleri, çıktı boyutunu ve sınıflandırmayı paylaş. Daha kısa süren bir çağrının gerekli kanıtı da sağladığını ayrıca kontrol et.
