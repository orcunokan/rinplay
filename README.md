# RinPlay

**Mevcut oyununu kurulum yapmadan incele. Yeni oyun fikrini oynanabilir bir prototipe dönüştür.**

[0.3.0 paketini indir](https://github.com/orcunokan/rinplay/releases/download/v0.3.0/RinPlay-0.3.0.zip) · [SHA-256](https://github.com/orcunokan/rinplay/releases/download/v0.3.0/RinPlay-0.3.0.zip.sha256) · [Kurmadan incele](#kurmadan-incele) · [Kurulum](#kurulum) · [Komutlar](#komutlar) · [Örnek rapor](ornekler/yeniden-dene.md) · [Katkı](CONTRIBUTING.md) · [English](#english)

RinPlay, **Codex veya Claude Code** ile çalışan, özellikle mobil oyun ekipleri için geliştirilmiş bir açık kaynak araç setidir. Oyununu kendi motorunda geliştirmeye devam edersin. İlk incelemede nelerin çalıştığını, hangi kanıtların eksik olduğunu ve önce neyi iyileştirebileceğini görürsün. Projeyi değiştirmek istersen planlama, test ve geri alma adımlarını ayrıca başlatabilirsin.

| Nereden başlıyorsun? | İlk mesajın | Ne elde edersin? |
| --- | --- | --- |
| Yeni bir fikir | `RinPlay oyun yapalım` | Fikrinden yola çıkan pazar ve oyuncu araştırması, temel oyun döngüsü, başarı ölçütleri ve onayına sunulan bir prototip planı. |
| Geliştirilen veya yayındaki bir oyun | `RinPlay oyunu analiz edelim` | Çalışan yönler, kanıtlı eksikler, belirsizlikler ve öncelikli öneriler. İlk inceleme sohbette biter. |
| Belirli bir sorun | `RinPlay yeniden denemeyi incele` | Düğmeden sunucu yanıtına kadar ilgili akışın incelemesi, ölçülebilen gecikmeler ve eksik kanıtlar. |

## Kurmadan incele

ZIP’i oyun klasörünün dışında aç veya kaynak depoyu kullan. RinPlay klasöründen Node.js ile aşağıdaki komutu çalıştır. Örnek yolu oyun klasörünle değiştir. Kısa komutları bağlaman gerekmez.

```sh
node studio/kontrol.mjs --hedef "../Oyun" --incele
```

Terminalde teknoloji işaretlerini, proje kurallarının ve testlerin konumlarını, yol haritasındaki açık kutucukların satırlarını ve doğrulanacak noktaları görürsün. Komut dosya yazmaz, betik veya test çalıştırmaz. [Kapsam ve sınırlar](studio/MEVCUT.md)

Komutun sonuna `--json` ekleyerek aynı incelemeyi yapılandırılmış olarak alabilirsin. Rapor kayıt ve yedekleme kodunu önce gösterir, atlama nedenlerini sayar ve açık kutucukların yanında `Open:`, `TODO` ve `☐` satırlarını tanır. Dosya adları inceleme için ipucudur. Hata doğrulaması ayrıca test gerektirir.

Daha ayrıntılı değerlendirme için RinPlay klasöründe Codex veya Claude Code’a **RinPlay ../Oyun projesini kurmadan incele. Ne çalışıyor, neler eksik, ilk neyi önerirsin?** yaz. Ajan ilgili belgeleri, oyuncu akışını, kodu ve testleri karşılaştırıp sohbette yanıtlar. Oyun klasörüne hiçbir şey kopyalaman gerekmez.

## Kurulum

Yalnız inceleme için yukarıdaki adımlar yeterli. Oyun içinde kısa komutları, kayıtlı planları ve onaylı değişiklikleri kullanmak istersen kuruluma geç.

1. [Sürüm sayfasından](https://github.com/orcunokan/rinplay/releases/tag/v0.3.0) **RinPlay-0.3.0.zip** dosyasını indir. Ayrı bir yerde aç ve yalnızca **`RinPlay/`** klasörünü boş bir klasöre veya oyunun köküne koy. Hedefte aynı adlı klasör varsa birleştirme. Eski kayıtları ve yedekleri koru.
2. Kısa komutları o proje için bir kez bağla. Node.js 24 ile test edildi. Windows'ta **`RinPlay/BAGLA.cmd`** dosyasına çift tıkla veya oyun kökünde şu komutu çalıştır.

   ```sh
   node RinPlay/studio/bagla.mjs --ekle
   ```

3. Oyun kökünde yeni bir Codex veya Claude Code sohbeti aç. **`RinPlay`** yaz. Sistem ne bulduğunu ve uygun ilk adımı söyler.

Klasörü kopyalamak her oturumda otomatik keşif sağlamaz. Bağlama işlemi oyun kökünde eksik olan `.agents/skills/rinplay/SKILL.md` ve `.claude/skills/rinplay/SKILL.md` dosyalarını ekler. Mevcut talimatlar korunur. Çakışmada işlem durur. Komut tanınmazsa Codex'te `$rinplay`, Claude Code'da `/rinplay` ile çağır. [Bağlantı ve elle kullanım](BASLA.txt)

## Komutlar

Bunları sohbete yaz. İlk sözcük **RinPlay** olmalı. Sorulan bir soruya yanıt verirken öneki tekrarlaman gerekmez.

| Komut | Sonuç |
| --- | --- |
| `RinPlay` · `RinPlay yardım` | Projeye göre ilk adımı önerir veya nasıl çalıştığını anlatır. |
| `RinPlay başla` | Boş klasörde fikrini sorar. Mevcut projede incelemeyi veya kayıtlı işi açar. |
| `RinPlay brif` · `RinPlay rapor` | Hazır brifi veya inceleme bulgularını gösterir. |
| `RinPlay brif v1 onay, prototipi başlat` | Yalnız sunulan brifin ilk oynanabilir prototipini onaylar. |
| `RinPlay incele` · `RinPlay menüyü incele` | Oyunun tamamını veya belirtilen konuyu ve doğrudan bağımlılıklarını inceler. |
| `RinPlay uygulama planı hazırla` | Kurulu pakette inceleme bulgularından ayrı bir plan hazırlar. Kod değiştirmez. |
| `RinPlay v1 R01 uygula` | Sunulan planın yalnız seçili adımı için uygulama izni verir. |
| `RinPlay karşılaştır v1 R01` | Önce/sonra ölçümlerini, testleri ve geri alma durumunu gösterir. Yeni test çalıştırmaz. |
| `RinPlay v1 R01 geri al` | Mevcut farkı ve yedeği kontrol ederek ilgili adımı geri almayı ister. |
| `RinPlay durum` · `RinPlay devam` | Son kararı gösterir veya izinli işi sürdürür. |
| `RinPlay devret` · `RinPlay kendini değerlendir` | Sohbette ekip özeti hazırlar veya tekrarlanan işleri ve iyileştirme fırsatlarını inceler. |

`v1` planın sürümü, `R01` adımın kimliğidir. Kendi raporundaki değerleri kullan. Paket sürümü [VERSION](VERSION) dosyasında tutulur.

## Oyun nasıl korunur?

- **İnceleme sırasında** ajan önce mevcut kodu, testleri, tasarım kaynaklarını ve bulunabilen marka belgelerini inceler. Belirsizliği çözemediğinde sorar. İlk inceleme kayıt oluşturmaz. Ayrı bir plan istendiğinde kurulu pakette karar ve planlar `RinPlay/docs/`, adaylar ve yedekler `RinPlay/.alan/` içinde kalır.
- **Onaydan sonra** seçilen dosyaların ve bağımlılıkların değişip değişmediğini kontrol eder. Aday ayrı kopyada sınanır. Test geçerse mevcut dosyalar yedeklenir, yalnız seçilen fark aktarılır ve test oyun dizininde tekrarlanır.
- **Hata olursa** önceki içerikleri geri yüklemeyi dener. Başkasının yaptığı değişiklikle karşılaşırsa ilgili dosyayı ezmeden durur. Dosya kaldırma, canlı sistem, paylaşım ve yayın ayrı izin gerektirir.

Testler bilgisayarındaki kullanıcı yetkileriyle çalışır. Güvendiğin testleri kullan, bağımsız yedek al ve RinPlay'i oyun derlemesinden çıkar. [Güvenlik ve kurtarma](SECURITY.md) · [Aktarım kuralları](studio/SUZGEC.md)

## Önce ve sonra

**Kurgusal örnek** · Yeniden deneme süresi 1.180 ms'den 940 ms'ye düşüyor. Ancak bağlantı geri geldiğinde 20 denemeden ikisinde oyuncudan iki bilet kesiliyor. RinPlay aktarımı durduruyor. [Örnek raporu oku](ornekler/yeniden-dene.md)

| Alan | Aynı koşullarda ne karşılaştırılır? |
| --- | --- |
| Arayüz ve istemci | Dokunma tepkisi, renk ve kontrast, bekleme geri bildirimi, kayıtların açılması |
| Sunucu ve veri | Yinelenen istek, kopan bağlantı, ödül ve bakiye tutarlılığı |
| Performans | Bekleme süresi, uzun kareler, bellek ve sunucu gecikmesi |
| Testler | Hatanın tekrar üretimi, korunan davranış, olumsuz senaryolar ve denenmeyen durumlar |

[Karşılaştırma aracı](studio/RAPOR.md) kayıtlı ölçümleri kullanır. Başlangıç verisi yoksa veya koşullar farklıysa kazanç hesaplamaz. Cihaz ve sunucu ölçümleri ilgili oyunun test ortamını gerektirir.

### Hangi seçeneği önce sınamalıyım?

[Karar desteği](studio/PLAN.md) için oyun deposuna kurulum gerekmez. Her oyun için ZIP’i ayrı bir klasörde aç. İlk inceleme kayıt oluşturmaz. Planı ayrıca istediğinde ajan seçenekleri bu kopyada `RinPlay/docs/plan/v1/SECENEK.json` içinde hazırlayabilir. Aynı kopyada `node studio/kontrol.mjs --puanla v1` çalıştır.

Kayıtlı bir planla `RinPlay puanla v1` alternatifleri kanıt ve emekle karşılaştırır. `RinPlay deney v1 S01` örneklem ihtiyacını veya cihaz ölçümünü, `RinPlay defter v1` tahminlerle sonuçları gösterir. Komutlar kayıtları okur, oyun dosyalarını değiştirmez ve canlı deney başlatmaz.

## RinPlay ne kadar hızlı?

1.000 yapay varlık içeren örnekte proje işareti kökteyken tam tarama ortancası **1,761 ms**, hızlı tarama **0,081 ms** oldu. JSON çıktısı 843 bayttan 58 bayta indi. İşaret üç klasör aşağıdayken hızlı tarama sınırına ulaştı ve **belirsiz** sonucu verdi. Bu durumda hedef ayrıca doğrulanır.

Bu sonuçlar 0.3.0 sürümünde macOS üzerinde 31 tekrarlı envanter taramasına aittir. Kurulumsuz raporun tamamı, oyun FPS’i ve sohbet süresi ölçülmedi. [Ölçüm yöntemi, p95 ve önceki sürümle karşılaştırma](PERFORMANCE.md)

## Katkı ve sürümler

[Hata bildir](https://github.com/orcunokan/rinplay/issues/new?template=hata.yml) · [Geliştirme öner](https://github.com/orcunokan/rinplay/issues/new?template=gelistirme.yml) · [Açık işler](https://github.com/orcunokan/rinplay/issues) · [Güvenlik sorunu bildir](SECURITY.md)

Kaynak depoda Node.js 24 ile ek bağımlılık kurmadan doğrulayabilirsin.

```sh
node --test
node tools/benchmark.mjs
node tools/paket.mjs
```

Her anlamlı değişikliği **kısa bir Türkçe commit özetiyle** kaydet ve kendi dalına push et. Pull request'e önceki davranışı, yeni sonucu ve testleri ekle. Oyun kodunu veya yerel kayıtları paylaşma.

[Katkı rehberi](CONTRIBUTING.md) · [Değişiklik günlüğü](CHANGELOG.md) · [Sürüm çıkarma](RELEASING.md) · [MIT lisansı](LICENSE)

---

## English

**Review an existing game without installing anything in its folder, or turn an idea into a playable prototype.**

[Download 0.3.0](https://github.com/orcunokan/rinplay/releases/download/v0.3.0/RinPlay-0.3.0.zip) · [SHA-256](https://github.com/orcunokan/rinplay/releases/download/v0.3.0/RinPlay-0.3.0.zip.sha256) · [Review without installation](#review-without-installation) · [Sample report](ornekler/yeniden-dene.md) · [Contribute](CONTRIBUTING.md) · [Türkçe](#rinplay)

RinPlay is an open-source toolkit for **Codex and Claude Code**, designed especially for mobile game teams. Keep your existing engine. The initial review highlights working behavior, gaps in evidence and priorities. Planning, testing and rollback are separate steps.

| Starting point | First message | What you get |
| --- | --- | --- |
| New idea | `RinPlay oyun yapalım` | Audience and market research, a core loop, success criteria and a prototype plan for approval. |
| Work in progress or a live game | `RinPlay oyunu analiz edelim` | A chat summary of working behavior, evidence of gaps, unknowns and prioritized suggestions. |
| Specific problem | `RinPlay yeniden denemeyi incele` | A focused review of the retry flow from button press to server response, including measurable delays and gaps in evidence. |

### Review without installation

Extract the ZIP outside the game folder or use a source checkout. Run the following from the RinPlay directory with Node.js. Replace the sample path with the game directory. Shortcut registration is optional.

```sh
node studio/kontrol.mjs --hedef "../Game" --incele
```

The terminal report lists technology signals, locations of project rules and tests, open Markdown task references and questions to verify. It writes no files and runs no project scripts or tests. [Scope and limits](studio/MEVCUT.md)

Append `--json` for a structured report. The review prioritizes save and backup code, counts skipped entries by reason and recognizes `Open:`, `TODO` and `☐` alongside Markdown checkboxes. File names guide inspection. Confirming a bug requires a separate test.

For a deeper review, open the RinPlay folder in Codex or Claude Code and ask **RinPlay ../Game projesini kurmadan incele.** The agent compares documentation, player flows, code and tests in chat. No files need to be copied into the game.

### Setup

The steps above are enough for a review. Install the package inside a game to use project shortcuts, saved plans and approved changes.

1. Download **RinPlay-0.3.0.zip** from the [release page](https://github.com/orcunokan/rinplay/releases/tag/v0.3.0). Extract it separately. Copy just the **`RinPlay/`** folder into an empty directory or your existing game root. If that folder exists, keep the old records and backups intact. Do not merge installations.
2. Register the shortcuts once per game. Tested with Node.js 24. On Windows, double-click **`RinPlay/BAGLA.cmd`** or run this command from the game root.

   ```sh
   node RinPlay/studio/bagla.mjs --ekle
   ```

3. Open a fresh Codex or Claude Code chat in the game root and type **`RinPlay`**. It will suggest the next step.

Copying the folder alone does not guarantee discovery. Registration adds the missing `.agents/skills/rinplay/SKILL.md` and `.claude/skills/rinplay/SKILL.md` files. It preserves existing project instructions and stops on conflicts. If discovery fails, use `$rinplay` in Codex or `/rinplay` in Claude Code. [Setup and manual use](BASLA.txt)

### Commands

The workflow and supporting guides are in Turkish. Start each new command with **RinPlay**. You can answer follow-up questions directly.

| Chat message | Action |
| --- | --- |
| `RinPlay` · `RinPlay yardım` | Suggest a starting point or explain how RinPlay works. |
| `RinPlay başla` | Ask for an idea in a fresh folder, review an existing project or locate saved work. |
| `RinPlay brif` · `RinPlay rapor` | Show the brief or findings. |
| `RinPlay brif v1 onay, prototipi başlat` | Approve the first playable prototype for that brief. |
| `RinPlay incele` · `RinPlay menüyü incele` | Review the game or focus on the menu and its direct dependencies. |
| `RinPlay uygulama planı hazırla` | Request a separate implementation plan in the installed package without changing code. |
| `RinPlay v1 R01 uygula` | Approve only the selected step of the presented plan. |
| `RinPlay karşılaştır v1 R01` | Show recorded measurements, test outcomes and rollback status without running tests. |
| `RinPlay v1 R01 geri al` | Request a rollback after checking current files and backups. |
| `RinPlay durum` · `RinPlay devam` | Show status or resume approved work. |
| `RinPlay devret` · `RinPlay kendini değerlendir` | Draft a handoff in chat or suggest improvements based on repeated work. |

Use the plan version (`v1`) and step ID (`R01`) from your own report. The toolkit version lives in [VERSION](VERSION).

### How changes reach the game

- **Review** starts with existing code, tests, design assets and available brand guidelines. The agent asks about unresolved decisions. The initial review creates no records. For a separately requested plan, the installed package stores plans in `RinPlay/docs/` and candidates and backups in `RinPlay/.alan/`.
- **After approval**, RinPlay checks relevant files and dependencies, tests an isolated copy, backs up existing targets, transfers only approved differences and repeats the test in the game directory.
- **On failure**, it attempts to restore previous contents. It stops on conflicting edits and preserves those files. Removal, live operations, external sharing and publishing require separate permission.

Tests run with your account's permissions. Review test commands, keep an independent backup and exclude RinPlay from game builds. [Security and recovery](SECURITY.md) · [Transfer rules](studio/SUZGEC.md)

### Before and after

**Fictional example** · Median retry time falls from 1,180 ms to 940 ms. Two out of 20 reconnect attempts charge the player twice. The candidate is rejected. [Read the full example](ornekler/yeniden-dene.md)

| Area | Compare under matching conditions |
| --- | --- |
| Front end and gameplay | Input feedback, color and contrast, waiting states, loading saved games |
| Back end and data | Repeated requests, reconnects, rewards and balance consistency |
| Performance | Wait time, slow frames, memory and server latency |
| Tests | Reproduction, preserved behavior, failure cases and untested scenarios |

The [report tool](studio/RAPOR.md) uses recorded measurements. It skips the delta if a baseline is missing or conditions differ. Device and server measurements require the game's own test environment.

#### Which option should I test first?

[Decision support](studio/PLAN.md) works outside the game repository. Extract a separate copy per game. The initial review creates no records. When you request a plan, the agent can prepare `RinPlay/docs/plan/v1/SECENEK.json` in that copy. With a recorded plan, run `node studio/kontrol.mjs --puanla v1` to rank options by evidence and effort. Use `--deney v1 S01` for sample requirements or repeated device measurements and `--defter v1` to compare predictions with outcomes. These commands only read local records. They never start live experiments or change the game.

### How fast is RinPlay?

With 1,000 synthetic assets and the project marker at the root, median scan time was **1.761 ms** for the full scan and **0.081 ms** for the quick scan. JSON output decreased from 843 to 58 bytes. Three levels down, the quick scan reached its limit and returned **uncertain**, requiring further inspection.

The benchmark covers 31 inventory scans per case on macOS with version 0.3.0. It excludes the complete review report, game FPS and chat latency. [Method, p95 and previous version comparison](PERFORMANCE.md)

### Contributions and releases

[Report a bug](https://github.com/orcunokan/rinplay/issues/new?template=hata.yml) · [Suggest an improvement](https://github.com/orcunokan/rinplay/issues/new?template=gelistirme.yml) · [Open issues](https://github.com/orcunokan/rinplay/issues) · [Report a security concern](SECURITY.md)

Run these checks in the source repository with Node.js 24. No extra packages are required.

```sh
node --test
node tools/benchmark.mjs
node tools/paket.mjs
```

Use a **short Turkish commit summary** for each meaningful change and push it to your branch. Include previous behavior, results and tests in the pull request. Keep private game code and local records out of public submissions.

[Contribution guide](CONTRIBUTING.md) · [Changelog](CHANGELOG.md) · [Release process](RELEASING.md) · [MIT license](LICENSE)
