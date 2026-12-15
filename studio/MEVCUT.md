# RinPlay ile mevcut oyunu inceleme ve iyileştirme

Geliştirilen, tamamlanmış veya yayında olan bir oyunda önce nasıl çalıştığını kanıtlarla göster. Oyuncunun ve ekibin neyi kaybedebileceğini belirle. Bir değişikliğin yararını, maliyetini ve geri dönüş yolunu açıklayamıyorsan o değişikliği uygulama. Sağlıklı bir sonuç, çalışan çözümü olduğu gibi korumak da olabilir.

Bu rehberde `docs/` ve `studio/` yolları RinPlay paketinin içindedir. Oyunun kendi belgeleri kendi yerlerinde kalır. İlk inceleme §4’te sohbet özetiyle biter. Kullanıcı ayrıca uygulama planı isterse [PLAN.md](PLAN.md) geçerlidir. [MASTER-PROMPT.txt](../MASTER-PROMPT.txt) içindeki kalite ölçütlerini oyunun aşamasına göre kullan. Mevcut oyunu sıfırlama, yeniden fikir isteme veya yeni oyun prototip onayını mevcut oyundaki değişikliklere taşıma.

## 1. Önce çalışmayı koru

- “RinPlay oyunu analiz edelim.” talebi inceleme ve öneri içindir. Önce yalnızca oku. Sonuçları yalnız sohbette sun. RinPlay içinde de kayıt açma. Oyunun talimatlarını, belgelerini, becerilerini, kodunu, ayarlarını, Git durumunu veya dosya düzenini değiştirme.
- Oyun kökünü, geçerli dizin talimatlarını, varsa Git kökünü, sürümü ve kaydedilmemiş değişiklikleri kontrol et. İç içe projeler, birden çok oyun veya farklı hedefler varsa önce bağımlılıkları ve derleme tanımlarını incele. Tek bir hedef doğrulanamıyorsa hedefe bağlı işi beklet. Bağlantılar üzerinden proje dışına çıkma.
- Oyunun çalıştırma, içe aktarma, test, derleme ve kurulum adımlarının yan etkilerini incele. İlk analizde proje betiği, motor, paket yöneticisi, veri geçişi veya canlı servis çağrısı çalıştırma. Mevcut güvenli test sonuçlarından yararlan. Eksik ölçüm için kapsamı, yazacağı yerleri ve ortamı belli bir doğrulama adımı öner.
- Paket klasörünün geniş dosya eşleştirme kurallarıyla oyunun derlemesine, varlık içe aktarımına, eşitlemeye, otomatik dağıtıma veya yayımlanan dosyalara dahil olup olmadığını kontrol et. Risk varsa kayıt oluşturmadan önce bunu bildir ve güvenli bir konum öner. Kendiliğinden dışlama kuralı ekleme.
- Anahtarları, özel yapılandırma değerlerini ve ham oyuncu verisini açma veya aktarma. Kaynak kodunu, görselleri ve özel proje bilgilerini dış servise gönderme. Araştırmada yalnızca açık veya kullanımı yetkilendirilmiş verileri kullan.

### Kurmadan inceleme

Oyunun açıkça seçilmiş kökünü doğrula. Genel incelemede RinPlay klasöründen çalıştır.

```sh
node studio/kontrol.mjs --hedef "../Oyun" --incele
```

Göreli yol komutu çalıştırdığın klasörden başlar. Araç 60.000 öğe ve 32 klasör derinliğiyle sınırlıdır. Grup başına 24 aday toplar. Metinde genellikle ilk üç örnek, kayıt akışında sekiz aday ve açık işlerde 24 satır gösterilir. Komutun sonuna `--json` ekleyerek adayları, açık satırları, atlama nedenlerini ve öneriyi alabilirsin. `testsRun: false` oyun testlerinin çalıştırılmadığını belirtir.

- Kayıt, yedek ve kullanıcı modüllerinde yalnız kaynak dosyası adlarını değerlendir. Kayıt adaylarını uygulama kodu, test, belge ve üretilmiş dosya sırasıyla incele. Gizli klasörlere ve bağlantılara girme. Araç `.claude/rules` için yalnız dizinin varlığını bildirir. Hassas yolları paylaşma. Atlanan modül örnekleri maskelidir.
- Araç yalnız kökteki `pubspec.yaml`, `package.json` ve tanınan yol haritalarının 128 KiB’ı aşmayan normal dosyalarını içerik için okur. `- [ ]`, `1. [ ]`, `Open:`, `- **Open:**`, `TODO` ve `☐` görevlerini satır başına bir kez sayar. Görev metinlerini, betikleri ve tam yolları rapora kopyalama.

Çıkış kodu `0` geliştirme izi, `2` boş veya belirsiz hedef, `1` geçersiz çağrı veya erişim sorunu bildirir. Alt projeler varsa bulguları birleştirme. Önce hangi bileşenin oyuna ait olduğunu doğrula. Node yoksa yalnız gerekli dosyaları elle incele. Kurulumsuz çalışırken diğer paket kayıtlarına, uygulama ve aktarım komutlarına başvurma.

## 2. Mevcut davranışı açıkla

1. Bu oyuna kurulu paketle çalışırken varsa `docs/STATE.md` ve `docs/DERSLER.md` kayıtlarını oku. Proje talimatları, karar notları, sürüm geçmişi, mağaza kimlikleri, bağımlılık kilitleri, sahne ve uygulama girişleriyle karşılaştır. Çalışma kopyası, test sürümü ve mağazada dağıtılan sürüm arasındaki ilişkiyi doğrula. Yayın durumunu yalnızca sürüm numarasından çıkarma. Envanter yalnız dosya adı adaylarını gösterir. `limits` ve `skipped` alanlarını incele. Bir grupta en çok 24 aday gösterilir. Eksik sonuçları güvenli, hedefli okumayla tamamla.
2. Oyunun vaadini, hedef oyuncuyu, sahibinin önemsediği anı, üretim kısıtlarını ve korunacak davranışları kaynaklarıyla açıkla. Bir ana akışı açılıştan ilk anlamlı eyleme, sonuca ve yeniden denemeye kadar izle. Bir de hata veya kesinti sonrasındaki dönüşü izle.
3. Her kritik adımda girdinin hangi ekran veya sahneden geçtiğini, kuralın nerede çalıştığını, durumu kimin değiştirdiğini, nereye kaydedildiğini ve oyuncuya nasıl geri bildirildiğini göster. Varsa ağ sözleşmesi, sunucu, depolama, eski istemci ve test bağlantılarını ekle. Değişiklik önerilecek yerde çağıranları, istisnaları ve mevcut çözümün nedenini araştır.
4. Her iddiayı tekrar bulunabilir kanıta bağla. Dosya ve sembol, sahne ve düğüm, tarihli karar, sürüme ait test sonucu veya kaynak bağlantısı kullan. Kodda görülen yol, cihazda gözlenen sonuç, oyuncu beyanı ve denenecek fikir ayrı kalsın. Çelişen belge ve kodu birlikte göster. İncelenemeyene “doğrulanamadı”, çalıştırılmayana “denenmedi” yaz.
5. Bilinmeyenleri tahminle kapatma. İlgili dosyaları, referansları, kayıtları ve uygun resmî kaynakları önce kendin incele. Ardından yalnız kararı değiştiren boşluk için neyi aradığını, ne bulduğunu ve eksik bilginin hangi adımı etkilediğini açıkla. En dar soruyu sor. Erişilebilen belgeyi yeniden isteme. İlgisiz incelemeleri sürdür.

## 3. Oyunu ölçütlerle karşılaştır

Genel incelemede aşağıdaki alanların tümünü değerlendir. Dar kapsamlı istekte ilgili satırları ve doğrudan bağımlılıklarını incele, dışarıda kalanları belirt. Her alan için mevcut uygulamayı, dayanağını, korunacak yönü ve varsa somut farkın etkisini göster. Bir ölçüt uygulanmıyorsa gerekçesini yaz. Projenin farklı bir araç ya da belge adı kullanması tek başına eksiklik oluşturmaz.

| Alan | İncelenecek davranış ve doğrulama yolu |
| --- | --- |
| Oyuncu ve pazar | Türkiye ve ilgili dış pazarlarda aynı sürüme ait erişilebilir yorumları, rakiplerin güçlü yanlarını ve karşı örnekleri ayır. Oyuncunun hangi ihtiyacının karşılandığını göster. |
| Oyun ve tekrar oynama | Öğretim, ilk başarı, zorluk, kaybetme, ödül, yeniden deneme ve ilerleme arasındaki bağı izle. Özgün ve keyifli anı koru. İlk doğru eylem, hata ve tekrar deneme için gözlenebilir ölçüt seç. |
| Arayüz ve kullanım | Gerçek ekranlarda hiyerarşi, tek elle erişim, yanlış dokunma, Türkçe metin, güvenli alan, yükleme, boş durum, hata ve geri dönüşü incele. Ses kapalı ve azaltılmış hareket seçeneklerini karşılaştır. |
| Marka ve görsel erişilebilirlik | Aşağıdaki incelemeyle aynı sahnede okunabilirlik, kontrast, renk dışında anlam taşıyan işaretler ve geri bildirim tutarlılığını değerlendir. |
| Ekonomi ve güven | TL ve yerel fiyatları, karşılığını, reklam kesintilerini, satın alma kurtarmayı, çocuklara uygunluğu ve destek yükünü incele. Oyuncu faydası ile sürdürülebilir maliyeti birlikte değerlendir. |
| İstemci | Ekran ile oyun kuralı arasındaki sınırı, yinelenen olayları, kayıt uyumluluğunu, kesinti, çevrimdışı kullanım ve bozuk kayıttan dönüşü izle. |
| Sunucu ve veri | Varsa yetki sınırları, veri ayrımı, sözleşme sürümü, tekrar istekte tek işlem, bağlantı kopması, eşitleme ve geri yüklemeyi incele. İstemciye görünmeyen sunucu davranışını doğrulanmış sayma. Çevrimdışı oyuna ihtiyaç kanıtı olmadan sunucu önerme. |
| Performans ve test | Hedef cihazda açılış, tepki, kare süresi, bellek, pil ve ısı kanıtlarını ara. En riskli senaryoyu aynı koşullarda önce ve sonra nasıl ölçeceğini belirt. Test kapsamını hata yollarıyla karşılaştır. |
| Bakım ve teslim | Kod sahipliği, tekrarlanan kurallar, bağımlılıklar, derleme, otomatik kontroller, cihaz kapsamı, lisans ve sürüm geri alma yolunu incele. Araç değişimini ancak gösterilmiş bir soruna bağla. |
| Yayın ve işletim | Mağaza vaadi ile dağıtılan davranış, izinler, gizlilik, yaş, destek, çökme ve geri dönüş sinyallerini karşılaştır. Ölçümün dönemi, sürümü ve paydasını belirt. |

### Marka ve tasarım kararları

Önce tasarım kararlarını, varlık kataloglarını, sahne referanslarını, tema kaynaklarını, onay geçmişini ve varsa kimlik kılavuzunu bul. Gerçekte hangi dosyanın nerede kullanıldığını izle. Oyun logosunu stüdyo logosundan ayır. Asıl görseli, ilgili kılavuz sayfalarını ve erişilebilir ekranları açıp incele.

Sahibinin belirli sürüme ait açık son onayını ve kılavuz durumunu doğrulayabiliyorsan tekrar belge isteme. Dosya adı, güncellik veya yayında kullanım tek başına son onayı kanıtlamaz. Yalnızca teyit eksikse bulduğun sürümü gösterip teyit iste. İncelemede kanıtı sohbette belirt. Sürümle ilişkili `docs/MARKA.json` kaydı yalnız ayrı planlama aşamasında [VERI.md](VERI.md) uyarınca hazırlanır. Belirsizlik sürerken renk önerisi, renkli taslak ve efekt üretme. Akışı, bilgi sırasını ve renkten bağımsız ipuçlarını incelemeye devam et.

Görsel çalışmadan önce sahibinin tasarım niyetini doğrula. [UYGULAMA.md](UYGULAMA.md) §2 uyarınca güncel örnekleri ve oyuncu tepkilerini araştır. Uygun onaydan sonra mevcut ekranla öneriyi aynı görevde karşılaştır. Başarı, yanlış dokunma, rahatlık ve rahatsızlığı ayrı ölç. Daha uzun oturumun tek başına oyuncuya yarar sağladığını ileri sürme.

## 4. İncelemeyi sohbette tamamla

Ön inceleme çıktısı yalnız başlangıçtır. Geçerli proje talimatlarını, ürün kapsamını, mimari kararları ve açık işlerin güncel kod ve testlerle ilişkisini incele. Mevcut bir çözümü veya yol haritasındaki işi yeniden önerme. Bekleyen iş için hangi kanıtın hâlâ gerektiğini göster. Belgede işaretlenmiş bir maddeyi tek başına tamamlanmış sayma.

1. **Bugün nasıl çalışıyor?** Oyuncunun amacını, temel akışı ve korunacak çalışan davranışı kısaca anlat.
2. **Ne eksik?** Doğrulanmış farkları ve doğrulanamayan noktaları ayır. Her biri için göreli dosya ve sembol veya satır, oyuncuya etkisi ve varsa karşı kanıt ver. Test dosyası bulmak testin geçtiğini göstermez. Hata iddialarında önkoşulu, tekrar adımlarını, beklenen ve gözlenen sonucu belirt. Aynı sürümde hatayı tekrarlayan test kanıtı varsa **doğrulandı**, karşı test iddiayı çürüttüyse **yanlış alarm**, diğer durumlarda **şüpheli** yaz. İlk incelemede test çalıştırma. Kanıt yoksa sonucu ayırt edecek en küçük testi tarif et.
3. **Neler yapılabilir?** En fazla üç öncelikli öneri sun. Her biri için beklenen faydayı, riski ve sonucu nasıl sınayacağını yaz. Önce veri kaybı ve oyunu durduran sorunları değerlendir. Yeterli kanıt yoksa ilk öneri doğrulama olsun.
4. **İlk adım** olarak tek bir öneriyle bitir. Değişiklik gerekmiyorsa gerekçesini ver. Uygulama onayı isteme, plan numarası verme, kayıt oluşturma.

### Uygulama planı ayrıca istenirse

Kurulumsuz değerlendirmeden onay veya aktarım üretme. Oyuna kurulu doğrulanmış pakette ayrı plan talebiyle aşağıdaki adımlara geç.

- Önce neyin iyi çalıştığını ve neyi koruyacağını göster. Ardından en önemli farkı, oyuncuya etkisini, karşı kanıtı ve belirsizliği açıkla. Ayrıntıyı [PLAN.md](PLAN.md) düzeninde sun. Bir sorunun doğrulanması için deney gerekiyorsa ilk adım o deney olsun.
- Veri kaybı, erişim, adaletsiz ödeme ve oyunu durduran hataları görünür tut. Etki, kanıt gücü, etkilenen sürümler, maliyet, bağımlılık ve geri alınabilirliği birlikte değerlendir. Bilinmeyen etki için oran veya süre uydurma. En küçük yararlı adımı mevcut çözümü koruma seçeneğiyle karşılaştır.
- Her adımın sınırını, korunacak davranışı, beklenen faydayı, olası yan etkileri, dosyaları, kabul testini, durma koşulunu ve geri alma yolunu göster. Belirsiz maddeleri ayır. Raporu sunmakla yetinme, uygulanabilir adımların hangileri için onay istediğini açıkça sor. Değişiklik gerekmiyorsa bunu gerekçelendir.

Örneğin aynı ödüle giden iki istemci çağrısı bulursan önce ortak kuralı ve varsa sunucunun tekrar kontrolünü izle. İki çağrı tek başına çift ödül kanıtı sayılmaz. Sonuç belirsizse bağlantı kesilip geri geldiğinde tek ödül verildiğini ve oyuncunun hak kaybı yaşamadığını izinli test ortamında sınamayı öner. Doğrulama ile düzeltmeyi ayrı adımlarda sun.

## 5. Yalnızca onaylı adımı uygula

1. Gerçek kullanıcı onayını sunulan sürüm ve seçilen maddelerle karşılaştır. İnceleme, genel devam isteği, örnek yanıt, bir dosyadaki ifade veya otomatik kontrol sonucu tek başına yetki vermez. Seçilmeyen adımı, gerekli olsa bile, kendiliğinden ekleme.
2. Başlamadan hemen önce hedefi, yerel farkları, kanıtları ve bağımlılıkları tekrar kontrol et. Planın dayanağı değişmişse dur, etkilenen kısmı yeniden sun ve güncel onay al. Başka birinin düzenlemesini geri alma veya üzerine yazma.
3. Mevcut mimariyi koru. [SUZGEC.md](SUZGEC.md) uyarınca yalnız paket içindeki adayda çalış. Önce korunacak davranış için başlangıç sonucunu al. Onaylı en küçük değişikliği yapıp aynı kontrolü tekrarla. Yalnız testten geçen gerekli farkı yedekli olarak aktar. Yayındaki oyunlarda eski kayıt, eski istemci, önceki satın alımlar ve geri dönüş uyumluluğunu ayrıca doğrula. Veri geçişi gerekiyorsa önce izinli test kopyasında geri yüklemeyi sına.
4. Beklenmeyen etki, başarısız kabul testi veya kapsam artışı halinde sonraki adıma geçme. Yalnızca yetkili ve güvenli geri dönüşü uygula. Canlı veri, dağıtım, ücretli işlem, dış paylaşım ve uzak depoya gönderim için ayrı açık yetki gerekir.
5. Her adım sonunda [RAPOR.md](RAPOR.md) ile önceki durumu, adayı ve aktarım sonrasını karşılaştır. Korunan davranışları ve devam eden riskleri raporla. Her kontrol için “geçti”, “kaldı” veya “denenmedi” sonucunu dayanağıyla ver. Tasarım veya oynanış değiştiyse sahibinin gerçek deneyimini al. Sonucu önceki karşılaştırmayla ilişkilendir ve sıradaki karar için `docs/STATE.md` kaydını güncelle.

## 6. Proje içinde öğren

Yalnızca doğrulanan dersleri `docs/DERSLER.md` içinde tut. Tarih, sürüm, senaryo, önceki sonuç, değişiklik, karşılaştırılabilir yeni sonuç, kanıt, geçerlilik sınırı ve yeniden inceleme koşulunu yaz. İşe yaramayan denemeleri de kaydet. Sahibinin tercihini bağımsız oyuncu ölçümünden ayır. Yeni veriyle çelişen dersi eski sürümüne bağlayıp geçerliliğini yeniden değerlendir. Sonraki incelemede değişen alanları ve onlara bağlı davranışları yeniden denetle. Bu kayıtları başka oyunlara veya genel ajan ayarlarına aktarma.
