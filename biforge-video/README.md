# BiForge — Motion design (rendu déterministe)

Sortie : `BiForge_Motion_Design.mp4` — 1920×1080, 60 fps, H.264, ~17 s, fond blanc.

## Relancer le rendu
```bash
npm install                 # gsap + police Inter
npx playwright install chromium   # si Chromium n'est pas déjà présent
node render.js --workers 4  # ~4 min ; options : --fps 60 --start 0 --end 45 --keep
```
Chaque image = `seek(t)` sur une scène HTML (état = fonction pure du temps) → capture Chromium → FFmpeg (libx264, crf 14).

## Fichiers
- `scene/index.html`, `scene/main.js` : scène, caméra, curseur, fenêtres Mail en verre dépoli, frappe, vague visqueuse.
- `scene/config.js` : **timing, captures utilisées, textes du mail, réponse**.
- `assets/shots3/` : captures réelles de biforge.fr (1920×1080) ; `assets/contact/final.png` : page contact réelle (fleurs + e-mail).
- `assets/logo_biforge*.{jpg,png}` : logo fourni ; `assets/fonts/` : Jost, Bodoni Moda, Parisienne (polices du site), Inter (UI mail).

## À remplacer
- **Réponse de BiForge** (`reply` dans `scene/config.js`) : texte PROVISOIRE (reformulation de la section « Méthode » du site). Remplacez par le contenu exact de votre capture, puis relancez le rendu.
- Nom du prospect : « Camille Martin » (fictif), `body`/`subject` dans `config.js`.
