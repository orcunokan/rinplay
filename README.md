# RinPlay

**Mobil oyun ekipleri için yapay zekâ destekli geliştirme ve inceleme sistemi.**

[6.2 paketini indir](https://github.com/orcunokan/rinplay/raw/refs/heads/main/dist/RinPlay-6.2.zip) · [Kurulum](#kurulum) · [Komutlar](#komutlar) · [English](#english)

RinPlay, Codex veya Claude Code ile çalışır. Yeni bir oyun fikrini araştırmana, oynanabilir bir prototip planlamana ve mevcut oyununda önce neyi iyileştireceğine karar vermene yardımcı olur. Oyunun kendi motorunda geliştirmeye devam edersin.

**Yeni bir oyunda** oynama fikrini sen anlatırsın. RinPlay, Türkiye öncelikli pazar araştırmasını, benzer oyunları, oyuncu ihtiyaçlarını ve teknik seçenekleri bir ürün brifinde toplar. İlk prototip için onayını bekler.

**Mevcut bir oyunda** önce çalışan akışı inceler. Örneğin `RinPlay yeniden denemeyi incele` yazdığında kaybetme ekranından yeni tura giden yolu izler. Kodda gördüğü davranışla cihazda ölçülen sonucu ayırır. Nelerin korunacağını, önerdiği değişikliği ve bunu nasıl sınayacağını gösterir.

## Kurulum

1. [RinPlay 6.2 ZIP paketini indir](https://github.com/orcunokan/rinplay/raw/refs/heads/main/dist/RinPlay-6.2.zip). Arşivi ayrı bir yerde aç. İçindeki **`RinPlay/`** klasörünü boş bir oyun klasörüne veya mevcut projenin köküne koy. Hedefte zaten `RinPlay/` varsa dur. Üzerine yazmak eski kararları ve yedekleri riske atabilir.
2. Kısa komutları her proje için bir kez bağla. **Windows'ta `RinPlay/BAGLA.cmd` dosyasına çift tıkla.** Terminal kullanıyorsan oyun kökünden aşağıdaki komutu çalıştır. İki yöntem de Node.js gerektirir.

   ```sh
   node RinPlay/studio/bagla.mjs --ekle
   ```

3. Oyun kökünü Codex veya Claude Code ile aç. Yeni bir sohbete yalnızca **`RinPlay`** yaz. RinPlay kendini tanıtır ve projene uygun ilk adımı önerir.

Bağlantı aracı yalnız eksik olan `.agents/skills/rinplay/SKILL.md` ve `.claude/skills/rinplay/SKILL.md` dosyalarını oluşturur. Oyunun `AGENTS.md` ve `CLAUDE.md` dosyalarını korur. Çakışma varsa durur. Komut tanınmazsa Codex'te `$rinplay`, Claude Code'da `/rinplay` ile beceriyi seçebilirsin.

> **Kaynak kodunu klonladıysan** veya GitHub'ın **Code → Download ZIP** seçeneğini kullandıysan, önce kaynak dizininden `node studio/kur.mjs "<oyun klasörü>"` çalıştır. Hedef klasör önceden var olmalı. Bu komut temiz bir `RinPlay/` paketi oluşturur. Ardından ikinci adımdan devam et.

## Komutlar

| Yaz | Ne olur? |
| --- | --- |
| `RinPlay` | Mevcut duruma uygun bir başlangıç önerir. |
| `RinPlay başla` | Boş projede fikrini sorar. Kayıtlı çalışmada kaldığın yeri bulur. |
| `RinPlay incele` | Oyunu değiştirmeden inceler ve bulguları önceliklendirir. |
| `RinPlay menüyü incele` | Menüye ve doğrudan bağımlılıklarına odaklanır. |
| `RinPlay durum` | Son kararı, engelleri ve sıradaki işi gösterir. |
| `RinPlay devam` | İzin verilen işe kaldığın yerden devam eder. |
| `RinPlay devret` | Ekip arkadaşın için sohbette kısa bir özet hazırlar. |
| `RinPlay kendini değerlendir` | Tekrarlanan işleri ve test sonuçlarını inceleyip bir iyileştirme önerir. |

Komutlara **RinPlay** ile başla. Sorulara kendi cümlelerinle yanıt verebilirsin.

## Değişiklikler nasıl uygulanır?

Mevcut oyunda `RinPlay v1 R01 uygula` yalnızca sana sunulan **v1** planındaki **R01** adımını onaylar. RinPlay değişikliği ayrı bir kopyada sınar, etkilenen dosyaları yedekler, gerekli farkı aktarır ve testi yeniden çalıştırır. İkinci test başarısız olursa geri yüklemeyi dener. Başka birinin değiştirdiği içerikle karşılaşırsa çakışmayı bildirir. Dosya kaldırma, yayın, harcama ve dış paylaşım ayrıca izin gerektirir.

- Kararlar `RinPlay/docs/`, çalışma kopyaları ve yedekler `RinPlay/.alan/` içinde kalır. Bunları herkese açık depolardan ve oyun derlemesinden uzak tut. Başka bir projeye temiz ZIP'i ver.
- Test komutları yerel makinede çalışır. İşletim sistemi düzeyinde yalıtım yoktur. Yalnız güvendiğin, yan etkilerini incelediğin testleri kullan ve bağımsız yedek tut.

## Geliştirme ve belgeler

Kaynak dizininde `node --test` ile testleri çalıştırabilirsin. Windows bağlantı testi Windows'ta, Codex keşif testi ise Codex CLI kuruluysa çalışır.

[Ürün rehberi](RINPLAY.md) · [Kurulum ayrıntıları](BASLA.txt) · [Mevcut oyun incelemesi](studio/MEVCUT.md) · [Plan ve onay](studio/PLAN.md) · [Test ve geri alma](studio/SUZGEC.md) · [Ekip devri ve öğrenme](studio/GELISIM.md)

---

## English

**RinPlay is an AI-assisted development and review system for mobile game teams.**

[Download RinPlay 6.2](https://github.com/orcunokan/rinplay/raw/refs/heads/main/dist/RinPlay-6.2.zip) · [Türkçe](#rinplay)

RinPlay works with Codex or Claude Code. It helps you explore a game idea, plan a playable prototype and decide what to improve in an existing game. You keep working in your own game engine.

**For a new game**, describe what you want to play. RinPlay brings together market research focused on Türkiye, comparable games, player needs and technical options in a product brief. It waits for your approval before starting the first prototype.

**For an existing game**, RinPlay first traces how the game works. For example, `RinPlay yeniden denemeyi incele` follows the path from losing a round to starting another. It distinguishes what the code shows from what someone measured on a device. It explains what to preserve, what to change and how to test the change.

### Setup

1. [Download the RinPlay 6.2 ZIP](https://github.com/orcunokan/rinplay/raw/refs/heads/main/dist/RinPlay-6.2.zip). Extract it separately. Copy the **`RinPlay/`** folder into an empty game directory or the root of an existing project. If a `RinPlay/` folder already exists, stop before overwriting it. It may contain earlier decisions and backups.
2. Enable short commands once per project. **On Windows, double-click `RinPlay/BAGLA.cmd`.** Alternatively, run the following command from the game root. Both options require Node.js.

   ```sh
   node RinPlay/studio/bagla.mjs --ekle
   ```

3. Open the game root in Codex or Claude Code. Start a new chat and type **`RinPlay`**. It will introduce itself and suggest a first step for your project.

The setup tool creates only the missing `.agents/skills/rinplay/SKILL.md` and `.claude/skills/rinplay/SKILL.md` files. It preserves the game's `AGENTS.md` and `CLAUDE.md` and stops on conflicts. If the tool does not recognize the command, select `$rinplay` in Codex or `/rinplay` in Claude Code.

> **If you cloned the source** or used GitHub's **Code → Download ZIP**, run `node studio/kur.mjs "<game directory>"` from the source directory first. The destination must already exist. This creates a clean `RinPlay/` package. Continue with step 2.

### Commands

RinPlay's working language is Turkish. These examples use the same commands as the Turkish guide.

| Type | What happens |
| --- | --- |
| `RinPlay` | Suggests a starting point based on the project. |
| `RinPlay başla` | Asks about your idea in a fresh project or locates your previous work. |
| `RinPlay incele` | Reviews the game without changing it and prioritizes findings. |
| `RinPlay menüyü incele` | Focuses on the menu and its direct dependencies. |
| `RinPlay durum` | Shows the last decision, blockers and next task. |
| `RinPlay devam` | Resumes work within the approved scope. |
| `RinPlay devret` | Drafts a short team handoff in the chat. |
| `RinPlay kendini değerlendir` | Reviews repeated work and test results, then suggests an improvement. |

Start each command with **RinPlay**. You can answer follow-up questions in your own words.

### Applying changes

For an existing game, `RinPlay v1 R01 uygula` approves only step **R01** of the **v1** plan you reviewed. RinPlay tests the change in a separate copy, backs up affected files, transfers the necessary changes and runs the test again. If the second test fails, it attempts to restore the previous files. It reports conflicts when someone else has changed the content. Removing files, publishing, spending money and sharing externally each require separate permission.

- Decisions stay in `RinPlay/docs/`. Working copies and backups stay in `RinPlay/.alan/`. Keep both out of public repositories and game builds. Use the clean ZIP for another project.
- Tests run locally without operating-system isolation. Use trusted tests whose side effects you have reviewed and maintain an independent backup.

### Development and documentation

Run `node --test` from the source directory. The Windows setup test runs on Windows. The Codex discovery test requires the Codex CLI.

[Product guide](RINPLAY.md) · [Setup details](BASLA.txt) · [Game review](studio/MEVCUT.md) · [Plans and approvals](studio/PLAN.md) · [Testing and rollback](studio/SUZGEC.md) · [Handoffs and learning](studio/GELISIM.md) · All linked guides are in Turkish.
