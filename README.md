# Glosor – svenska till danska

En privat glosapp (PWA) för iPhone.

## Lägga till ord
Öppna `ord.js` och lägg till en rad per ordpar:

```js
["svenska", "danska"],
```

Glöm inte kommatecknet i slutet av raden.

## Testa på datorn
Dubbelklicka på `index.html` så öppnas appen i webbläsaren. Offline-stödet fungerar bara när appen ligger på GitHub Pages, men allt annat går att testa lokalt.

## Filer
| Fil | Vad den gör |
|---|---|
| `index.html` | De tre skärmarna: start, runda och resultat |
| `style.css` | Utseendet |
| `app.js` | Logiken: blanda, rätta, resultat och öva på felen |
| `ord.js` | Dina ordpar – den enda fil du behöver ändra |
| `manifest.json` | Gör att appen kan läggas på hemskärmen |
| `sw.js` | Gör att appen fungerar offline och hämtar nya ord |
| `*.png` | Ikoner |
