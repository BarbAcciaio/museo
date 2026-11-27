# Regola di manutenzione dello stato del progetto

Prima di modificare il progetto, leggere `PROJECT_STATUS.md`. Dopo ogni intervento, aggiornare quel file nella stessa attività: annotare funzionalità e file coinvolti, stato (implementato/parziale/pianificato), verifiche effettivamente eseguite con esito e lacune ancora aperte. Non indicare come testato ciò che non è stato eseguito. Se il lavoro non cambia lo stato del progetto, registrare comunque una breve nota datata nell'apposita cronologia. Aggiornare anche priorità e piano quando una lacuna viene risolta o emerge un nuovo requisito.

`PROJECT_STATUS.md` è la fonte di verità operativa sullo stato; README, `task.md` e `implementation_plan.md` sono documenti di contesto e possono essere storici o non aggiornati. Non cancellarli per farli coincidere: registrare nel report le discrepanze e correggerli solo quando rientra nel lavoro richiesto.

## Demo Windows e porting

La demo vive su `codex/windows-demo`; lo sviluppo continua su `codex/linux-easy`. Ogni avanzamento successivo alla baseline registrata in `docs/demo/PORTING.md` deve avere una voce iniziale **To be ported**, comprese correzioni, contenuti, dipendenze, schema e documentazione. Collegare ogni commit di sviluppo alla voce con trailer `Demo-Change: <id>` oppure registrarne l'hash completo nella voce. Prima di dichiarare concluso il lavoro, eseguire `node scripts/check-demo-porting.mjs` e aggiornare questo stato. I soli commit di registro/stato possono usare il trailer `Demo-Tracking-Only: true` secondo il controllo dello script.

Il ramo demo, la sua baseline e l'eseguibile vengono aggiornati esclusivamente su richiesta esplicita dell'utente. Nessun merge, porting o autoaggiornamento implicito. Segnare **Ported** solo con commit demo ed esiti delle verifiche effettive; per **Excluded** serve una decisione esplicita. La richiesta del 27 novembre 2026 autorizza la prima realizzazione della demo, non i successivi aggiornamenti automatici.
