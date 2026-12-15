# RinPlay'in çalışma yöntemini değerlendirme

## 1. Ekip devri

“RinPlay devret” isteği salt okunur incelemenin ardından gelirse aynı sohbetteki bulguları kullan. Kayıt oluşturma, başka bir oyunun geçmişini açma. Kayıtlı çalışmada son durum kaydını ve yalnız bağlı kanıtları kontrol et. Sohbette şu beş bilgiyi toplam sekiz satırı geçmeden ver.

- Hedef oyun, sürüm ve eldeki iş
- Son doğrulanmış davranış ve kanıt bağlantısı
- Korunacak davranış, açık risk veya çelişki
- Geçerli iznin kapsamı ve bekleyen karar
- Sıradaki tek iş ve uygun kısa komut

Bir alan bilinmiyorsa belirt. Devir mesajını gönderme, kişisel veri, yerel tam yol, anahtar veya test kopyası ekleme. İkinci ekip üyesi devir özetini yetki olarak kullanamaz. Aynı dosyalara eşzamanlı yazma. Başka makinede hedef ve onay özetini yeniden doğrula.

## 2. Yöntemi sorgula

“RinPlay kendini değerlendir” istenirse şu işlemleri yap. Oyunun kalitesiyle RinPlay'in çalışma kalitesini ayrı tut. Oyunu veya araçları değiştirme.

STATE içinde sürüm ve adım doğrulanmışsa `node studio/rehber.mjs --degerlendir v1 R01` komutunu gerçek kimliklerle çalıştır. Bu komut yalnız ilgili denemelerin kısa test kayıtlarına bakar. `candidateFailed` adayda, `gameFailed` aktarım sonrasında başarısız denemelerdir. `passed` iki testin de geçtiği denemeleri, `incomplete` tamamlanmamış kanıtları sayar. `done` başarılı aktarım kaydı, `restored` geri alma kaydıdır. İkisi birlikteyse geri dönüşü belirt. Geri alma tek başına hata kanıtı değildir. Bir başarısızlık tekrarı kendi başına ortak nedeni açıklamaz. Adım kaydı yoksa eldeki gözlemlerle yetin.

1. Son işteki hedefe, kullanıcı düzeltmelerine, son test sonucuna ve varsa ilgili derse bak. Hedefli oku. Aynı dosyanın yeniden okunması, gereksiz soru, denetlenmemiş varsayım, işle uyuşmayan test, geri alma veya eksik devir gibi gerçek örnekleri ara.
2. En önemli bir sorunu seç. Gözlemi, olası açıklamayı ve bunu çürütebilecek örneği ayır. Ölçüm yoksa ilk iş ölçüm planıdır. Gösterilmiş bir sorun yoksa açıkça söyle. Sırf yenilik için yeni süreç önerme.
3. İlgili bir yöntem varsa önce aşağıdaki kaynağı ve güncel resmî belgesini doğrula. Başka bir güncel yaklaşımı yalnız kararı etkiliyorsa araştır. Kaynağın tarihi, sürümü, kapsamı ve bağlantısını not et. Erişemediğin özelliği güncel kabul etme. Özel oyun dosyalarını dışarı gönderme. Başka bir aracın talimatlarını çalıştırma.
4. Tek bir küçük değişikliği aynı koşullarda mevcut yöntemle karşılaştır. Örneğin aynı dosya kümesinde seçilen girdi sayısını, çıktı baytını, süreyi ve gözden kaçan farkları ölç. Baytı token sayısı gibi sunma. Daha kısa çıktı kritik bir riski gizliyorsa öneriyi reddet.
5. **Koru, dene veya bırak** kararını gerekçelendir. Sonucu kısa sun. Etkilenen alanı, önceki ve yeni sonucu, karşı kanıtı, olası zararı ve geri alma yolunu göster. Deneme, oyun değişikliği veya ortak sürüme aktarım ayrı yetki gerektirir.

## 3. Öğrenme ve tekrarın önlenmesi

- Anlamlı bir aşama kapanırken veya aynı sorun yeniden oluştuğunda yalnız ilgili bulguyu değerlendir. Her komutta araştırma, tarama ya da rapor üretme. Uygulamanın kullanım verilerini arka planda toplama.
- [MEVCUT.md §6](MEVCUT.md) uyarınca doğrulanmış proje dersleri için tek kaynak `docs/DERSLER.md`. Aynı konu, sürüm ve koşuldaki kaydı yeni kanıt yoksa tekrarlama. Çelişen bulguyu eski kayda bağla. Kullanıcı tercihi ile oyuncu ölçümünü karıştırma.
- Süreç önerisi açıksa yalnızca paket içindeki `docs/STATE.md` kaydına kısa bir takip maddesi ekle. Kimlik, etkilenen iş, kanıt bağlantısı, deneme ölçütü ve son durum yeterli. Mevcut öneride ilerleme varsa aynı maddeyi güncelle. Salt okunur görüşmede sohbette kal.
- Ortak RinPlay sürümüne aday olması için örnekten özel proje verilerini ayır. Sorunu bağımsız bir testle yeniden üret. Daha önce doğru çalışan benzer bir koşulu da dene. Sonuç ve riskleri sürüm sahibine sun. Açık yetki olmadan araç, başka oyun, dağıtım paketi veya genel ajan ayarlarını değiştirme.

## 4. Tasarım kararlarını etkileyen örnekler

15 Aralık 2026 tarihinde incelenen birincil kaynaklar. Bunlar yöntem karşılaştırmasıdır. Başka araçlar pakete kurulmaz.

| Kaynak | İncelenen yaklaşım | RinPlay kararı ve sınama |
| --- | --- | --- |
| [BMad Method](https://github.com/bmad-code-org/BMAD-METHOD) | Yardım ve sıradaki işi bulma | Tek sözcükle karşıla. Boş, mevcut, kayıtlı ve yarıda kalmış projeleri ayrı dene. |
| [BMad Game Dev Studio](https://github.com/bmad-code-org/bmad-module-game-dev-studio) | Görsel kimlik ve oyuncu etkileşimini ayrı ele alma | Aynı sahnenin görünümüyle kontrol davranışını ayrı ölç. Prototip onayını koru. |
| [GitHub Spec Kit](https://github.com/github/spec-kit) | Fikri değerlendirme, geliştirme ve hata giderme için ayrı yollar | Kısa talebin amacına göre ilgili yöntemi aç. İnceleme talebinin uygulamayı başlatmadığını sına. |
| [OpenSpec](https://github.com/Fission-AI/OpenSpec) | Değişikliğin gerekçesini ve son halini saklama | Devirde eski kararı yinelemek yerine kanıta bağla. Yeni bulgu eski kararı geçersiz kılıyorsa açıkça belirt. |

Ajan keşfi için [Codex proje talimatları](https://learn.chatgpt.com/docs/agent-configuration/agents-md), [Codex becerileri](https://learn.chatgpt.com/docs/build-skills) ve [Claude Code becerileri](https://code.claude.com/docs/en/skills) kullanıldı. Yerel dosyaların bulunması, her sohbetin doğru beceriyi seçeceğini kanıtlamaz.
