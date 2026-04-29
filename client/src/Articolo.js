import React from 'react';
import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import Chat from './Chat';
import Slider from 'react-slick';
import "slick-carousel/slick/slick.css"; 
import "slick-carousel/slick/slick-theme.css";

const Articolo = ({ username, carrello, articoli, HTTPServer, addCarrello, addPreferito }) => {
  const { id } = useParams();
  const carrelloItem = carrello.find(item => item.id === id);
  const [quantita, setQuantita] = useState(carrelloItem ? carrelloItem.quantita : 0);
  const articolo = articoli[id];

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  if (!articolo) {
    return <div>Articolo non trovato</div>;
  }

  const images = articolo.images;

  const settings = {
    infinite: images.length > 1,
    speed: 500,
    slidesToShow: 1,
    slidesToScroll: 1
  };

  const increase = () => setQuantita(quantita + 1);
  const decrease = () => quantita > 0 && setQuantita(quantita - 1);

  const imageURL = HTTPServer + '/get-image?imageName=';

  const handleAddToCarrello = () => { if(quantita>0) { addCarrello(id, quantita)}};
  const handleAddToPreferito = () => addPreferito(id);

  return (
    <div>
      <h2 className="h2-mobile">{articolo.nomeArticolo}</h2>
      <div className="article-container">
        <ul className="article-container2" style={{ marginLeft: '4vw' }}>
          <li className="grid-item">
            <Slider {...settings} className='slider'>
              {images.map((img, index) => (
                <div key={index}>
                  <img 
                    srcSet={`${imageURL + img}-small.webp 480w, ${imageURL + img}-medium.webp 1024w, ${imageURL + img}-large.webp 1920w`}
                    alt="Immagine del prodotto"
                  />
                </div>
              ))}
            </Slider>
          </li>
          <li className="grid-item">
            <p style={{ color: 'purple', fontSize: '1.5em', fontWeight: 'bold', fontStyle: 'italic'}}>{articolo.prezzo} €</p>
            <input 
              type="number" 
              className="smallInput"
              value={quantita} 
              onChange={(e) => setQuantita(Number(e.target.value))}
              min="0"
            />
            <br />
            <button className="smallInput" onClick={decrease}>-</button>
            <button className="smallInput" onClick={increase}>+</button>
            <br />
            <button className="smallInput" style={{padding: '2px'}} onClick={handleAddToPreferito}>
              <img 
                src={`${HTTPServer}/get-image?imageName=heart.svg`}
                alt="Preferiti"
                className="icons-img"
              ></img>
              <div>Aggiungi ai Preferiti</div>
            </button>
            <button className="smallInput" style={{padding: '2px'}} onClick={handleAddToCarrello}>
              <img 
                src={`${HTTPServer}/get-image?imageName=chart.svg`}
                alt="Carrello"
                className="icons-img"
              ></img>
              <div>Aggiungi al Carrello</div>
            </button>
          </li>
        </ul>
        <div>
          <h2 className="h2-desktop">{articolo.nomeArticolo}</h2>
          <p style={{fontWeight: 'bold'}}>Quantità disponibili: {articolo.quantita}</p>
          <p style={{fontWeight: 'bold'}}>Descrizione:</p>
          <p>{articolo.descrizione}</p>
          <p style={{fontWeight: 'bold'}}>Dati Venditore:</p>
          <p>Nome: {articolo.nome}</p>
          <p>Cognome: {articolo.cognome}</p>
          <p>Telefono: {articolo.telefono}</p>
        </div>
      </div>
      {username && <Chat username={username} destinatario={articolo.username}></Chat>}
    </div>
  );
};

export default Articolo;