# Solid Résumé
## Why are we here? Just to suffer?

- Problem A: Decision fatigue! (╯°□°)╯︵┻━┻💢
- Problem B: Manually handling images, tables & stuff gets messy very fast. (ꐦ¬_¬)
- Problem C: Can take HOURS to beautify your CV ( ｡ •`ᴖ´• ｡)
- Problem D: Online solutions behind a PAYWALL and distracting ads ୧(๑•̀ᗝ•́)૭

## Kept you waiting, huh?

Solution to all of them: This app  ٩(ˊᗜˋ*)و ♡

- Free 4EVER!
- No-nonsense!
- Works OFFLINE
- Interfaz en español o inglés; CV en español o inglés
- Guarda varios CV en el navegador (IndexedDB) o descárgalos como JSON

## Desarrollo

```bash
npm install
npm run dev
```

- `src/data/schema.js` define los campos. El editor, la importación de JSON y los CV guardados salen de ahí.
- `src/cv/templates.js` define las plantillas (Mínima, Clásica, Moderna); `src/styles/cv.css` su estilo.
- Todas las plantillas son compatibles con ATS: una sola columna, texto real en orden de lectura, títulos de sección estándar e íconos que no son texto.
- La vista previa y el PDF son las mismas páginas, así que lo que ves es lo que se imprime.
