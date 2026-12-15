# RinPlay'e katkı

Bir hata adımı, anlaşılmayan bir cümlenin daha iyi anlatımı veya küçük bir test de katkıdır. Oyun projenin kaynak kodunu paylaşman gerekmez.

| Ne yapmak istiyorsun? | Nereden başlamalısın? |
| --- | --- |
| Karşılaştığın bir sorunu bildirmek | [Hata bildir](https://github.com/orcunokan/rinplay/issues/new?template=hata.yml) |
| Yeni bir oyun geliştirme akışı veya iyileştirme önermek | [Geliştirme öner](https://github.com/orcunokan/rinplay/issues/new?template=gelistirme.yml) |
| Mevcut bir işe katılmak | [Açık kayıtları incele](https://github.com/orcunokan/rinplay/issues) ve ilgili kayda hangi adımı üstlenmek istediğini yaz. |
| Güvenlik sorunu bildirmek | [Güvenlik rehberini izle](SECURITY.md). Ayrıntıları açık bir issue veya PR içinde paylaşma. |

## Küçük bir örnekle başla

Sorunu boş bir test klasöründe yeniden oluşturmayı dene. Örneğin kurulumda bir dosyanın değiştiğini düşünüyorsan yalnızca örnek bir `AGENTS.md` ile dene. Hangi komutu çalıştırdığını, ne beklediğini ve ne olduğunu yaz. Gerçek oyuncu verilerini, özel oyun dosyalarını, anahtarları, tam yerel yolları, yedekleri ve ham günlükleri çıkar.

Arayüzle ilgili bir öneride oyuncunun hangi ekranda hangi eylemi yapamadığını anlat. Sunucu tarafında sorun varsa örnek istek ve beklenen sonucu uydurma verilerle göster. Canlı servise istek göndermeden aynı durumu sınayabileceğimiz bir örnek tercih et.

## Değişiklik gönder

1. [Depoyu kendi hesabına çatalla](https://github.com/orcunokan/rinplay/fork). Kendi kopyanı klonla ve değişikliğin için bir dal aç. Aşağıdaki örnekte `KULLANICI` yerine GitHub kullanıcı adını yaz.

   ```sh
   git clone https://github.com/KULLANICI/rinplay.git
   cd rinplay
   git switch -c kurulum-belgesi
   ```

2. Tek bir konuyu ele al. Kullanıcıyı etkileyen değişiklikler için [CHANGELOG.md](CHANGELOG.md) dosyasının **Yayımlanmamış** bölümüne Türkçe bir satır ekle. Kullanım değiştiyse README’nin Türkçe ve İngilizce bölümlerini, RINPLAY.md ve BASLA.txt içindeki ilgili adımları birlikte güncelle. GitHub About açıklamasının hâlâ doğru olduğunu kontrol et. Depo yönetim yetkin yoksa önerdiğin açıklamayı PR’a ekle.
3. Aşağıdaki kontrollerden ilgili olanları çalıştır. Hata düzeltiyorsan mümkün olduğunda önce hatayı gösteren, düzeltmeden sonra geçen bir test ekle.
4. **Her anlamlı değişikliği kısa bir Türkçe commit özetiyle kaydet ve kendi dalına push et.** Yalnız ilgili dosyaları ekle ve göndermeden önce farkı incele. Kurulum açıklaması için örnek bir gönderim aşağıdaki gibidir.

   ```sh
   git add -- README.md
   git diff --cached --check
   git diff --cached
   git commit -m "Windows kurulumunda oyun klasörünü açıkla"
   git push -u origin kurulum-belgesi
   ```

5. Kendi dalından `orcunokan/rinplay` deposunun `main` dalına bir [pull request (PR) aç](https://github.com/orcunokan/rinplay/compare). Türkçe bir başlık, varsa ilgili issue numarası, önceki ve yeni davranış ile test sonuçlarını ekle. İnceleme sonrası düzeltmeleri aynı dala ayrı Türkçe commit'lerle gönder.

## Ne test edilmeli?

Komutları Node.js ile RinPlay kaynak dizininde çalıştır.

| Değişiklik | Kontrol |
| --- | --- |
| Kod veya iş akışı | `node --test` ile testleri çalıştır. Geçen, başarısız olan ve atlanan testleri ayrı belirt. |
| Tarama veya hız | `node tools/benchmark.mjs` ile aynı ortamda önce ve sonra ölç. [Ölçüm yöntemini](PERFORMANCE.md) kullan. |
| Kurulum veya paket içeriği | `node tools/paket.mjs` ile oluşturulan paketi boş bir klasörde ve aynı adlı dosyalar içeren örnek bir projede dene. |
| Belge | Komutları, bağlantıları, Türkçe ve İngilizce bölümlerin tutarlılığını kontrol et. |

Karşılaştırmada ortamı, senaryoyu, birimi, tekrar sayısını ve sonuçları belirt. RinPlay'in tarama süresinden oyunun kare hızı veya sunucunun yanıt süresi hakkında çıkarım yapma. Ölçemediğin bir sonucu **denenmedi** diye işaretle ve nedenini yaz.

Oyuna dosya aktaran bir değişiklikte kapsam dışı dosyaların korunduğunu, başarısız testte geri dönüşü ve eşzamanlı değişiklikte çakışma davranışını da sına. Bunları geçici bir proje kopyasında yap. Gerçek oyun kayıtlarını, `RinPlay/docs/` ve `RinPlay/.alan/` içeriğini PR'a ekleme.

Sürüm numarası, etiket, ZIP ve yayımlama süreci için [sürüm rehberine](RELEASING.md) bak. Normal bir katkı için sürüm çıkarman gerekmez.
