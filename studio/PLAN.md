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
