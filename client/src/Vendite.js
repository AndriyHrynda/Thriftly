import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Link } from 'react-router-dom';

const Vendite = (props) => {
  const [vendite, setVendite] = useState([]);
  const navigate = useNavigate();

  const caricaVendite = useCallback(async () => {
    try {
      const response = await fetch(`${props.HTTPServer}/vendite`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username: props.username }),
      });
  
      const data = await response.json();
  
      if (response.ok) {
        setVendite(data.vendite);
      } else {
        console.log(data.message);
      }
    } catch (error) {
      console.log(error);
    }
  }, [props.HTTPServer, props.username]);
  

  useEffect(() => {
    caricaVendite();
  }, [caricaVendite]);

  const dettagli = (event, articolo, index) => {
    event.preventDefault();
    props.caricaDettagliInfo({ articolo, index });
    navigate('/vendita');
  };

  const elencoAcquirenti = (articolo) => {
    return articolo.acquirenti.map((acquirente, i) => (
      <div
        key={i}
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '2vw',
          marginBottom: '2vh',
          alignItems: 'center',
        }}
      >
        <span>Username: {acquirente.username}</span>
        <span>Quantità: {acquirente.quantita}</span>
        <button
          onClick={(e) => dettagli(e, articolo, i)}
          className="buyButton"
          style={{ width: '40vw', height: '5vh'}}
        >
          Dettagli
        </button>
      </div>
    ));
  };

  const griglia = vendite.map((articolo, i) => {
    const id = props.articoli.findIndex((a) => a._id === articolo._id);
    const imageURL = `${props.HTTPServer}/get-image?imageName=${articolo.images[0]}`;

    return (
      <li
        key={i}
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '3px',
          marginBottom: '2vw',
          border: '1px solid #ccc',
          borderRadius: '1vw',
        }}
      >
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
            <p>Quantità rimaste: {articolo.quantita}</p>
            <p style={{ color: 'purple' }}>Prezzo: {articolo.prezzo} €</p>
          </div>
        </div>
        <fieldset style={{ width: 'auto' }}>
          <legend>Acquirenti</legend>
          {elencoAcquirenti(articolo)}
        </fieldset>
      </li>
    );
  });

  return (
    <div className="articles" style={{ width: '90vw', height: 'auto', margin: '5px', padding: '10px' }}>
      <ul className="chart-container">{griglia}</ul>
    </div>
  );
};

export default Vendite;
