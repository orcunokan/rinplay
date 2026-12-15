# RinPlay

**Mobil oyun ekipleri için yapay zekâ destekli geliştirme ve inceleme sistemi.**

RinPlay, bir oyun fikrini sınanabilir bir prototipe dönüştürmene ve çalışan bir oyunda neyi iyileştireceğine karar vermene yardım eder. Codex veya Claude Code ile çalışır. Oyun kendi motorunda çalışmaya devam eder. RinPlay'i oyuncuya gönderilen sürüme dahil etme.

## Mevcut bir oyunu kurmadan incele

RinPlay klasöründeki sohbette **RinPlay ../Oyun projesini kurmadan incele** yaz. Örnek yolu kendi oyun klasörünle değiştir. Ajan mevcut işleyişi, kanıtlı eksikleri ve belirsizlikleri ayırır. Oyunda veya pakette kayıt açmadan en yararlı ilk adımı önerir.

Yalnızca dosya ve teknoloji işaretlerini görmek için RinPlay klasöründe `node studio/kontrol.mjs --hedef "../Oyun" --incele` çalıştır. Komutun sonuna `--json` eklersen sonuçları yapılandırılmış olarak alırsın. İnceleme açık kutucukları, `Open:`, `TODO` ve `☐` satırlarını bulur. Kayıt ve devam akışında varsa ilgili kaynak dosyasından başlar. [Ön incelemenin kapsamı](studio/MEVCUT.md)

## İlk dakikan

1. Temiz paketteki **RinPlay** klasörünü oyunun ana klasörüne koy. Aynı adlı klasör varsa birleştirme.
2. Windows'ta **BAGLA.cmd** dosyasına bir kez çift tıkla. Diğer sistemler ve bağlantı ayrıntıları için [kurulum rehberine](BASLA.txt) bak.
3. Proje kökünde yeni bir sohbet aç. **RinPlay** yaz. Ne yapabileceğini ve bu projede nereden başlayacağını gösterir.

| İstediğin | Yazman yeterli |
| --- | --- |
| Nereden başlayacağını görmek | `RinPlay` |
| Yeni bir oyun düşünmek | `RinPlay başla` |
| Çalışan oyunu değerlendirmek | `RinPlay incele` |
| Kurulu pakette ayrıca plan istemek | `RinPlay uygulama planı hazırla` |
| Tek bir konuya odaklanmak | `RinPlay menüyü incele` |
| Kayıtlı [seçenekleri](studio/PLAN.md) sıralamak | `RinPlay puanla v1` |
| Deney hesabını veya karar defterini okumak | `RinPlay deney v1 S01` veya `RinPlay defter v1` |
| Bir adımın [önce/sonra raporunu](studio/RAPOR.md) almak | `RinPlay karşılaştır v1 R01` |
| Son kararı öğrenmek | `RinPlay durum` |
| Kaldığın yerden sürdürmek | `RinPlay devam` |
| Bir ekip arkadaşına işi özetlemek | `RinPlay devret` |
| Çalışma yöntemini sorgulamak | `RinPlay kendini değerlendir` |

Kendi cümlelerini de kullanabilirsin. Bir fikir veya görüş sorulduğunda cevabını doğrudan yaz.

## Ekibe ne kazandırır?

**Ortak karar geçmişi.** Ekipten biri tasarımı, diğeri kodu ele aldığında kararın nedenini ve neyin korunacağını görebilir. Aynı proje üzerinde çalışırken son durum kaydını ve onaylı sürümü paylaşın. Başka bir oyuna yalnız temiz paketi götürün.

**Oyuncunun yaşadığı ana odaklanma.** Örneğin “RinPlay yeniden denemeyi incele” dediğinde kaybetme ekranından yeni tura kadar olan yolu izler. Düğmenin görünürlüğünü, dokunma tepkisini, beklemeyi ve kaydın korunmasını ayrı değerlendirir. Koddaki olası gecikmeyle cihazda ölçülen süreyi ayırır.

**Daha az tekrar.** Önce son kararı ve değişen dosyaları kontrol eder. Sonucu etkileyen bilgi eksikse yerel belgeleri ve uygun kaynakları araştırır. Yalnız çözemediği kısmı sorar.

**Kontrollü değişiklik.** Çalışan oyunda önce kanıtları, korunacak davranışı, öneriyi ve geri dönüş yolunu gösterir. Seçtiğin adımı ayrı bir kopyada sınar. Başarılı farkı yedekleyerek aktarır ve tekrar sınar. Sonradan değişen dosyaları ezmez.

## Karar kimde?

Yeni oyunda brif onayı yalnız prototipi açar. Mevcut oyunda örneğin `RinPlay v1 R01 uygula` yalnız gösterilen adımı seçer. Kaldırma, yayın, dış paylaşım ve harcama için ayrıca açık izin gerekir. `RinPlay devam` bunları onaylamaz.

Doğrulanan dersler bu oyunun kayıtlarında kalır. RinPlay kendini değerlendirirken hangi işin tekrarlandığını, neyin işe yaramadığını ve önerilen değişikliğin nasıl ölçüleceğini açıklar. Ekibin onayı olmadan ortak kuralları değiştirmez.

[Çalışma yöntemi ve kaynaklar](studio/GELISIM.md) · [Mevcut oyunun incelenmesi](studio/MEVCUT.md) · [Test ve geri alma](studio/SUZGEC.md)
