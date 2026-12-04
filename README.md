<img src="assets/icon.svg" width="64" height="64" alt="Karel 3D">

# Karel 3D

Un simulatore educativo ispirato a *Karel the Robot* di Richard E. Pattis: Karel cammina su una scacchiera 3D e deve raccogliere tutti gli oggetti. Pensato per bambini dai 5 ai 9 anni: i più piccoli guidano Karel con i pulsanti, i più grandi scrivono programmi. Il gioco è in **italiano e inglese**: la bandierina in alto cambia lingua.

## Come giocare

Apri `dist/index.html` in un browser moderno (computer, tablet o telefono). Non serve installare nulla: Three.js è incluso in `dist/vendor`.

## Livelli

- **Livello 1 – Raccogli tutto**: Karel deve raccogliere tutti i blip e gli Zastamon sparsi sulla scacchiera.
- **Livello 2 – Porta nei recinti**: sulla scacchiera (più definita, con fughe e picchetti agli incroci) ci sono recinti con steccato e un solo ingresso ad arco. Ogni recinto è specializzato (solo blip, solo Kira, solo Iky) oppure accetta tutto. Karel non attraversa gli steccati, entra solo dall'ingresso e deve posare ogni oggetto in un recinto che lo accetta. In *Prepara il mondo* si costruiscono recinti (tipo e dimensioni), si sposta l'ingresso, si tolgono, oppure si generano a caso.

## Programmare Karel: i gradini

Il linguaggio di Karel cresce a gradini, scelti dall'insegnante per ogni livello (menu ☰ → *Impostazioni del livello*):

| Gradino | Novità | Esempio |
|---|---|---|
| 1 | sequenza di comandi | `AVANTI AVANTI RACCOGLI` |
| 2 | `RIPETI n VOLTE … FINE` | `RIPETI 3 VOLTE AVANTI RACCOGLI FINE` |
| 3 | `SE condizione … FINE`, sensori, `POSA` con l'oggetto | `SE SEI SU blip RACCOGLI FINE` |
| 4 | `SE … ALTRIMENTI … FINE` | `SE DAVANTI È LIBERO AVANTI ALTRIMENTI GIRA A DESTRA FINE` |
| 5 | `MENTRE condizione … FINE` e `NON` | `MENTRE DAVANTI È LIBERO AVANTI FINE` |

Le condizioni sono `HAI` *oggetto* (nello zaino), `SEI SU` *oggetto* e `DAVANTI È LIBERO`; l'oggetto è blip, Kira, Iky o "un oggetto" qualsiasi. In inglese: `REPEAT n TIMES`, `IF`, `ELSE`, `WHILE`, `NOT`, `END`, `YOU HAVE`, `YOU ARE ON`, `FRONT IS CLEAR`.

L'insegnante sceglie anche come si scrivono i comandi: **lettere** (A, S, R…, e il punto al posto di FINE) oppure **parole** (AVANTI, GIRA A SINISTRA…). RIPETI, SE e MENTRE si inseriscono già con il loro FINE; cancellandoli si toglie tutto il blocco ma non il suo contenuto. Durante l'esecuzione il blocco attivo si illumina, RIPETI mostra il giro (2/3) e le condizioni mostrano ✓ o ✗. Se un ciclo non finisce mai, Karel si ferma "stanco".

## Gare (sottolivelli)

Per ogni livello l'insegnante sceglie il tipo di gara: **a) meno mosse** (ogni comando dato a Karel conta), **b) più veloce** (il tempo parte al primo comando), **c) meno errori** (comandi falliti, come gli urti), **d) programma più corto** (conta i blocchi del programma; vale solo se Karel vince eseguendo il programma, senza aiuti con i pulsanti). Mosse, tempo ed errori sono sempre visibili in alto a sinistra; quello della gara attiva è evidenziato. A fine partita si salva il record personale e compare la classifica della classe.

## Insegnanti e alunni

Il gioco usa l'identità di claude.ai: chi ha accesso come **Editor** (o è il proprietario) è **insegnante**, tutti gli altri sono **alunni**.

- L'insegnante prepara i mondi, sceglie la gara e preme **Pubblica per gli alunni**; può usare *Prova come alunno* per vedere il gioco con i loro occhi.
- Gli alunni vedono solo il mondo pubblicato e giocano; non possono modificarlo. Per comparire in classifica servono almeno i permessi da **Collaboratore**.
- Fuori da claude.ai (file locale, itch.io, qualsiasi sito statico) il gioco funziona da solo: chi gioca può preparare i mondi e il record personale resta sul dispositivo, senza classe né classifica.

## Sul telefono

Su schermi piccoli la scacchiera occupa quasi tutto lo schermo (vista dall'alto di partenza) e sotto c'è una sola fila di pulsanti: **S A I D** per muoversi, **R** prendi e **P** posa. In orizzontale i pulsanti vanno a destra, disposti a croce. In alto a destra ci sono due pulsanti: la macchina fotografica cambia inquadratura, le tre lineette **☰** aprono il menu con inquadratura, livelli, gara, ricomincia, classifica e (per l'insegnante) preparazione e pubblicazione del mondo. La programmazione per ora è disponibile solo su computer e tablet. Gli errori fanno vibrare il telefono, dove supportato.

## Funzionalità

- Karel è modellato sul disegno "Rame" (robot smeraldo e oro con sciarpa rossa) e cammina come un cartone animato: passi, braccia che oscillano, sciarpa al vento, si china per raccogliere, rimbalza contro il bordo, esulta quando vince;
- tre tipi di oggetti: **blip** e due Zastamon originali, **Kira** (lilla, con la stella in fronte) e **Iky** (goccia azzurra con le branchie rosa);
- fase **Prepara il mondo**: scacchiera da 3×3 a 15×15, oggetti distribuiti a caso (misti o di un solo tipo) oppure piazzati a mano (fino a 4 per casella), posizione e direzione di partenza di Karel;
- comandi a una lettera: in italiano **A** avanti, **I** indietro, **S** gira a sinistra, **D** gira a destra, **R** raccogli, **P** posa; in inglese **F** forward, **B** back, **L** left, **R** right, **P** pick up, **D** drop;
- tastiera: le stesse lettere oppure le frecce; **Spazio** raccoglie, o posa se la casella è vuota;
- editor del programma a blocchi: si scrive con le lettere, 2–9 aggiunge RIPETI, il punto esce dal blocco, frecce per spostare il cursore, Backspace/Canc per cancellare, Invio per eseguire, *Un passo* per seguire il programma istruzione per istruzione;
- su computer i comandi e il programma occupano il pannello a destra; tutte le opzioni, la classifica e la presentazione del progetto sono nel menu ☰;
- tre inquadrature: panoramica, dall'alto, occhi di Karel;
- suoni: ogni oggetto ha la sua voce (blip, Kira, Iky), registrata dall'autore, ripulita ed equalizzata allo stesso volume (−16 LUFS); suona quando Karel raccoglie l'oggetto e, un po' più grave, quando lo posa. Karel fa "gneh" con voce da robottino quando prova a raccogliere o posare qualcosa che non c'è. Anche i passi di Karel sono registrati dall'autore (piede sinistro e destro alternati, due per casella, un passo leggero quando gira); nel codice c'è anche una versione "musicale" con note di marimba, attivabile con `STEP_STYLE`. Il "bonk" quando sbatte contro il bordo o uno steccato è registrato dall'autore. Il pulsante con l'altoparlante li spegne. I file originali sono in `assets/sounds/`, nella pagina sono incorporati;
- musica: **Legend of Karel theme**, tema composto e suonato dall'autore (si minore, 4/4, circa 128 battute al minuto), in due arrangiamenti d'avventura: **8-bit** (onde quadre, arpeggi, basso a gradini, rullante da marcia) e **Orchestra** (arpa, archi, corni, flauto, timpano). Nel menu ☰ si sceglie Spenta / 8-bit / Orchestra e si regolano separatamente il volume della musica e quello degli effetti. Nel gioco il tema suona 2 volte, poi arriva una **variazione** più allegra e rilassata (le stesse cinque note pentatoniche, centrate su re maggiore, con koto e flauto nell'orchestra), poi si ricomincia: tutto in continuo, senza stacchi. Quando il livello è finito parte la **musica della vittoria**, anch'essa composta dall'autore ("Festa", in re maggiore, la tonalità sorella del si minore del tema) e arrangiata in 8-bit e Orchestra; poi il tema riparte da capo. In `assets/music/` ci sono la registrazione originale ripulita, le versioni complete, le versioni loop, le variazioni e la musica della vittoria usate dal gioco e il file MIDI per rifarli con altri strumenti.

## Struttura e pubblicazione

L'applicazione è un unico file statico, `dist/index.html`, più Three.js r128 in `dist/vendor` (licenza MIT, vedi `dist/vendor/three.LICENSE`).

Per itch.io: `./tools/build-itch.sh` crea `build/karel-3d-itch.zip`, da caricare come progetto di tipo **HTML** ("This file will be played in the browser").

## Licenza

© 2026 Kalamazoo. Karel 3D, compresi i personaggi Karel/Rame, Kira e Iky, è distribuito con licenza [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/deed.it): puoi usarlo, modificarlo e condividerlo per scopi non commerciali (per esempio a scuola), citando l'autore e mantenendo la stessa licenza. Three.js resta sotto licenza MIT.
