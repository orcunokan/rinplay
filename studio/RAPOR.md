# Oyun değişikliğini önceki sürümle karşılaştır

`RinPlay karşılaştır v1 R01` komutundaki `v1` plan sürümü, `R01` adım kimliğidir. İlgili kaydı paket içinden `node studio/rapor.mjs v1 R01` ile oku. Bu işlem salt okunurdur. Test başlatmaz, dosya değiştirmez ve onay vermez.

Önce oyuncunun ne kazanacağını, hangi davranışın korunacağını ve [planda](PLAN.md) belirlenen kabul koşulunu bul. Ardından şu üç durumu ayır.

| Aşama | Yanıtlanacak soru |
| --- | --- |
| Önce | Değişiklikten önce aynı sorunu hangi sürümde, hangi adımlarla gözledik? |
| Aday | Ayrı kopyada aynı senaryo nasıl sonuçlandı? |
| Aktarım sonrası | Oyun dizininde hangi fark doğrulandı? Geri alma olduysa şu anda hangi davranış geçerli? |

Aday ve aktarım sonrası testlerin ikisi de değişiklikten sonradır. Başlangıç ölçümü yoksa hız kazancı hesaplama. Dosya özeti içeriğin değiştiğini gösterir. Oyuncunun deneyimini değerlendirmek için ayrıca gözlem veya ölçüm gerekir.

## Aynı koşulları kur

1. Oyun sürümlerini, test tarihini, cihazı, işletim sistemini, derleme türünü, görüntü ayarlarını ve ağ koşullarını belirt. Aynı sahne, kayıt durumu, girdi dizisi ve test verisini kullan. Soğuk başlangıç ile ısınmış oturumu ayrı değerlendir.
2. Sürenin başlangıç ve bitiş olaylarını, birimini, tekrar sayısını ve özet yöntemini sabitle. Başarısız ve zaman aşımına uğrayan denemeleri ayrıca say. Koşullar değişmişse iki sonucu ayrı göster, farkı değişikliğe bağlama.
3. Yalnız etkilenen alanları ve doğrudan bağımlılıklarını incele. Yeni ölçüm için izin ve uygun ortam yoksa eksik kanıtı ve karara etkisini belirt. [Güvenli aktarım kurallarını](SUZGEC.md) uygula.

## Neyi kontrol et?

| Alan | Karşılaştırma |
| --- | --- |
| Arayüz ve oyuncu deneyimi | Aynı görevde ilk doğru dokunuşu, bekleme geri bildirimini, yanlış girişi ve kesinti sonrası dönüşü gözle. Küçük ekranda ve azaltılmış hareketle kontrol et. |
| İstemci ve oyun mantığı | Tek girişin tek sonuç üretmesini, tur sıfırlanmasını ve önceki kayıtların açılmasını sına. |
| Sunucu ve veri | Varsa izinli test ortamında aynı isteği yinele, bağlantı kesilince durumu doğrula. Ödül, bakiye ve kayıt tutarlılığını karşılaştır. Tamamen yerel akışta gerekçesiyle “uygulanmıyor” yaz. |
| Performans | Oyuncunun beklediği süreyi, uzun kareleri ve bellek kullanımını seçilen cihazda ölç. Sunucu gecikmesini ayrı göster. RinPlay'in dosya tarama süresini oyun hızı olarak sunma. |
| Test kapsamı | Hatanın tekrarını, korunacak davranışı ve olumsuz senaryoyu aynı testlerle denetle. Betik sonucu, gerçek cihaz gözlemi ve oyuncu yorumu için ayrı kanıt ver. |

## Sonucu sun

İlk cümlede kararı ve belirleyici kanıtı ver. Ardından kısa bir tabloyla **ölçüt, hedef, önce, sonra, fark, sonuç ve kanıtı** göster. Farkı aynı birimde “sonra − önce” olarak ver. Sayının artması mı azalması mı yararlı, açıkla.

Her kontrolü **geçti**, **kaldı**, **denenmedi** veya **uygulanmıyor** olarak işaretle. Veri kaybı veya çift ödeme gibi bir ihlal varsa hız kazancı bunu telafi etmez. Başarısız adayda aktarımı durdur. Geri dönüş gerçekleştiyse sonucu ve kalan çakışmaları bildir. Sıradaki tek işi öner.

Raporu sohbette sun. Onaya bağlı ilk raporu değiştirme. Kişisel verileri, gizli değerleri ve ham günlükleri çıkar. Doğrulanan dersi yalnızca ilgili projede sakla.

## Sayısal ölçüm kaydı

Başlamadan önce kabul sınırını planda, koşul ve yöntem tanımını kanıtlarıyla birlikte paket içinde kaydet. İş bittiğinde doğrulanmış değerleri ilgili adım için bir kez `docs/plan/v1/OLCUM-R01.json` dosyasına yaz. Örnek değerler kurgusaldır.

```json
{
  "version": "v1",
  "step": "R01",
  "metrics": [
    {
      "area": "performance",
      "name": "Yeniden deneme ortancası",
      "unit": "ms",
      "goal": "max",
      "target": 1000,
      "before": {"value": 1180, "n": 30, "condition": "C1", "evidence": "K1"},
      "after": {"value": 940, "n": 30, "condition": "C1", "evidence": "K2"}
    }
  ]
}
```

- En fazla 32 ölçüt ekle. Alan için `frontend`, `backend`, `performance` veya `test` kullan. `max` üst, `min` alt sınırdır. Eşik değeri kabul edilir.
- `before` eski sürümü, `after` değişikliği temsil eder. Son ölçümün adayda mı aktarım sonrasında mı alındığını kanıtta belirt. Ölçülmeyen tarafı `null` bırak. `n` deneme sayısıdır. Ölçüm adında harf, sayı, boşluk, parantez ve kısa çizgi kullan. Özel bilgi yazma.
- Yöntem veya koşul değiştiyse farklı `condition` kullan. `evidence` ilgili yerel kanıtın kimliğidir. Kimliklerde harf, rakam ve kısa çizgi kullan. Araç bu kimliklerin eşleşmesini kontrol eder. Deneyin doğruluğunu ayrıca değerlendir.
- `node studio/rapor.mjs v1 R01` kayıtlardan Markdown üretir. Test komutlarının süresi yalnız süreç maliyetidir. Geçmiş kayıtlar güncel oyun dosyalarının durumunu kanıtlamaz. Ölçüm tablosu tek başına aktarım veya yayın izni vermez.
