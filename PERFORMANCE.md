# RinPlay 0.1.0 tarama ölçümü

İlk karşılamada hızlı tarama, proje işareti kökteyken 0,835 ms ortanca sürede projeyi tanıdı. İşareti aynı ağacın üç dizin altına taşıdığımızda hızlı tarama **belirsiz** sonucu verdi. Bu durumda RinPlay hedefi doğrulamalı. Belirsiz bir klasör boş kabul edilmemeli.

## Kendi bilgisayarında dene

Kaynak depoda Node.js ile çalıştır. Ek paket gerekmez.

```sh
node tools/benchmark.mjs
```

Komut sistemin geçici dizininde ayrı bir örnek proje oluşturur, sonuçları JSON olarak yazdırır ve örnek projeyi temizler. Oyun dosyalarını kullanmaz. Karşılaştırılabilir sonuçlar için aynı bilgisayar, Node.js sürümü ve benzer sistem yüküyle çalıştır. Aynı sırada test paketini veya derlemeyi çalıştırma.

## Örnek sonuç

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
