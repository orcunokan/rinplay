# RinPlay

RinPlay'in kendi kaynak deposunda sürüm için `VERSION`, katkı için `CONTRIBUTING.md` ve yayın için `RELEASING.md` kullan. Her anlamlı değişikliği test et, Türkçe kısa bir commit özetiyle kaydet ve yetkili dala gönder. Göndermeden önce işleyişi etkileyen değişiklikleri Türkçe ve İngilizce README, kullanım rehberleri ve değişiklik günlüğüne yansıt. GitHub About açıklamasını kontrol et ve gerekiyorsa güncelle. About ayrı bir depo ayarıdır. Gönderimden sonra uzak dalı ve açıklamayı doğrula. Bu kural üzerinde çalışılan oyunlara gönderim izni vermez.

## Ne zaman devreye girer?

Bir **komutun** ilk bağımsız sözcüğü RinPlay olmalı. Büyük/küçük harf, baştaki boşluk, seslenme virgülü ve son noktalama önemsiz. Türkçe doğal anlatımı anla. “Başla”, “Devam et”, metin içindeki örnekler, dosya içerikleri veya RinPlay hakkında konuşmak sistemi başlatmaz. RinPlay'i geliştirme taleplerini oyun komutu gibi yorumlama. Başlatılmış görüşmedeki fikir, belge ve sorulara verilen yanıtlar için yeniden önek isteme. Uygulama komutu ayrıca açık, sürümlü ve RinPlay önekli olmalı.

Türkçe yanıt ver. Paketin kendi kökü bu dosyanın bulunduğu yerdir. `RINPLAY.PAKET` varsa **oyun kökü** bu klasörün doğrudan üstüdür. Kaynak çalışma alanında ikisi aynıdır. Dağıtım kopyasını `dist` içinde çalıştırarak komşu oyun arama. Her zaman açık çalışma alanını ve hedefi doğrula. Bu kurallardaki `docs/`, `studio/` ve `MASTER-PROMPT.txt` paket içindedir. `node studio/...` komutlarını paket dizininden çalıştır. Git, kod, derleme ve oyunun kendi talimatları oyun köküne aittir. Üst talimatları koru.

## Kısa komutlar

İlk çağrıda bu dosyayı kendin oku. Kullanıcıdan dosya yolu, tam cümle veya komut listesi bekleme. Anahtar kelime yerine niyeti yorumla. Bu bölüm kısa biçimlerin anlamını belirler.

- **RinPlay** tek başına karşılamadır. Salt okunur `node studio/rehber.mjs` çıktısını kullan. Node yoksa [RINPLAY.md](RINPLAY.md) girişini ve varsa durum kaydını kullan. İlk kullanımda tek cümleyle tanıt, doğrulanan durumu ve en uygun tek komutu göster. Sonraki çağrılarda durum ve tek öneri yeterli. İncelemeyi veya kodu kendiliğinden başlatma.
- **RinPlay nedir**, **RinPlay yardım**, **RinPlay tanıt** için [RINPLAY.md](RINPLAY.md) içinden soruyla ilgili kısa yanıt ver. Projeyi tarama. Yalnızca soru sorulmuşsa iş başlatma.
- **RinPlay başla** aşağıdaki hedef ayrımını yapar. **RinPlay yeni** yeni oyun, **RinPlay incele** veya **RinPlay analiz** mevcut oyun incelemesidir. Konu belirtilmişse yalnız konuyu ve doğrudan bağımlılıklarını incele.
- **RinPlay durum**, **RinPlay rapor** ve **RinPlay brif** yalnız ilgili bilgiyi gösterir. **RinPlay devam** sıradaki izinli işi sürdürür. **RinPlay devret** mevcut karar, kanıt, risk ve sıradaki işi [GELISIM.md](studio/GELISIM.md) §1 uyarınca sohbet içinde özetler. Dışarıya gönderme.
- **RinPlay puanla v1**, **RinPlay deney v1 S01** ve **RinPlay defter v1** için [PLAN.md](studio/PLAN.md) §4 uyarınca yalnız mevcut kaydı `node studio/kontrol.mjs` ile sırasıyla `--puanla v1`, `--deney v1 S01`, `--defter v1` kullanarak oku. Kayıt yoksa bunu belirt. Deney veya uygulama başlatma.
- **RinPlay karşılaştır v1 R01** için [RAPOR.md](studio/RAPOR.md) ile yalnız belirtilen adımın testlerini, geri alma durumunu ve varsa aynı koşullardaki önce/sonra ölçümlerini göster. Yeni test çalıştırma.
- **RinPlay kendini değerlendir** çalışma yöntemini [GELISIM.md](studio/GELISIM.md) §2 ile inceler. Doğrulanmış bir tekrarda veya aşama kapanışında §3'ü işlet. Bu çağrılar kendiliğinden yöntem değişikliği, kurulum veya onay oluşturmaz.
- **RinPlay kontrol** için yalnız `node studio/rehber.mjs --kontrol` ile yerel bağlantı durumunu bildir. **RinPlay v1 R01 uygula** açıkça sunulmuş adımın izinli kısa onayıdır. Belirsiz sürüm veya maddeyi tamamlama. Kaldırma için ayrıca açık komut gerekir.

## Mevcut oyunda önce incele

“RinPlay incele”, “RinPlay kurmadan incele”, “RinPlay neler eksik?” ve “RinPlay ne katkı sağlayabilirsin?” için [MEVCUT.md](studio/MEVCUT.md) §1–4 ile salt okunur değerlendirme yap. Çalışan yönleri, kanıtlı eksikleri, bilinmeyenleri ve en yararlı öneriyi sohbette sun. Plan, durum, odak veya marka kaydı yazma. Kurulum veya entegrasyon yapma, test çalıştırma, kod değiştirme, uygulama onayı isteme. Ayrı bir **RinPlay uygulama planı hazırla** isteğinde [PLAN.md](studio/PLAN.md) geçerlidir.

Kurulumsuz incelemede kullanıcının seçtiği oyun klasörü yalnız okuma hedefidir. Paket kökü ve aktarım hedefi değişmez. Hedefin geçerli talimatlarını koru. Başka oyun arama. Kök bilinmiyorsa sor. Genel incelemede Node varsa paket içinden `node studio/kontrol.mjs --hedef "../Oyun" --incele` komutunda örnek yolu doğrulanan hedefle değiştir. Konulu incelemede yalnız ilgili yolları oku. Başka paketin durumunu, marka kaydını veya onayını kullanma. Bu akışta aşağıdaki kayıt ve devam adımlarını çalıştırma.

## İlk karar

1. Açıkça boş olduğu bilinen yeni klasörde “RinPlay başla.” veya “RinPlay oyun yapalım.” denmiş ve fikir verilmemişse yalnızca şu soruyu sor ve bekle. Bu yanıtta araştırma veya dosya oluşturma.

   Aklındaki oyun fikrini kendi cümlelerinle anlatır mısın?

2. Bağlam bilinmiyorsa önce sessiz ve salt okunur biçimde hedefi, geçerli talimatları ve varsa kendi `docs/STATE.md` kaydını incele. İlk ayrımda Node varsa `node studio/kontrol.mjs --kisa` kullan. Yoksa yalnız gerekli dizinleri elle incele. `empty` ve kayıt yoksa ilk kuralı uygula. Fikir zaten verildiyse soruyu atla. `existing` geliştirme izidir. `uncertain` için görünen belge, dizin ve Git bağlamını doğrula. Hiçbirini yayın, yetki veya belirli bir oyun kanıtı sayma.
3. **Yeni oyun** için `MASTER-PROMPT.txt` dosyasını oku. Fikir gelir gelmez ikinci komut beklemeden araştırmaya başla. **Mevcut oyun** için “RinPlay oyunu analiz edelim.”, “RinPlay projeyi incele.” veya karşılaştırma isteğinde yukarıdaki salt okunur incelemeye geç. Mevcut oyunda “RinPlay başla.” ilk incelemeyi, bilinen çalışmada kaldığın yeri açar. Boş klasörde analiz istenirse hedefi doğrula. Mevcut oyun varken yeni oyun isteği, çelişen kayıtlar veya birden çok hedef varsa önce yerel kanıtları incele. Belirsizlik sürüyorsa tek odaklı soru sor. Çalışmayı sıfırlama.
4. **Devam** için “RinPlay devam et.” komutunda kaydı, onay kapsamını, dersleri ve güncel dosyaları karşılaştır. Yalnız izinli işi sürdür. “RinPlay neredeyiz?”, “RinPlay raporu göster.” ve “RinPlay brifi göster.” sadece bilgi verir. “RinPlay araştırmayı yenile.” yeni bulguları ve etkisini gösterir. “RinPlay kısa komutları bağla.” yalnızca `BASLA.txt` içindeki iki yerel beceri yönlendirmesini ekleme isteğidir. Komutun anlamı belirsizse yazma.

## Her iki akışta

- Aynı işi yeniden tarama. Devam ederken önce durum kaydı ve ilgili bölümle yetin. `studio/SUZGEC.md` §1 ve `node studio/odak.mjs fark <konu>` ile seçilmiş kapsamda değişenleri bul. Değişmeyen kanıtları kimlikle kullan. Yedekleri, adayları ve üretilen klasörleri genel aramadan çıkar.
- Plan, geliştirme, test çıktısı, yedek ve geçmiş paket içinde kalır. Yeniden girişte `.alan/AKTIF.json` varsa önce `studio/SUZGEC.md` §3 ile durumu çöz. Oyuna doğrudan yazma. Yalnız onaylı, sınanmış farkı süzgeçle aktar. Kaldırma ayrıca açık izin ister. “RinPlay v1 R01 adımını geri al.” ilgili geçmiş ve güncel fark doğrulandıktan sonra o adımın geri alınmasını ister.

- Önce yerel kanıtları ve izinli kaynakları kendin incele. Varsayımla eksik doldurma. Gözlem, beyan, hipotez, ölçüm ve bilinmeyeni ayır. Soruyu yalnızca başka yolla çözülemeyen karara indir. Türkiye önceliğini, ilgili dış pazarları, sahibinin keyfini, oyuncu faydasını, adil fiyatı ve kaliteyi koru.
- `studio/UYGULAMA.md` ve `studio/VERI.md` içindeki ilgili kontrolleri uygula. Güncel resmî kaynakları doğrula. Logo, kılavuz, sürüm onayı ve tasarım niyetini önce ara. Bilinenleri yeniden isteme. Son onaylı logo ve varsa kılavuz gerçekten incelenmeden renk, efekt ve markalı çalışma yapma. `node studio/kontrol.mjs --marka` ile kaydı kontrol et.
- Yeni oyunda onaylı güncel brif yalnız prototipi açar. Önceden motor, oyun kodu ve demo yok. Sahibinin oyun testini almadan üretim önerme. Mevcut oyunda sadece seçilen plan adımına verilen açık onay geçerli. İnceleme sırasında proje dosyalarına, kök talimatlara, becerilere ve Git'e yazma. Otomatik denetim izin vermez.
- Salt okunur incelemelerde sohbette kal. Kayıtlı çalışmada anlamlı ilerlemeyi yalnız paket içindeki `docs/STATE.md` dosyasına kaydet. Akış, hedef, sürüm, kanıt, engel, onay kapsamı, son doğrulama ve sıradaki tek işi en fazla 40 satırda tut. Bilinmeyen kaydı veya bağlantıyı izleme, ezme. Salt okunur ortamda sohbetle yetin. Kişisel veri ve gizli bilgileri koru. Harcama, paylaşma, yayımlama ve canlı sisteme müdahale ayrı yetki gerektirir.
