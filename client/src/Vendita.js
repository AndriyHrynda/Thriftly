import React from 'react';
import Chat from './Chat';

const Vendita = ({ username, HTTPServer, dettagliInfo }) => {
  const articolo=dettagliInfo.articolo;
  const index=dettagliInfo.index;
  const acquirente=articolo.acquirenti[index];

  return (
    <div>
      <h2 className="h2-mobile">{articolo.nomeArticolo}</h2>
      <fieldset>
        <legend>Dati acquirente</legend>
        <label>Username</label>
        <br/>
        <input
            type="text"
            value={acquirente.username}
            disabled
        />
        <label>Nome</label>
        <br/>
        <input
            type="text"
            value={acquirente.nome}
            disabled
        />
        <label>Cognome</label>
        <br/>
        <input
            type="text"
            value={acquirente.cognome}
            disabled
        />
        <label>Telefono</label>
        <br/>
        <input
            type="text"
            value={acquirente.telefono}
            disabled
        />
        <label>Indirizzo</label>
        <input
            type="text"
            value={acquirente.indirizzo}
            disabled
        />
        <label>Spedizione</label>
        <br/>
        <input
            type="text"
            value={acquirente.spedizione}
            disabled
        />
        <label>Quantità</label>
        <br/>
        <input
            type="text"
            value={acquirente.quantita}
            disabled
        />
        <label>Prezzo Totale</label>
        <br/>
        <input
            type="text"
            value={acquirente.prezzoTotale}
            disabled
        />
      </fieldset>
      {username && <Chat username={username} destinatario={acquirente.username} />}
    </div>
  );
};

export default Vendita;