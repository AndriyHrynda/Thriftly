import React from 'react';
import { Link } from 'react-router-dom';

class Griglia extends React.Component {
  constructor(props) {
    super();

    this.state = {
      categoria: 'Tutto',
      categorie: ['Tutto', 'Abbigliamento', 'Libri', 'Sport', 'Musica','Elettronica', 'Telefonia', 'Arredamento', 'Auto', 'Bici'],
      isCategorieOpen: false,
    };

    this.showCategorie=this.showCategorie.bind(this);
    this.selezionaCategoria=this.selezionaCategoria.bind(this);
  }

  showCategorie() {
    this.setState(prevState => ({
      isCategorieOpen: !prevState.isCategorieOpen,
    }));
  }
  selezionaCategoria(categoria) {
    this.setState({ categoria });
    this.showCategorie();
  };

  render() {
    const griglia = [];
    var articolo;
    var count=0;
    for (let i = 0; i < this.props.articoli.length; i++) {
      articolo=this.props.articoli[i];
      if((this.state.categoria==="Tutto" || this.state.categoria === articolo.categoria) && articolo.quantita>0)
      {
        count++;
        const imageURL = this.props.HTTPServer + '/get-image?imageName=' + articolo.images[0];
        griglia[i] = (
          <li className="grid-item" key={i}>
            <div>
              <Link to={`/articolo/${i}`} className="articles">
                <img
                  srcSet={`${imageURL}-small.webp 480w, ${imageURL}-medium.webp 1024w, ${imageURL}-large.webp 1920w`}
                  alt="Immagine del prodotto"
                  fetchpriority="high"
                  loading={count > 4 ? 'lazy' : 'eager'}
                />
                <div className="articleTitle"> {articolo.nomeArticolo}</div>
                <div className="articlePrice" style={{ color: 'purple' ,textAlign: 'center' }}>{articolo.prezzo} €</div>
              </Link>
            </div>
          </li>
        ); 
      }
    }

    const r = <ul className="grid-container">{griglia}</ul>;

    return (
      <div className="articles-container">
        <button onClick={this.showCategorie} className='categoriaButton'>Categoria: {this.state.categoria}</button>

        {this.state.isCategorieOpen && (
          <div className="tendina">
            {this.state.categorie.map((categoria, index) => (
              <button key={index} className='categorieButton' onClick={() => this.selezionaCategoria(categoria)} >
                {categoria}
              </button>
            ))}
          </div>
        )}
        {r}
      </div>
    );
  }
}

export default Griglia;
