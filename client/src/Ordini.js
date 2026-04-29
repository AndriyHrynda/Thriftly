import React from 'react';
import { Link } from 'react-router-dom';

class Ordini extends React.Component {
  constructor(props) {
    super();
  }

  componentDidMount() {
    this.props.aggiornaUtente();
  }

  render() {
    const griglia = [];
    for (let i = 0; i < this.props.ordini.length; i++) {
        const articolo = this.props.ordini[i].articolo;
        const quantita = this.props.ordini[i].quantita;
        const id = this.props.articoli.findIndex(a => a._id === articolo._id);
        const imageURL = this.props.HTTPServer + '/get-image?imageName=' + articolo.images[0];
        griglia[i] = (
            <li className="grid-item" key={i}>
                <div className="articles">
                    <Link to={`/articolo/${id}`} style={{textDecoration: 'none'}}>
                        <img
                            srcSet={`${imageURL}-small.webp 480w, ${imageURL}-medium.webp 1080w, ${imageURL}-large.webp 1920w`}
                            alt="Immagine del prodotto"
                        />
                        <div className="articleTitle" style={{ textAlign: 'center' }}> {articolo.nomeArticolo}</div>
                        <div className="articlePrice" style={{ color: 'purple' ,textAlign: 'center' }}>{articolo.prezzo*quantita} €</div>
                    </Link>
                </div>
            </li>
        );
    }

    const r = <ul className="grid-container">{griglia}</ul>;

    return (
      <div className="articles" style={{ width: '90vw', height: 'auto', margin: '5px', padding: '10px' }}>
        {r}
      </div>
    );
  }
}

export default Ordini;
