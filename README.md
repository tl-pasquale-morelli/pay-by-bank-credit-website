# Pay by Bank - Credit — Homepage di test

Rebrand di payin3.eu. Sito statico (HTML/CSS/JS puro, nessuna build), motion via GSAP + ScrollTrigger caricati da CDN.

## Come vederlo
Apri semplicemente `index.html` nel browser (doppio click, oppure trascinalo in Chrome/Safari). Non serve nessun server o `npm install`.

## Cosa c'è
- Announcement bar dismissible ("in3 is now Pay by Bank - Credit")
- Modal di rebrand "Big news!" all'apertura
- Nav con logo, link, login, selettore lingua
- Scrollytelling hero (vedi sezione dedicata sotto)
- Blocco viola "Don't just keep dreaming" con `bed-card.png` + schedule di pagamento (sola lettura, non cliccabile)
- Banner Trustpilot, store in evidenza, griglia categorie, sezione ricerca con parallasse, blocco app, footer
- Micro-interazioni: hover su bottoni/nav/card, tilt 3D al passaggio mouse sui due pannelli hero, tilt sulle card negozio
- `prefers-reduced-motion` rispettato (disattiva le animazioni pesanti)

## Come funziona l'hero (aggiornato 2026-07-28, seconda revisione)
`#story` e `#dreaming` sono avvolti in un unico `.hero-thread`, perché la bed card deve attraversare **tutti e tre gli stop** (panel 1 → panel 2 → pannello "dreaming") come un unico elemento continuo, non tre copie diverse:

1. **Panel 1** (`.story-row`, testo a sinistra / visual a destra): `.panel1-visual` contiene, dal più lontano al più vicino sull'asse z, `#rug1` (rettangolo bordi arrotondati, sfondo), `#phoneIllu` (`phone-illu.svg`) e `#pbbButton` (`pbb-button.svg`, il ribbon "Pay by Bank - Credit") sopra al telefono.
2. **Panel 2** (`.story-row-reversed`: qui il mockup inverte i lati, **visual a sinistra / testo a destra**): `.panel2-visual` contiene `#rug2`, `#handDoodle` a sinistra e `#uiIllu` a destra.
3. **`#bedCard`** (`bed-card.png`) — l'unico elemento sticky (`position:sticky`, contenitore `.bed-card-wrap` esteso su tutto `.hero-thread`) + guidato da un timeline GSAP/ScrollTrigger in scrub: parte sopra al telefono nel panel 1, si sposta a sinistra e si ferma un momento nel panel 2 (sotto la mano, un po' a sinistra), poi scende e si posiziona accanto alla schedule di pagamento nel pannello "dreaming" — punto in cui `.hero-thread` finisce e la sticky si sblocca da sola, quindi da lì in poi scorre normalmente col resto della pagina.

Ogni panel-visual ha una propria mini-scena 3D indipendente (`.panel-visual` = host della `perspective`, `.panel-stage` = livello che GSAP inclina leggermente seguendo il mouse), con rug/phone-illu/pbb-button/ui-illu/hand-doodle su `translateZ` diversi (in CSS, non animati) così non si intersecano mai pur essendo visibili insieme. `#bedCard` invece ha la posa iniziale impostata via `gsap.set()` (non CSS), perché è l'unico elemento che GSAP anima attivamente — evita che GSAP debba "decomporre" un transform scritto a mano quando si combinano più rotazioni 3D.

**Approssimazione nota**: le coordinate esatte del percorso di `#bedCard` (i valori `x`/`y` nel timeline in `js/main.js`) sono una stima — allineare al pixel un elemento sticky che attraversa tre blocchi diversi richiederebbe iterazioni visive che non posso fare da qui (non ho un browser che posso vedere io stesso). Guardalo dal vivo e dimmi di quanto spostarlo; sono valori singoli e veloci da correggere.

## Sezione "Don't just keep dreaming"
`.dreaming-panel` ora è a due colonne: **a sinistra uno spazio vuoto** (`.dreaming-bed-space`, sfondo viola, nessun box bianco) dove arriva la `#bedCard` sticky da sopra; **a destra** il rettangolo bianco (`.installment-schedule`) — che ora contiene *solo* la schedule di pagamento, non più la bed card. La schedule è una lista **non interattiva** (nessun click handler, nessun cursore a manina): indica cosa è dovuto oggi / tra 30 / tra 60 giorni, non una scelta dell'utente.

## Struttura asset
```
assets/
  logos/
    logo-pbb-icon.svg       icona brand (nav, footer, modal) — REALE
    logo-in3.svg             logo in3 (announcement bar, modal) — REALE
    icon-apple.svg           glifo Apple per badge store — REALE
    icon-google-play.svg     glifo Google Play per badge store — REALE
    flag-nl.svg               PLACEHOLDER
    store-dekbed.svg, store-beddenleeuw.svg, store-matt.svg   PLACEHOLDER (loghi negozi partner)
  images/
    phone-app.png             mockup telefono già in prospettiva — REALE, usato in "All-in-one app"
    trustpilot-stamp.png      illustrazione stamp "PAY" — REALE
    product-chair.png, product-camera.png, product-headphones.png, product-shoes.png   REALI (sezione "Looking for something else")
    photo-bed.png             foto letto piatta ritagliata — REALE, non usata al momento (vedi nota sotto)
  illustrations/
    bed-card.png              card "King-size bed / €660.00" già composta — REALE, usata sia nell'hero (elemento sticky) sia nel blocco "dreaming"
    phone-illu.svg            illustrazione telefono/doodle già in prospettiva — REALE, layer dell'hero panel 1
    pbb-button.svg             ribbon "Pay by Bank - Credit" — REALE, layer dell'hero panel 1
    ui-illu.svg                ticket/card — REALE, layer dell'hero panel 2
    hand-doodle.svg            doodle a mano libera — REALE, layer dell'hero panel 2
  icons/
    cat-*.png (10 file)        REALI, griglia categorie (immagini ingrandite a piena larghezza card)
    feature-*.svg              PLACEHOLDER (non usati in questa pagina, pronti per le altre pagine)
```

`photo-bed.png` (la foto piatta del solo letto, senza sfondo/prezzo) non è più usata: la versione con sfondo giallo + prezzo già composta (`bed-card.png`) copre sia l'hero che la sezione "dreaming". La tengo sul disco in caso serva isolata altrove.

## Font
Manrope, caricato via Google Fonts CDN (pesi 400/500/600/700/800) — vedi `<link>` in `index.html` e `--font` in `css/style.css`. Se preferisci auto-ospitarlo, scaricami i file WOFF2 e li integro con `@font-face` al posto del link CDN.

## Cosa manca ancora (placeholder)
- `assets/logos/flag-nl.svg` — bandiera selettore lingua
- `assets/logos/store-dekbed.svg`, `store-beddenleeuw.svg`, `store-matt.svg` — loghi reali dei negozi partner

## Altre modifiche di questo giro (2026-07-28)
- **App CTA**: `overflow` della card lavanda passato da `hidden` a `visible`, telefono con parallasse propria (si muove a una velocità diversa dalla card mentre scorri, via GSAP), card più bassa (meno padding) e più spazio sopra/sotto (`margin` maggiore).
- **Looking for something else**: parallasse dei floater più accentuato; sotto i 1100px (dove non c'è più spazio orizzontale accanto al testo, mobile incluso) i floater non spariscono più — si spostano in una fascia sottile sopra/sotto il testo, così restano visibili senza mai finirci sotto.
- **Footer**: l'icona ora usa una variante dedicata (`logo-pbb-icon-light.svg`, bianco + lavanda) invece di un filtro CSS `invert()` — l'invert produceva un giallo/oliva sporco sul lavanda originale, non il colore voluto.
- **Bug corretto — bed card invisibile su mobile**: `.bed-card-wrap` viveva in fondo a `.hero-thread` (dopo l'intera sezione "dreaming"); su mobile, dove diventa `position:static`, appariva quindi molto più in basso nella pagina invece che vicino al panel 1. Ora sta subito dopo il panel 1 nel markup — su desktop nessun cambiamento (resta assoluto rispetto a `.hero-thread`), su mobile appare dove dovrebbe.
- **Bed card: percorso e dimensione corretti** — tolta la `rotateY` nell'ultimo tratto del viaggio (era la causa dell'effetto "stretched": una rotazione 3D pronunciata dentro una prospettiva stretta), ridotti gli spostamenti verticali e lo scale finale così che arrivi e resti dentro la fascia lavanda, accanto alle 3 rate.

## Note aperte / da rifinire insieme
- **Tilt-on-hover delle card categoria**: al momento non funziona correttamente (bug noto, segnalato dall'utente il 2026-07-28) — lasciato così per ora, come richiesto, da sistemare in un prossimo giro.
- Le posizioni esatte (percentuali left/top/width, e soprattutto i valori `x`/`y` del viaggio di `#bedCard`) restano una stima ad occhio: non ho un browser che posso vedere io stesso per verificarle a pixel. Guardale dal vivo e dimmi di quanto spostarle — sono modifiche singole e veloci.

## Prossimi passi possibili
- Pagine "How does it work?" e "Download the app" (mockup già presenti in `~/Desktop/PBBC page`), fuori scope di questa prima versione
- Font ufficiale del brand
- Fix del tilt-on-hover delle categorie
