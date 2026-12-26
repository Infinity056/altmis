# Altmış

Türkçe konuşanlar için sıfırdan İngilizce hazırlık programı. Günde altmış dakika, haftada beş ders.

Her ders: açılış ve ödev kontrolü, sesli tahta anlatımı, alıştırma, kelime, dinleme, okuma, konuşma, yazma. Beşinci ders quiz.

- `docs/` yayınlanan site (derleme adımı yok). Dersler `docs/gun/NN.js`, sesler `docs/ses/`.
- `uretim/` ses üretimi ve denetim betikleri.

Yeni ders ekleme:

1. `docs/gun/11.js` dosyasını öncekilerin biçiminde yazın, `docs/mufredat.js` içindeki `DERSLER` listesine ekleyin.
2. `node isaretle.js yaz` (Türkçe anlatımdaki İngilizce kelimeleri işaretler), `node dene.js` (içerik denetimi).
3. `node liste.js`, `sesuret.py en 0 1`, `sesuret.py tr`, `birlestir.py` (sesler).
4. `./surum.sh` ve gönderin.

İngilizce sesler Kokoro (Apache 2.0) ile yerelde, Türkçe anlatım edge-tts ile üretildi.
