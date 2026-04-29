import React from 'react';
import { Link } from 'react-router-dom';
import { useEffect } from 'react';

function Carrello({ username, HTTPServer, articoli, carrello, removeCarrello, caricaCompraInfo }) {

  const rimuovi = (index) => {
    removeCarrello(index);
  };

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const griglia = carrello.map((item, i) => {
    const id = item.id;
    const quantita = item.quantita;
    const articolo = articoli[id];
    const imageURL = `${HTTPServer}/get-image?imageName=${articolo.images[0]}`;
    
    return (
      <li key={i} style={{ display: 'flex', flexDirection: 'column', gap: '3px', marginBottom: '2vw', border: '1px solid #ccc', borderRadius: '1vw' }}>
        <div style={{ display: 'flex', gap: '5vw', alignItems: 'center' }}>
          <Link to={`/articolo/${id}`} className="articles">
            <img
              srcSet={`${imageURL}-small.webp 480w, ${imageURL}-medium.webp 1080w, ${imageURL}-large.webp 1920w`}
              alt="Immagine del prodotto"
              className="chartImage"
            />
          </Link>
          <div>
            <p>{articolo.nomeArticolo}</p>
            <p>Quantità: {quantita}</p>
            <p style={{ color: 'purple' }}>Totale: {articolo.prezzo * quantita} €</p>
            <button onClick={() => rimuovi(i)} className="removeButton">Rimuovi</button>
          </div>
        </div>
        {username && (
          <div style={{ width: '100%', display: 'flex', justifyContent: 'center' }}>
            <Link onClick={() => caricaCompraInfo({index: i, articolo: articolo, quantita: quantita})} to="/compra" style={{lineHeight: '6vh'}} className="buyButton">Compra ora</Link>
          </div>
        )}
      </li>
    );
  });

  return (
    <div className="articles" style={{ width: '90vw', height: 'auto', margin: '5px', padding: '10px' }}>
      <ul className="chart-container">{griglia}</ul>
    </div>
  );
}

export default Carrello;
