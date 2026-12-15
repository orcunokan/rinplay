# RinPlay • Dosya seçimi ve güvenli aktarım

Komutlar RinPlay dizininden çalışır. Kullanıcının sohbet komutları RinPlay ile başlar. Araçları ajan çalıştırır.

## 1. İşe göre oku

- Durum sorusunda yalnızca `docs/STATE.md`, ilgili karar ve gerekirse `node studio/kontrol.mjs --suzgec durum` yeterlidir. Arşiv, yedek, tüm yorumlar veya bütün talimatları tekrar okuma. İlk hedef belirsizse `--kisa` ilk geliştirme izinde veya 500 öğede durur. `--envanter` ilk kapsamlı inceleme veya gerçekten değişen proje yapısı içindir.
- Bir görevde önce ilgili simgeleri, çağıranları ve testleri bul. Metni satır aralığıyla oku. Seçim nedenini, bağımlılıkları ve kontrol sonucunu yalnız kayıtlı çalışmada STATE içine yaz. Kanıtı kopyalamak yerine kimliğine bağla. Uzun test çıktılarını yalnız hatanın ilgili bölümüne indir.
- Yalnız kayıtlı plan çalışmasında örneğin `node studio/odak.mjs kaydet menu ui/menu.ts tests/menu.mjs` çalıştır. Bir sonraki turda `node studio/odak.mjs fark menu` yalnız bu yolların üst verisini kontrol eder. İlk 20 farkı gösterir. Değişenleri ve etkilenen bağımlılıkları incele, ardından listenin tamamını yeniden kaydet. Dosya listesini değişiklikleri incelemeden yenileme. Konuları küçük tut.
- Bu dizin bir hız ipucudur. Liste dışı yeni dosyaları bulamaz. Yeni görev, sürüm, dal, bağımlılık, sıra dışı test sonucu veya eksik kapsamda hedefli aramayı yenile. Zaman damgasından içerik eşitliği, test başarısı veya yetki çıkarma. Onay ve aktarım için seçilen girdiler yeniden özetlenir.

## 2. Uygulama sınırı

Önce [PLAN.md](PLAN.md) ve kullanıcı onayı gerekir. Planlar ve sonuçlar `docs/plan/`, özel yerel çalışma kopyaları `.alan/` altındadır. Eski oyun belgelerini yerinde oku, taşıma veya silme. Oyunda geçici plan, test kopyası veya yedek oluşturma. `.alan/` Git dışlaması oluşturulur. Paket ve kayıtların derleme, dış paylaşım veya eşitlemeye girmediğini ayrıca kontrol et.

- `watch` adayı sınamak için gerekli mevcut girdiler, test betikleri, karar dayanakları ve bağımlılıklardır. `files` yalnız aktarılacak tam yollardır. Bir dosya değişmeyecekse salt okunur girdidir. `remove` isteğe bağlı olarak `files` içindeki kaldırılacak dosyaları tek tek belirtir. Eksik aday silme talimatı değildir.
- Kaldırma ancak kullanımı, sahne ve yapılandırma referansları, dinamik yükleme, eski sürüm ve geri dönüş gereksinimi incelenmişse önerilir. Gerekçeyi, bağımlılık kontrolünü ve geri dönüşü raporda göster. Açıkça listelenmiş kaldırmaya ayrıca onay al. Örnek komut “RinPlay v1 R01 adımını onaylıyorum, listedekileri kaldır ve uygula.” Eski kayıtları, dersleri, onayları ve yedekleri kendiliğinden temizleme.
- `command` örneğin `["node","tests/smoke.mjs"]` biçiminde, incelenmiş ve onaylı test programı ile parametreleridir. Hem adayda hem gerçek oyunda aynı görevi sınamalı. Başarısızlıkta sıfır dışı kod döndürmeli. Çalışma dizini sırasıyla aday ve oyundur. `RINPLAY_PHASE` değeri aday veya oyun olur. İkinci çalıştırma salt okunur olmalı. Oyun betiğini veya dışarıdan gelen komutu körlemesine çalıştırma. Ağ, kurulum, kişisel veri, canlı servis, arka plan işi ve oyun klasörüne yazma yasaktır. Test süreci işletim sistemi düzeyinde yalıtılmaz. Bu koşullar doğrulanamıyorsa aktarımı beklet. Varsayılan sınırlar test başına 120 saniye ve çıktı akışı başına 1 MiB. Gerekirse onaydan önce ilgili adımda tam sayı olarak `timeoutSeconds` (1–1800) ve `outputMiB` (1–16) belirt. İki aşamada aynı sınırlar kullanılır. Daha uzun derlemeleri önce ayrı, izinli ve yalıtılmış ortamda yap.
- Önce tüm yazıcıları durdur. Başlangıç davranışını mevcut kanıt veya izinli kopya testiyle doğrula. Oyun kaynaklarını düzenleyicide doğrudan değiştirme. Bu araç normal yerel dosyalar içindir. Bağlantılar, özel izinler, açık veritabanı, canlı sistem, gizli bilgi, aynı dizindeki eşzamanlı değişiklikler veya farklı diskler varsa dur.

## 3. Tek adım

1. `node studio/kontrol.mjs --suzgec hazirla v1 R01` onayı kontrol eder, yalnız gerekli girdileri `.alan/v1/R01/aday/` içine alır. Geliştirmeyi burada yap. Testi kendi kendine geçecek şekilde değiştirme. Ek dosyalar otomatik taşınmaz. Yeni bağımlılık veya hedef gerekiyorsa yeni sürüm sun.
2. Adayın gerçek farkını incele. `node studio/kontrol.mjs --suzgec aktar v1 R01 -- node tests/smoke.mjs` çalıştır. Eksik onay, uygunsuz kapsam, başarısız aday testi veya değişen girdi aktarımı engeller. Yalnız değişen içerikler için doğrulanmış yedek alınır. Önceki asıllar saklanır. Kopyalanan dosyalar yeniden doğrulanır. İkinci test geçmeden tamamlandı deme.
3. Aktarım sırasında yakalanan hata otomatik geri dönüş başlatır. Sonradan başka içerik yazılmışsa onu ezmez. Çakışmayı ve kalan adımları hemen bildir. Başarılı adımı daha sonra kullanıcı isteğiyle `node studio/kontrol.mjs --suzgec geri v1 R01` ile geri al. Önce daha yeni adımları ve bağımlılıkları incele. Yalnız bu adımın bıraktığı içerikler eşleşiyorsa ilerle.
4. Yeniden girişte `node studio/kontrol.mjs --suzgec durum` kontrolünü yap. Süreç kapanmışsa ve başlangıçta onaylanan geri dönüş kapsamındaysa yeni işten önce `node studio/kontrol.mjs --suzgec kurtar` çalıştır. Aktif yazıcı varsa bekle. Kilidi veya günlüğü elle silme. Çakışmada mevcut içeriği, adayı, aslı ve yedeği karşılaştır. Belirsizliğe rağmen üzerine yazma. Elektrik kesintisi veya fiziksel disk arızasına karşı bağımsız yedek yerine geçmez.
5. Başarı, hata veya geri alma kanıtını, gerçekleşmeyen kontrolleri ve dersleri paket içinde sakla. Sadece değişen sonuçları kullanıcıya bildir. Node bulunmazsa veya kontrol tamamlanmazsa doğrudan oyuna yazma.

## 4. Yeni oyunun ilk aktarımı

İlk prototip, onaylı brif sınırlarında paket içinde çalışır. Oyun köküne taşıma gerektiğinde gerçek prototip testi ve sahibinin görüşüyle kapsamı netleştir. [PLAN.md](PLAN.md) biçiminde tek adımlı yerel aktarım planı sun. PLAN.json üst düzeyinde `prototype` değerine güncel brif onayının SHA-256 değerini, `watch`, `inputs` ve `remove` alanlarına boş dizi yaz. Hedeflerin tümü yeni dosya olmalı. Gerekli test dahil aktarılacak dosyaları açıkça listele. Onay geldiğinde §3 ile adayı hazırla. İçine yalnız seçilen dosyaları prototipten kopyala. Aynı test ve geri alma denetimlerini uygula. Bu işlem mağazaya çıkış yetkisi vermez.
