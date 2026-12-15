# RinPlay kanıt ve karar kaydı

Bu dosya ajana yöneliktir. Kullanıcıdan JSON hazırlamasını isteme. Dosyaları yalnızca ilgili aşamada, UTF-8 olarak RinPlay paket kökündeki docs/ dizininde üret. Başlangıçta hazır veri veya onay yoktur. Ham yorum, ad, hesap bilgisi, tanımlayıcı içeren ekran görüntüsü ya da erişim anahtarı kaydetme. Anonim, gerekli ve kısa notlarla çalış. Oyunun kendi docs/ dizini yalnızca bilgi kaynağıdır. Yeni oyun brifi ve prototip onayı bu belgede tanımlanır. Mevcut oyunun ilk incelemesinde [MEVCUT.md](MEVCUT.md) uyarınca kanıtları yalnız sohbette göster. Aşağıdaki dosyaları oluşturma. Ayrıca istenen uygulama planı ve adım onayları için [PLAN.md](PLAN.md) geçerlidir. Onaylar birbirinin yerine geçmez.

## 1. KANIT.jsonl

Her satırda tek bir JSON nesnesi. Alan adlarını değiştirme. Aşağıdaki şemalarda açılı parantezli ifadeler yapıyı anlatır. Örnekleri kanıt olarak kullanma.

    {"id":"<K0001>","kind":"<tür>","subject":"<oyun veya konu>","ref":"<kaynak>","seen":"<YYYY-MM-DD>","date":null,"store":null,"market":null,"lang":null,"version":null,"locator":null,"stars":null,"themes":[],"summary":"<kısa Türkçe gözlem>"}

- id kalıcı ve benzersiz. subject aynı oyun için sabit. Mağaza kimlikleri ve farklı dildeki adlar ANALIZ.md içinde eşleşsin.
- kind yalnızca review (mağaza yorumu), listing (mağaza sayfası), community (topluluk), video, test (gerçek cihaz gözlemi), official (resmî kaynak), research (diğer çalışma) veya owner (kullanıcının paylaştığı içerik). Tahmini ve kendi hipotezini gözlem gibi yazma.
- ref eriştiğin asıl HTTP(S) sayfa bağlantısı veya mevcut anonim not, örneğin docs/TEST-A.md. Yerel not adı Latin harfleri, rakam, tire ve alt çizgi içerebilir. seen erişim tarihi, date kaynağın kendi tarihi. Bilinmeyenler null. Erişmediğin sayfayı ekleme.
- owner için medium alanı screenshot, recording veya explanation olmalı. ref alanında yalnızca docs/KATKI-A.md gibi, gerçekten yazılmış anonim bir yerel not kullan. Hangi soruyu yanıtladığını, gözlemi, varsa ülke ve sürümü, dışarıdan doğrulanamayan kısmı ve karara etkisini yaz. Ham ekran görüntüsü, hesap adı veya ödeme bilgisi depolama. Katkıyı bağımsız mağaza yorumu ya da kendi cihaz testin olarak ikinci kez sayma. Kaynağı ayrıca doğrularsan aynı iddiayı tek kanıt kümesinde ilişkilendir.
- review için store değeri google veya apple. market biliniyorsa iki büyük harfle vitrin ülke kodu (Türkiye için TR), lang içerik dili, version bilinen sürüm, stars tam sayı 1–5 veya null. locator tekrar bulunabilir anonim konumdur. Kişisel tanımlayıcı içermeyen sabit kaynak bağlantısı yoksa seçme yöntemi, tarih ve anonim metin özetiyle türetilen kısa parmak izi kullan. Aynı yorumu başka vitrin veya çeviride tekrar sayma. Rastgele satır sayısını konum diye kullanma.
- themes aynı anda olumlu ve olumsuz etiketler taşıyabilir. Örneğin kontrol/olumlu ve reklam/olumsuz. Yıldızdan otomatik çıkarım yapma. Temalar için tutarlı Türkçe terimler kullan. Denetim aracı her oyun, mağaza ve vitrin için yıldız dağılımını ve her temaya değinen benzersiz yorum sayısını raporlar. Bunlar örneklem sayılarıdır. Dönem ve sürüm ayrımlarını ayrıca ANALIZ.md içinde yap. Video için locator zaman aralığı, test için ref gerçek cihaz koşullarını içeren anonim not olsun.

## 2. ANALIZ.md ve BRIF.md

Analizde örnekleme günlüğü, rakip karşılaştırmaları, ülke ve sürüm farkları, kaynak kimlikleri, karşı kanıt, güven ve eksik verinin etkisi yer alsın. İnsanların okuyacağı karşılaştırma tablosunda doğrudan kaynak bağlantılarını da ver. Farklı pazar ve dönemleri karıştırma. Düşük örneklem ve dengeli yıldız dağılımı pazar payı veya genel yaygınlık kanıtı değildir.

Brifte MASTER-PROMPT.txt bölüm 7'deki on başlığı sıra ile kullan. Her başlık “## 1. Oyuncu ve pazar” biçiminde, ayrı satırda olsun. Alt bölümler için ### kullan. İlk satıra “# Ürün brifi v1” gibi sürümlü başlık ekle. Araştırma, ticaret ve teknik kararlar kısa özette birleşsin. Seçilmemiş bir yön için onay isteme.

## 2A. Renk çalışması öncesi marka incelemesi

Ajan ilk renk çalışmasından önce gerçek logo ve varsa kılavuzu önce kendisi bulur, yalnız eksik kalanları ister, görsel olarak inceler ve docs/MARKA.json içine aşağıdaki biçimde kaydeder. Bu iş için kullanıcının teknik dosya hazırlaması gerekmez. Dosya yoksa renk çalışması bekler. Paket boş marka onayıyla gelmez.

    {
      "logoVersion": "<sahibinin onayladığı dosyaya özgü sürüm>",
      "finalConfirmed": false,
      "guideStatus": "pending",
      "guideVersion": null,
      "review": null
    }

- finalConfirmed yalnızca kullanıcı o sürümün son hâlini açıkça belirttiğinde true olur. Dosya adı tek başına kanıt değildir. guideStatus bilinmiyorsa pending, mevcutsa provided ve sürümü guideVersion, kullanıcı olmadığını belirttiyse none ve guideVersion null olur. Önceden belgelenmiş açık kullanıcı teyidinin dayanağını ve sürümünü not et. Dosya adına göre teyit üretme.
- Dosya değişikliklerini ayırt edecek sürüm referansı kullan. Erişilebilir yerel varlıklar için mümkünse dosya özetini, yalnız sohbet eki varsa ek sürümü ve teyit tarihini kullan. Kaynak değiştiğinde ilgili sürümü güncelle. Yeni logo gelince finalConfirmed değerini yeniden teyit et. Eski incelemenin sürümünü kendiliğinden güncelleme.
- Gerçek incelemeden sonra review alanı date (YYYY-MM-DD), logoVersion, logoFindings, guideStatus, guideVersion ve guideFindings içeren nesne olur. İncelenen dosyaların sürüm ve durumları güncel kayıtla aynı olmalıdır. logoFindings somut gözlemler içermeli. Kılavuz varsa guideFindings ilgili sayfalardan alınan uygulanabilir kuralları içermeli. Yoksa null olabilir. Okuyamadığın içeriğe dair sonuç yazma.
- `node studio/kontrol.mjs --marka` yalnız bu kaydı inceler. 0 eşleşen kayıt, 2 inceleme bekleniyor, 1 bozuk kayıt anlamındadır. Araç kaynak dosyayı görmez ve görüntü incelemesi yapmaz. Gerçek içerik ve sürüm kontrolü ajanın görevidir. Node yoksa aynı koşulları elle doğrula.
- İşlev akışı ve renksiz kroki marka beklerken sürebilir. Kullanıcı açıkça yalnız renksiz denemeyi onaylarsa görsel kapsam wireframe olarak yazılır. Bu onay renkli tasarıma izin vermez. Renkli çalışma için son logo kontrolü tamamlanmalı. Markalı prototipe geçişte güncel brif, marka sürümü ve onay eşleşmelidir.

## 3. KARAR.json

Brifin makine tarafından kontrol edilecek sayısal ve izlenebilir bölümüdür. İlk onaydan önce oluştur. Başlıktaki sürüm ile version aynı olmalı. Kararın insan tarafından okunabilir anlamını brifte açıkla.

    {
      "version": "v1",
      "direction": "<anlatılan oyun fikrinin özü>",
      "category": "<oyun kategorisi ve gerekçesi>",
      "audience": "<hedef kitle ve bağlam>",
      "competitors": "<benzer oyunlar ve karşılaştırma gerekçesi>",
      "primaryMarket": "TR",
      "international": "<ayrı dış pazar karşılaştırması veya giderilecek eksik>",
      "creatorJoy": "<sahibinin keyif beklentisi ve bunu nasıl sınayacağı>",
      "playerValue": "<hedef oyuncu için fayda ve kabul ölçütü>",
      "fairPrice": "<adil TL fiyatı ile sürdürülebilir kazancın nasıl sınanacağı>",
      "delivery": {
        "visualScope": "<brand veya wireframe>",
        "designEvidence": ["<K...>"],
        "motionPlan": "<oyuncu faydası, tetikleyici, sade seçenek ve karşılaştırma>",
        "designInput": "<kullanıcının tasarım tercihi veya açıkça modele bıraktığı karar>",
        "originality": "<referanstan öğrenilen ilke ve oyuna özel farklı çözüm>",
        "firstTest": "<ilk tasarım denemesi ve oyuncu testinin kabul ölçütü>",
        "client": "<kritik davranışın tek sahibi, UI ve veri akışı>",
        "backend": "<sunucu ihtiyacı, gerekçesi ve yeniden değerlendirme koşulu>",
        "performance": "<cihaz sınıfı, ölçülebilir bütçeler ve ölçüm senaryosu>",
        "sources": "<tarihli resmî kaynak kimlikleri ve varsa doğrulama engeli>"
      },
      "blockers": [],
      "limits": [],
      "tests": [
        {"goal":"parity","evidence":["<K...>"],"need":"<ihtiyaç>","solution":"<karar>","target":"<eşik>","method":"<test>","ifFail":"<karar>"},
        {"goal":"edge","evidence":["<K...>"],"need":"<ihtiyaç>","solution":"<karar>","target":"<eşik>","method":"<test>","ifFail":"<karar>"}
      ],
      "markets": [],
      "measurementPlan": "<sayı yoksa nasıl ve ne zaman ölçülecek>"
    }

- visualScope normal renkli çalışma için brand olmalıdır. wireframe yalnızca renksiz denemeye özgüdür. designEvidence değerleri tasarımla ilgili gerçek kanıtların KANIT.jsonl ve ANALIZ.md içindeki ortak kimlikleridir. Güncel talep, kullanım ve görsel tercih iddialarını kanıttan ayır. motionPlan hareket eklememe kararını ve gerekçesini de içerebilir.
- delivery alanlarını studio/UYGULAMA.md uyarınca oyuna özgü yaz. Dosya bağlantısı ve somut karar yeterli. Teknik kaynakları KANIT.jsonl içinde official türünde kaydet. Yalnızca eriştiğin sayfaları kaynak göster. Erişilemeyen kritik bilgileri blockers veya limits içinde gerekçelendir. İlk tasarım hakkında kullanıcının görüşünü al. Henüz gerçekleşmemiş prototip testinin sonucunu yazma. GitHub bağlantı durumunu değişken olduğu için STATE.md içinde tut.
- Karar alanları kısa özetlerdir. Tahmini açıkça etiketle. Sahibinin gerçekten oynayıp beğendiğini ancak kendisi denedikten ve söyledikten sonra kaydet. Prototip öncesinde onun dile getirdiği beklentiyi veya açık bir test planını kullan. Türkiye araştırması ve uluslararası karşılaştırma ayrı ele alınır. Yalnızca yabancı/ülkesi bilinmeyen yorum bulunan bir mağaza için limits içinde TR ile birlikte google veya apple adını, karara etkisini ve destek yöntemini yaz. Önemli eksiklerde doğrudan kullanıcıya sor.
- blockers prototip için kararı açık kalan maddelerin metin listesidir. limits kanıtın sınırı, karara etkisi ve telafi planıdır. Eksik mağazayı google veya apple olarak adıyla yaz. İki mağazadan birine erişilemiyorsa veri uydurma. O boşluk öneriyi geçersiz kılıyorsa blockers içine de al. Kritik olmayan açığı kullanıcıya göster.
- parity rakip kalitesini yakalama, edge özgün üstünlük hedefi. İki ayrı test tanımı gerekir. evidence kimlikleri hem defterde hem ANALIZ.md içinde yer almalı. Çıkarımı gözlemden ayır. Testin kendisi henüz sonuç değildir.
- markets içinde her ülke, platform, dönem ve para birimi birleşimi için bir nesne tut. Karşılaştırdığın tüm pazarları sayıya zorlamadan dayanağı olanları hesapla. Her nesnede country (iki büyük harf, Türkiye için TR), platform, currency (Türkiye için TRY), horizon ve basis metinleri ile low, base, high senaryo nesneleri bulunur. basis kaynak kimliklerini ve senaryoların dayanağını açıklar. Üç senaryonun her birinde altı sayısal alan bulunur. Farklı satış seçeneklerini aynı pazarda hesaplarken her birini ayrı nesne olarak yaz ve benzersiz bir offer metni ekle. Aynı satış seçeneğinde low, base ve high talep/maliyet belirsizliğini gösterir. Fiyat seçeneklerinin kendisini bu üç senaryoyla karıştırma. Bir ürünün brüt satış fiyatını doğrudan storeNet alanına koyma.

| Alan | Tanım |
| --- | --- |
| fixed | Aynı kapsama atanan sabit maliyet. Ortak maliyeti ülkeler arasında iki kez toplama. |
| storeNet | Aynı dönem için toplam net mağaza gelirinin tüm kurulumlara bölümü |
| adNet | Net reklam gelirinin tüm kurulumlara bölümü |
| variable | Ücretli edinme hariç kurulum başına değişken maliyet |
| paidShare | Ücretli kurulumların tüm kurulumlara oranı, 0–1 |
| cpi | Ücretli edinme harcamasının yalnız ücretli kurulumlara bölümü |

Tüm parasal alanlar aynı para biriminde, sonlu ve negatif olmayan sayılardır. Birim başına net zarar veya farklı gelir kalemleri bu basit modele uymuyorsa zorla dönüştürme. Ayrı hesapla ve sınırlamayı belirt. markets boşsa measurementPlan ile veri açığını doğrula. Eksik tutarı sıfır varsayma. Araç kârı veya pazar büyüklüğünü tahmin etmez.

## 4. Onay akışı

Paket kökünden Node.js mevcutsa `node studio/kontrol.mjs` çalıştır. Denetim yerel Git bilgisine de bakar. Yalnız Git kontrolü için `node studio/kontrol.mjs --repo` kullan. Bu kipte sıfır çıkış kodu kontrolün çalıştığını gösterir, uzak erişimi doğrulamaz. Ağ çağrısı, ek paket veya yazma işlemi yoktur. Çıkış 2 henüz tamamlanmamış çalışma veya onay bekleme, 1 tutarsız kayıt, 0 prototip onay kaydıyla biçimsel eşleşmedir. Program kendisi onay veremez. Node yoksa aynı kontrolü elle yap. Kurulum şartı koyma.

1. Engelleri kapat. Veri sınırlarını ve olumsuz senaryoyu saklamadan özeti, sürümü ve karar gerektiren noktaları göster. Kullanıcıya gösterdiğin sürümün SHA-256 değerini STATE.md içine kaydet. Node yoksa tarihli ve sürümlü brif kopyasıyla aynı kapsamı elle karşılaştır.
2. Yalnızca kullanıcının bu sürüme açık onayı geldikten sonra docs/ONAY.json oluştur. version, date (YYYY-MM-DD), scope (prototype), message (RinPlay ile başlayan, v1 gibi bağımsız sürümü içeren gerçek onay komutu, kişisel veriler çıkarılmış), fingerprint (sunulan SHA-256) alanlarını yaz. Node bulunmayan bir oturumda elle verilen onayı daha sonra asıl belgeyle karşılaştırmadan parmak izi üretme.
3. Araç brif metni, ayrıştırılmış karar nesnesi ve brand kapsamı için MARKA.json incelemesini birlikte denetler. Onaydan sonra bağlı sürümü sabit tut. Yeni çalışma taslağını ayrı tut. Onay kapsamını değiştiren bir karar varsa eski onayı arşivle, yeni sürüm göster. Salt yazım düzeltmesini sonraki sürüm için ayır. Yeni kanıt mevcut kararı çürütüyorsa parmak izi eşleşse bile dur ve kullanıcıya bildir.
4. Bu denetim otomatik erişim engeli veya dijital imza değildir. Kaynakların gerçekten incelendiğini, örneklem kalitesini, metnin doğruluğunu ve kullanıcının onayını ajanın ayrıca doğrulaması gerekir.

## 5. Güncel resmî kaynaklara başlangıç noktaları

Karar anında bağlantıları yeniden aç. Tarih, ülke ve uygulanabilirliği kontrol et. Doğrulayamadığın şartları kesin diye yazma.

- [Google Play yorum API'si](https://developers.google.com/android-publisher/reply-to-reviews) ve [Apple yorum yönetimi](https://developer.apple.com/help/app-store-connect/monitor-ratings-and-reviews/view-ratings-and-reviews/) geliştiricinin yönettiği uygulamalar içindir. Rakip verisini açık veya yetkilendirilmiş kaynaklardan edin.
- [Google Play politikaları](https://play.google/developer-content-policy/) ve [App Store inceleme kuralları](https://developer.apple.com/app-store/review/guidelines/)
- [Google Play mağaza denemeleri](https://google.play/business/store-listing-experiments/) ve [Apple ürün sayfası optimizasyonu](https://developer.apple.com/app-store/product-page-optimization/)
- [WIPO Global Brand Database](https://www.wipo.int/en/web/global-brand-database) ve seçilen ülkelerin resmî marka sicilleri.
