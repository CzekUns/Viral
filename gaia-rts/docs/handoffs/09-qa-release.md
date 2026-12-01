# 09 — QA e pubblicazione
## Baseline verificata
Commit di gameplay 1c6f75f111dc3dfdff45793637e84702bf6ebb8a. [Gaia RTS Animation QA](https://github.com/CzekUns/Viral/actions/runs/46758346811): successo, 97 test passati, 0 falliti, verifica ZIP e GLB autentico riuscita. [Pages](https://github.com/CzekUns/Viral/actions/runs/46758345166): successo verificato. Il deploy era in coda all'ultima risposta della chat, ora risulta concluso. Nessuna dichiarazione di verifica visiva sullo smartphone per questo commit.

## Comandi dalla root
```sh
node --test gaia-rts/tests/*.test.mjs
python3 gaia-rts/tests/verify-original-foundation.py
```
Workflow `.github/workflows/gaia-animation-qa.yml`: Node 22, node --check moduli e script module inline HTML, suite Node, integrità ZIP originale e audit RAW UV/geometry. Alcuni test controllano stringhe nel sorgente, altri simulano oggetti Three, altri usano asset reali; nessuno sostituisce un collaudo WebGL/Android. Il comando Python avvia Node per l'audit reale. Le righe REAL_GRADING registrano output diagnostico.

## Disciplina
- Leggere HEAD e diff, non sovrascrivere lavori paralleli. Commit piccoli e circoscritti; usare expected_sha quando si aggiorna ref. Preferire un branch per esperimenti rischiosi.
- Verificare le funzionalità già esistenti, aggiornare test coerentemente con la nuova API senza eliminare asserzioni di comportamento solo per ottenere verde.
- Dopo deploy verificare URL di gioco, usare query di versione per HTML e bump delle import URL dei moduli modificati (non cambiare arbitrariamente tutte le versioni). Avviare nuova partita per vedere nuovo grading; vecchie sessioni possono continuare con stato precedente.
- Smoke test Android: avvio, scelta otto eroi, spawn e movimento, pan e zoom su altura, città madre, fondazione e numero tile, casa 2×2, espansione, griglia e HUD; annotare dispositivo, screenshot, commit e risultati.
- Se fallisce: riportare errore esatto, rollback mirato se necessario, nuova regressione. Non indicare test completati prima di leggere il risultato.
- A fine task aggiornare handoff e indice; separare misure osservate, test sintetici, test su asset originali e ipotesi.

Originali e diritti: non pubblicare asset aggiuntivi protetti o derivati senza verifica. Il materiale già presente non costituisce una licenza.
