<img src="assets/icon.svg" width="64" height="64" alt="Karel 3D">

# Karel 3D

Un simulatore educativo ispirato a *Karel the Robot* di Richard E. Pattis: Karel cammina su una scacchiera 3D e deve raccogliere tutti gli oggetti. Pensato per bambini dai 5 ai 9 anni: i più piccoli guidano Karel con i pulsanti, i più grandi scrivono programmi.

## Come giocare

Apri `dist/index.html` in un browser moderno (computer, tablet o telefono). Non serve installare nulla: Three.js è incluso in `dist/vendor`.

## Livelli

- **Livello 1 – Raccogli tutto**: Karel deve raccogliere tutti i blip e gli Zastamon sparsi sulla scacchiera.
- **Livello 2 – Porta nei recinti**: sulla scacchiera (più definita, con fughe e picchetti agli incroci) ci sono recinti con steccato e un solo ingresso ad arco. Ogni recinto è specializzato (solo blip, solo Kira, solo Iky) oppure accetta tutto. Karel non attraversa gli steccati, entra solo dall'ingresso e deve posare ogni oggetto in un recinto che lo accetta. In *Prepara il mondo* si costruiscono recinti (tipo e dimensioni), si sposta l'ingresso, si tolgono, oppure si generano a caso.

## Gare (sottolivelli)

Per ogni livello l'insegnante sceglie il tipo di gara: **a) meno mosse** (ogni comando dato a Karel conta), **b) più veloce** (il tempo parte al primo comando), **c) meno errori** (comandi falliti, come gli urti). Mosse, tempo ed errori sono sempre visibili in alto a sinistra; quello della gara attiva è evidenziato. A fine partita si salva il record personale e compare la classifica della classe.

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
- comandi a una lettera: **A** avanti, **I** indietro, **S** gira a sinistra, **D** gira a destra, **R** raccogli, **P** posa;
- tastiera: le stesse lettere oppure le frecce; **Spazio** raccoglie, o posa se la casella è vuota;
- editor del programma a blocchi: si scrive con le lettere, frecce per spostare il cursore, Backspace/Canc per cancellare, Invio per eseguire;
- tre inquadrature: panoramica, dall'alto, occhi di Karel.

## Struttura e pubblicazione

L'applicazione è un unico file statico, `dist/index.html`, più Three.js r128 in `dist/vendor` (licenza MIT, vedi `dist/vendor/three.LICENSE`).

Per itch.io: `./tools/build-itch.sh` crea `build/karel-3d-itch.zip`, da caricare come progetto di tipo **HTML** ("This file will be played in the browser").

## Licenza

© 2026 Kalamazoo. Karel 3D, compresi i personaggi Karel/Rame, Kira e Iky, è distribuito con licenza [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/deed.it): puoi usarlo, modificarlo e condividerlo per scopi non commerciali (per esempio a scuola), citando l'autore e mantenendo la stessa licenza. Three.js resta sotto licenza MIT.
