# Og'zaki nazorat: ingliz tili

Business English og'zaki imtihoniga tayyorgarlik sayti: 95 savol, 185 ibora, 15 matn. Server kerak emas: sahifa `docs/index.html` da, ovozlar `docs/a/` da.

- `data/` – savol, javob, tarjima va kalit so'zlar (matn fayllar, shu yerda tahrirlanadi)
- `src/` – baholash mexanizmi, ko'rinish va dastur kodi
- `src/engine.js` – baholash, `src/lex.js` – sinonimlar va iboralar, `src/gram.js` – grammatika qoidalari. Kalitlarni yozish qoidasi `src/engine.js` dagi `comp()` izohida
- `src/ui.js` – harakat va imo-ishoralar: surish, bosib turish, sudrash, qaytarish, sahifa almashishi
- `src/voice.js` – ovozlar ro'yxati (Olivia va Daniel). Audio fayl nomi matndan hisoblanadi: matn o'zgarsa, audiosini ham qayta yozish kerak, aks holda o'sha gapni qurilmaning o'z ovozi o'qiydi
- `node build.js` – saytni `docs/` ga yig'adi
- `node test.js` – hamma namunaviy javob 100% olishini va begona javoblar past ball olishini tekshiradi
- `node test/eval.js dev` – talaba tilida yozilgan to'g'ri, chala va xato javoblarda baholash qanchalik to'g'ri ishlashini o'lchaydi (`-v` xatolarini ko'rsatadi)

Sayt: https://javohirmurodimov-bot.github.io/english-oral-exam/

Ovozlar [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M) (Apache 2.0) modeli bilan yozilgan.

Oraliq va burchak qiymatlari [Astryx](https://github.com/meta/astryx) (Meta, MIT) dizayn tizimidan olingan. Shrift: [Mona Sans](https://github.com/github/mona-sans) (GitHub, SIL OFL 1.1), kerakli harflargacha qisqartirilgan (`docs/f/`, litsenziyasi yonida).
