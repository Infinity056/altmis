# Altmış

Türkçe konuşanlar için sıfırdan İngilizce hazırlık programı. Günde altmış dakika, haftada beş ders.

Her ders: açılış ve ödev kontrolü, sesli tahta anlatımı, alıştırma, kelime, dinleme, okuma, konuşma, yazma. Beşinci ders quiz.

- `docs/` yayınlanan site (derleme adımı yok). Dersler `docs/gun/NN.js`, sesler `docs/ses/`.
- `uretim/` ses üretimi ve denetim betikleri.

Yeni ders ekleme:

1. `docs/gun/11.js` dosyasını öncekilerin biçiminde yazın, `docs/mufredat.js` içindeki `DERSLER` listesine ekleyin.
2. `node isaretle.js yaz` (Türkçe anlatımdaki İngilizce kelimeleri işaretler), `node dene.js` (içerik denetimi).
3. Sesler: `node liste.js`, `node gliste.js`, `gemini.py` (anahtar `~/.gemini_key`; ücretsiz katmanda model başına günde 10 istek), `gbolhep.sh` (cümlelere böler, kelime zamanlarını çıkarır), `gbirlestir.py`, `sesolc.py` (patlama/kesik ölçümü). Gemini kaydı denetimden geçmeyen İngilizce parçada eski Kokoro kaydı kullanılır; liste `eksik.json`, yeniden istek listesi `kalan.json`.
4. `./surum.sh` ve gönderin.

Pratik bölümü: `mahalle.js` + `sahne-veri.js` (dallanan konuşmalar), `atolye.js` (cümle üretici), `kulak.js` + `kulak-veri.js` (ses çiftleri, kulaklıkla çalışma, kelime hafızası, günün karması, seviye testi, ses izi). Sesleri `ses/90` (sahneler), `ses/91` (kulak, Kokoro) ve `NNc.mp3` (konuşmaların Türkçesi). İstek listesi `yenisen.js` → `yeni.json`. Deneme: `bot2.py mahalle|arac d|m`.

Türkçe anlatım ve İngilizcelerin çoğu Gemini TTS (anlatım: Charon, İngilizce: Sulafat), kalanı Kokoro (Apache 2.0).
