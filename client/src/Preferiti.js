import React from 'react';
import { Link } from 'react-router-dom';

class Preferiti extends React.Component {
  constructor() {
    super();
    this.rimuovi = this.rimuovi.bind(this);
  }

  componentDidMount() {
    window.scrollTo(0, 0);
  }

  rimuovi(index) {
    this.props.removePreferito(index);
  }

  render() {
    const griglia = [];
    var id;
    for (let i = 0; i < this.props.preferiti.length; i++) {
        id=this.props.preferiti[i];
        const imageURL = this.props.HTTPServer + '/get-image?imageName=' + this.props.articoli[id].images[0];
        griglia[i] = (
            <li className="grid-item" key={i}>
                <div className="articles">
                    <Link to={`/articolo/${id}`} style={{textDecoration: 'none'}}>
                    <img
                        srcSet={`${imageURL}-small.webp 480w, ${imageURL}-medium.webp 1080w, ${imageURL}-large.webp 1920w`}
                        alt="Immagine del prodotto"
                    />
                    <div className="articleTitle" style={{ textAlign: 'center' }}> {this.props.articoli[id].nomeArticolo}</div>
                    <div className="articlePrice" style={{ color: 'purple' ,textAlign: 'center' }}>{this.props.articoli[id].prezzo} €</div>
                    </Link>
                    <button onClick={() => this.rimuovi(i)} className="removeButton">Rimuovi</button>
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

export default Preferiti;
