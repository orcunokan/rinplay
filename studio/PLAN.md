# Mevcut oyun için karşılaştırma ve değişiklik kaydı

[MEVCUT.md](MEVCUT.md) inceleme yöntemidir. Bu dosya sonuçların nasıl sunulacağını ve hangi adımın işleme alınabileceğini tanımlar. Kullanıcıya JSON hazırlatma. Denetim aracı projeyi anlamaz, öneri üretmez ve izin vermez.

Bu rehberi kullanıcı uygulama planı istediğinde kullan. İlk incelemeyi [MEVCUT.md §4](MEVCUT.md) ile sohbette tamamla. Kurulumsuz hedef için kayıt açma.

## 1. Karşılaştırmayı teslim et

Oyun dosyalarını değiştirmeden çalış. Yazmaya uygun, doğrulanmış paket içinde yeni bir `docs/plan/v1/` klasörü kullan. Her yeni sunumda sayıyı artır. Eski klasörleri ve kullanıcı dosyalarını değiştirme. Rapor dışında paket içi kayıt bile istenmiyorsa veya güvenli yer yoksa aynı raporu sohbette sun. Kaydedilmemiş sürümle uygulamaya geçme.

`RAPOR.md` şu sorulara somut yanıt vermeli.

1. **Hangi oyun ve sürüm?** Tarih, hedef dizin, geçerli talimatlar, incelenen sürüm ve yerel fark, yayın durumunun kaynağı, kapsam, bakılamayanlar ve etkisi.
2. **Bugün nasıl çalışıyor?** Oyunun vaadi ve korunacak deneyim. Girdi → ekran → kural → kayıt veya servis → sonuç ve hata sonrası dönüş. Dosya ve sembol bağlantıları. Test edildi mi, yalnızca kod mu okundu?
3. **RinPlay ölçütleriyle nerede ayrışıyor?** MEVCUT §3 alanları için aşağıdaki tabloyu gerçek kanıtlarla doldur. Her bulguya bir kimlik ver. Kaynakta görülmeyen davranışa “eksik” deme. Deneyim, renk ve erişilebilirlik bulgularını ilgili ekranla bağla.

| Alan | Mevcut davranış ve kanıt | Uygulanabilir ölçüt ve kaynağı | Korunacak yön | Fark ve etkisi | Durum | Adım |
| --- | --- | --- | --- | --- | --- | --- |

Durum seçenekleri “uyumlu”, “iyileştirme”, “doğrulanamadı” ve gerekçeli “uygulanmıyor”. Yerel kanıt için dosya, sembol ve sürüm yeterli. Dış araştırmada [VERI.md](VERI.md) kimliklerini kullan. Yüzde puanı uydurma.

4. **Ne yapalım?** Öncelik sırasıyla R01, R02 gibi sabit adım kimlikleri, dayanak, seçenekler, öneri, fayda, emek ve risk, etkilenen dosyalar, önceki davranış, bağımlılık, doğrulama, durma ve geri dönüş. Belirsizlikleri ve engellediği adımları göster. Öneri yoksa bunu da açıkça yaz.
5. **Kullanıcı hangi kararı verecek?** Önce tek sayfalık özeti, sürümü, kapsam dışını, önerilen ilk adımı, en güçlü vazgeçme gerekçesini ve rapor bağlantısını sun. Kalan açıklar için önce kendi incelemeni tamamla. Yalnız hazır adımlar için seçici onay iste. Örneğin “v1 planında yalnız R01 adımını uygulamamı onaylıyor musun?” Yanıt örneği “RinPlay v1 R01 adımını onaylıyorum, uygula.” Reddedilen veya ertelenen adımları kaydet.

## 2. Planı bağla

Aynı klasörde `PLAN.json` oluştur. Aşağıdaki yapı biçim örneğidir. Köşeli yer tutucuları gerçek ve doğrulanmış içerikle değiştir.

```json
{
  "version": "v1",
  "target": "<oyun, modül ve incelenen sürüm>",
  "watch": ["<kararı belirleyen mevcut dosya>"],
  "blockers": [],
  "steps": [
    {
      "id": "R01",
      "type": "change",
      "evidence": "<rapordaki bulgu ve kanıtı>",
      "action": "<sınırları belirli yerel değişiklik>",
      "keep": "<korunacak davranış>",
      "benefit": "<ölçülebilir beklenti>",
      "risk": "<yan etki ve bağımlılık>",
      "files": ["<değiştirilecek veya eklenecek dosya>"],
      "inputs": ["<yalnız bu adımın mevcut test dosyası>"],
      "remove": [],
      "command": ["node", "tests/smoke.mjs"],
      "brand": false,
      "test": "<ortam, başlangıç, kabul sınırı ve tekrar>",
      "stop": "<durdurma koşulu>",
      "rollback": "<yalnız bu adımı geri alma yöntemi>",
      "blockers": []
    }
  ]
}
```

- Yollar oyun köküne göre, tek tek ve `/` ayracıyla yazılır. `watch` değiştiğinde kararın yeniden incelenmesi gereken mevcut dosyaları kapsar. `files` her adımın yazabileceği tam listedir. Yeni dosyanın önceden bulunmaması da denetlenir. Gizli veri, anahtar, bağlantı, dizin, joker karakter veya paket yolu ekleme. Özel ya da 64 MiB üzeri varlığın sürümünü izinli kayıt üzerinden ayrıca kontrol et.
- `verify` yalnız tarifli doğrulama, `change` yerel değişiklik içindir. Doğrulamada yazılacak dosya yoksa `files` boş olabilir. Araç çıktıları ile test yan etkilerini önceden bildir ve yalıt. Renk, tema veya markalı işlem için `brand: true` zorunlu. İlgili logo ve kılavuzun güncel sürümlerini izle. Onaylı marka kaydı eksikse sadece etkilenen adım bekler.
- `blockers` ortak engeller, adım içindeki aynı alan sadece ilgili engellerdir. Önkoşul tamamlanmadıysa adımı engelli tut. Değişiklik gerekmiyorsa `steps` boş olabilir. Uygun dayanak dosyası yoksa yalnız gözlem raporu sun.
- Paket içinde `node studio/kontrol.mjs --plan v1` ile sunum öncesi her hazır adımın SHA-256 değerini al. Bu özet kontrolü 2 döner. Sürümü, sunulan kimlikleri ve değerleri `docs/STATE.md` içinde veya bağlı bir sunum kaydında sakla. Özet oyun konumunu, raporu, planı, adım kimliğini, izlenen ve hedef dosyaların o andaki içeriğini, gerekiyorsa marka kaydını kapsar. İzlenmeyen dosyalar ve dış sistemler için ayrıca inceleme gerekir.

## 3. Onayı uygula ve kapat

Kısa biçim `RinPlay v1 R01 uygula` olarak kullanılabilir. Araç yalnız sürüm, adım ve uygulama fiili gibi biçim işaretlerini doğrular. Soruyu, olumsuz ifadeyi veya koşullu talebi izin kabul etme. Komut denetimden geçmezse onay metnini değiştirme.

Önce [SUZGEC.md](SUZGEC.md) §2–3 kapsamını ve gerçek test komutunu sun. `watch` yalnız ortak dayanaklar içindir. `inputs` adımın kendi mevcut bağımlılıklarıdır. Başka adımların girdilerini kopyalama. `remove` yalnız açıkça kaldırılacak hedeflerdir. `command` bir örnektir. Gerçek test ve yan etkileri doğrulanmadan aktarım önerme. Otomatik işlem kaydı varsa üzerine yazma. Ayrıntılı test sonucu ve geri alma geçmişini yanına ekle.

1. Yalnızca kullanıcının gerçekten onayladığı sürüm ve her seçili kimlik için aynı klasörde ayrı `ONAY-R01.json` oluştur. Alanlar `scope` = `improvement`, `version`, `step`, `date` (YYYY-MM-DD), `message` (RinPlay ile başlayan, sürüm ve adım kimliğini ayrı sözcükler olarak içeren gerçek onay komutu, kişisel veriler çıkarılmış), `fingerprint` (**sunumdaki** değer). Genel “tamam”, devam isteği, örnek metin, eski prototip izni veya raporu beğenme uygulama onayı değildir. Birden fazla adımda her birini ayrı kontrol et.
2. Her adımın hemen öncesinde `node studio/kontrol.mjs --plan v1 R01` çalıştır. 0 yalnız biçimsel eşleşme, 2 bekleme veya kapalı adım, 1 geçersiz ya da değişmiş kayıt anlamına gelir. Node yoksa aynı karşılaştırmayı sunumda kaydedilmiş dosya özetleriyle elle yap. Kontrol tamamlanamıyorsa o adımı beklet. Gerçek onayı, olası iptali, hedefi, yerel değişiklikleri ve yan etkileri her durumda ayrıca denetle. Araç bir erişim engeli veya dijital imza değildir.
3. Fark, yeni sürüm veya yeni risk varsa etkilenen planı yeniden sun. Güncel özeti eski onaya yazma. Adım yarım kaldıysa önce önceki farkı incele. Yeniden otomatik çalıştırma. Kapsamı aşan işlem, dış paylaşım, veri geçişi veya yayın için bu kayıt yeterli değildir.
4. Tamamlanan, geri alınan, başarısız olan veya iptal edilen adımı `SONUC-R01.json` ile kapat. Süzgecin oluşturduğu sonuç ve geri alma kayıtlarını değiştirme. [RAPOR.md](RAPOR.md) ile durum, tarih, gerçek fark, önce/sonra kanıtı, denenen ve denenmeyen kontroller, kalan risk ve sonraki kararı sun. Yeniden kullanım için yeni plan gerekir. [MEVCUT.md](MEVCUT.md) §6 uyarınca doğrulanmış sonuçları derslere aktar.

## 4. Seçenekleri karşılaştır ve sonucu izle

İlk incelemede aynı soruları sohbette yanıtla, kayıt açma. Kullanıcı kayıtlı plan istediğinde aşağıdaki isteğe bağlı yöntemi kullanabilirsin. Komutlar yalnız paket içindeki kayıtları okur. Sonuna `--json` eklenebilir. Oyuncu izlemez, deney başlatmaz, sonuç yazmaz ve onay üretmez.

```sh
node studio/kontrol.mjs --puanla v1
node studio/kontrol.mjs --deney v1 S01
node studio/kontrol.mjs --defter v1
```

**Tek sayfalık özet** için ölçülebilen en önemli üç güçlü yönü ve üç sorunu seç. Rakiplerde aynı oyuncu ihtiyacına ilişkin en fazla üç farkı kaynak kimliğiyle göster. Kanıt yoksa boşluğu belirt. Her alternatifin puanını, aralığını, kanıtını ve varsa eleme nedenini yaz. İlk sınamayı, beklenen farkı, yan etkileri, vazgeçme koşulunu ve geçmiş tahminlerin isabetini ekle.

### Seçenekler

Örnek `docs/plan/v1/SECENEK.json` kurgusaldır. S00 mevcut durumdur. Aynı sorun için iki gerçek alternatif bulmaya çalış. S00 veya ikinci alternatif eksikse araç uyarır.

```json
{
  "version":"v1","problem":"İlk görev yarıda kalıyor",
  "options":[
    {"id":"S00","name":"Olduğu gibi bırak"},
    {"id":"S01","name":"İlk adımı göster",
     "impact":{"low":2,"base":3,"high":4},"reach":3,"effort":{"low":1,"base":2,"high":3},
     "gates":{"dataLoss":false,"privacy":"ok","childSafety":"ok","store":"ok","compat":"ok"},
     "expected":"Tamamlama oranı 3 yüzde puan artsın","test":"A mevcut ekran, B işaretli ekran",
     "experiment":{"type":"ab","metric":"İlk görev","baseline":0.30,"target":0.33,"available":8000,"privacy":"ok"}},
    {"id":"S02","name":"Görevi kısalt",
     "impact":{"low":1,"base":2,"high":3},"reach":2,"effort":{"low":1,"base":1,"high":2},
     "gates":{"dataLoss":false,"privacy":"ok","childSafety":"ok","store":"ok","compat":"ok"},
     "expected":"İlk görev daha sık tamamlansın","test":"Aynı görevle gözlem"}
  ]
}
```

Etki, erişim ve emek 1–5 arasında tam sayı tahminleridir. Varsayımları raporda belirt. Puan etki × erişim × güven ÷ emek. Alt sınır düşük etki ve yüksek emekten, üst sınır tersinden gelir. Aynı öncelikte liderle aralığı kesişenler arasında önce düşük emekli olanı sına. Bu aralık istatistiksel güven aralığı değildir.

- Her seçeneğe gerekirse `"evidence":["K0012"]` ekle. [VERI.md §1](VERI.md) biçimindeki `docs/KANIT.jsonl` içinde mevcut oyuna veya rakibe ilişkin ilgili gözlemi göster. Kanıtın hangi tahmini desteklediğini açıkla. Rakipte görülmesi kendi oyununda fayda garantisi vermez.
- Önce olumsuz A/B sonuçlarını denetle. Ardından en güçlü dayanağı kullan. Varsayım 0,2, dış kaynak 0,4, yerel anonim nota bağlı `test` 0,6, aynı testte `repetitions` en az iki ise 0,8. Yerel test satırında aşağıdaki A/B `experiment` ve `result` alanları birlikte varsa hedefi karşılayan sonuç 1, diğerleri 0,2 alır. Yerel testte veya seçeneğin kendi deney kaydında kesinleşmiş ters yön, hedefin altında kalan iyileşme ya da açıkça başarısız yan ölçüt varsa diğer kanıtların gücünden bağımsız olarak güven 0,2 olur. Seçenek elenir ve kaynak kimliği uyarıda görünür. Belirsiz sonuç tek başına eleme gerekçesi değildir. Araç beyanların doğruluğunu veya ilgisini bilemez. Elle güven veya puan girme.
- `dataLoss`, `payment` veya `crash` doğruysa giderilecek kritik sorun önceliklidir. Yeni risk yaratacak müdahaleyi böyle işaretleme. Gizlilik, çocuk güvenliği ve mağaza engelleri puandan önce gelir. `compat` için `ok` veya `migration` ve yanında açıklamalı `migration` alanı gerekli.
- Seçimi `PLAN.json` adımında `"option":"S01"` ile bağla. Bağlı değişiklik için çocuk ve mağaza kontrolleri açıkça `ok` olmalı. Seçenek üzerinde örneğin `"compatibility":{"type":"save","oldNew":"pass","newOld":"pass","newNew":"pass","reconnect":"pass"}` gerekir. Sunuculu oyunda tür `server`. Eski istemci ve yeni sunucu, yeni istemci ve eski sunucu, iki yeni sürümde yinelenen işlem ve yeniden bağlanmada ilerleme sırasını sına. Yerel oyunda istemci ve kayıt sürümlerini eşleştir. Kanıtı rapora ekle. Eksik veya başarısız kontrole geçer yazma. Seçenek, sorun veya bağlı kanıt değişirse onayı yenile. Bağlantısız eski planlar önceki kurallarla çalışır.

### Deney ve karar defteri

A/B öncesi tek ana oranı, varyantları, süreyi, durma kuralını ve korunacak yan ölçütleri raporda sabitle. Yalnız izinli, bağımsız ve eşit dağıtılan iki grup için `available` toplam oyuncu sayısıdır. [Yaklaşık örneklem hesabı](https://online.stat.psu.edu/stat509/Lesson08) iki yönlü %95 güven ve %80 güç kullanır. [Newcombe aralığı](https://support.sas.com/documentation/cdl/en/procstat/66703/PDF/default/procstat.pdf#page=184) B eksi A farkını yüzde puanla gösterir. Nadir olaylarda, çoklu karşılaştırmalarda veya erken durdurmada bu basit hesaba dayanma. Gizlilik ve çocuk güvenliği doğrulanmadığında ya da örneklem yetmediğinde görev gözlemi veya cihaz ölçümü seç.

Önce `--deney` ile tahminin SHA-256 değerini al. İzinli ölçümden sonra aynı klasörde `DENEY-S01.json` dosyasına yalnız toplu sonuçları koy.

```json
{"fingerprint":"<önceden alınan SHA-256>","result":{"a":{"n":4000,"hits":1200},"b":{"n":4000,"hits":1320},"randomized":true,"complete":true,"guardrails":true}}
```

Yetersiz grup, eksik süre veya rastgele atama, başarısız yan ölçüt ya da sıfırı içeren aralık kararsız kalır. Hedefin gözlenmesi, nokta tahmininin hedefe ulaştığını anlatır. Gerçek etkinin en az bu büyüklükte olduğunu kanıtlamaz.

Cihaz testi için `experiment` yerine aynı alanda şu nesneyi kullan.

```json
{"type":"measurement","metric":"Açılış","device":"D1","condition":"soğuk","unit":"ms","stat":"median","target":-50}
```

`result.before` ve `result.after` içinde aynı `device`, `condition`, `unit` ve her biri için ayrı bir `values` dizisi ver. Yan ölçütleri `result.guardrails` ile doğrula. Araç ortancayı ve p95’i gösterir. Seçilen istatistikte hedef son eksi ilk farkıdır. Ortanca için her seride en az 20, p95 için 100 tekrar gerekir. Daha kısa seriler (en az iki ölçüm) yalnız özetlenir. Ortancada p25–p75, p95’te p90–en yüksek değer aralıkları kesişirse karar verilmez. Ortanca iyileşirken p95 ters yönde değişirse sonuç yine kararsızdır. Bu eşikler temkinli başlangıç kurallarıdır. Ölçüm aralıkları istatistiksel güven aralığı değildir.

`--defter v1` o sürümdeki tahminleri ve sonuçları yeniden okur. Kararsız kayıtları paydadan ayırır. İlk on sonuçta sapmaları ve kararsız kalanları ayrı incele. Ağırlıkları ancak tutarlı bulguyla yeniden değerlendir. Eski tahminleri sonuçlara göre değiştirme. Parmak izi değişikliği yakalar, kayıt zamanını doğrulamaz.
