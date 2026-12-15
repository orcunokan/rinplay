# Örnek rapor · Yeniden deneme

> **Kurgusal örnek.** Oyun, sürümler, sayılar ve kanıt kimlikleri raporun nasıl okunacağını göstermek için oluşturuldu. Gerçek bir oyun veya RinPlay hız testi sonucu içermez.

**Karar — Aktarımı durdur.** Yeni tur için ortanca bekleme süresi 240 ms kısaldı. Ancak bağlantı kesilip geri geldiğinde 20 denemenin ikisinde tek tur için iki bilet harcanıyor. Çalışan sürüm korunuyor.

## v1 planı · R01 adımı

Oyuncu kaybettiği bölümde **Yeniden dene** düğmesine basıyor. Aday sürüm, bilet onayını beklerken sahneyi hazırlıyor. Yeni tur için yalnız bir bilet harcanmalı. Önceden belirlenen bekleme hedefi en fazla 1.000 ms.

**Koşullar** · Önce Oyun A, sonra A + R01 adayı. Aynı Android 14 test telefonu, 60 Hz ekran, aynı kalite ayarı ve sürüm derlemesi. Bölüm 3, ısınmış oturum, her turda aynı başlangıç kaydı. İki sürüm de aynı yerel test sunucusunu kullanıyor. Normal ağ ile bağlantı kesintisi ayrı sınandı.

| Ölçüt ve hedef | Önce | Aday | Fark | Sonuç | Kanıt |
| --- | ---: | ---: | ---: | --- | --- |
| İlk dokunuştan kontrolün geri gelişine kadar ortanca süre ≤ 1.000 ms | 1.180 ms | 940 ms | −240 ms | Geçti | K1 |
| Çift dokunuşta yalnız bir tur açılması | 20/20 | 20/20 | 0 | Geçti | K2 |
| Bağlantı dönüşünde yalnız bir bilet düşmesi | 20/20 | 18/20 | −2 başarılı deneme | Kaldı | K3 |
| Önceki sürümdeki kaydın açılması | 5/5 | 5/5 | 0 | Geçti | K4 |

## Kanıtı nasıl yorumladık?

- **K1 · Cihaz ölçümü.** Normal ağda her sürüm için 30 tamamlanan tur var. Süre, düğmeye ilk dokunuştan karakterin yeniden hareket komutu almasına kadar ölçüldü. Kesinti denemeleri bu ölçüme dahil edilmedi.
- **K2 · Arayüz ve istemci.** İki hızlı dokunuş tek tur açtı. Küçük ekran ve azaltılmış hareket denenmedi.
- **K3 · Sunucu ve veri.** Bilet işlemi tamamlandıktan sonra yanıt ulaşmadan bağlantı kesildi. Adaydaki iki denemede 10 biletle başlayan oyuncuya 8 bilet kaldı. Beklenen bakiye 9'du. Tek tur görünmesi, tek işlem gerçekleştiğini kanıtlamıyor.
- **K4 · Kayıt uyumluluğu.** Beş yapay kayıt açıldı ve bölüm ilerlemesi korundu.

**Aktarım sonrası** · Aday kabul koşulunu karşılamadığı için oyun dosyaları değişmedi. Aktarım sonrası test uygulanmıyor. iOS ve canlı sunucu hakkında sonuç çıkarılamaz.

**Sıradaki iş** · İstemcinin bağlantı dönüşünde hangi işlem kimliğini kullandığını test sunucusundaki bilet kayıtlarıyla eşleştir. İkinci biletin neden düştüğü belirlenene kadar düzeltme yöntemini açık bırak.
