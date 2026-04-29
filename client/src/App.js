import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Link } from 'react-router-dom';
import Login from './Login';
import Signin from './Signin';
import Settings from './Settings';
import Griglia from './Griglia';
import Articolo from './Articolo';
import Ordini from './Ordini';
import Vendi from './Vendi';
import Vendite from './Vendite';
import Vendita from './Vendita';
import Carrello from './Carrello';
import Compra from './Compra';
import Preferiti from './Preferiti';
import ChatUtente from './ChatUtente';

class App extends React.Component {
  constructor() {
    super();

    this.state = {
      funzioni: ['Articoli', 'Ordini', 'Vendi', 'Vendite', 'Chats'],
      articoli: [],
      HTTPServer: 'http://localhost:3001',
      selectedArticle: null,
      username: null,
      nome: null,
      cognome: null,
      telefono: null,
      indirizzo: null,
      carrello: [],
      preferiti: [],
      ordini: [],
      compraInfo: null,
      dettagliInfo: null,
      width: window.innerWidth*window.devicePixelRatio,
      preload: false,
    };
    
    this.aggiornaArticoli = this.aggiornaArticoli.bind(this);
    this.aggiornaUtente = this.aggiornaUtente.bind(this);
    this.login = this.login.bind(this);
    this.logout = this.logout.bind(this);
    this.createFunzioni = this.createFunzioni.bind(this);
    this.addCarrello = this.addCarrello.bind(this);
    this.removeCarrello = this.removeCarrello.bind(this);
    this.addPreferito = this.addPreferito.bind(this);
    this.removePreferito = this.removePreferito.bind(this);
    this.caricaCompraInfo = this.caricaCompraInfo.bind(this);
    this.caricaDettagliInfo = this.caricaDettagliInfo.bind(this);

    this.preloadImages=this.preloadImages.bind(this);
  }

  componentDidMount() {    
    this.aggiornaArticoli();
    const token = localStorage.getItem('token');
    if (token) {
      try {
        console.log("Carico i dati del profilo");
        fetch(`${this.state.HTTPServer}/profile`, {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        })
        .then((response) => response.json())
        .then((data) => {
          if (data) {
            this.setState({ 
              nome: data.nome,
              cognome: data.cognome,
              username: data.username,
              telefono: data.telefono,
              indirizzo: data.indirizzo,
              carrello: data.carrello || [],
              preferiti: data.preferiti || [],
              ordini: data.ordini || [],
            });
          } else {
            console.log("Token non valido o scaduto");
          }
        })
        .catch((error) => {
          console.error("Errore durante la verifica del token:", error);
        });
      } catch (error) {
        console.error("Errore nella gestione della richiesta:", error);
      }
    }
  }

  login(username, nome, cognome, telefono, indirizzo, carrello, preferiti, ordini) {
    if(!this.state.username) {
      this.state.preferiti.forEach(item => {
        if (!preferiti.includes(item)) {
          preferiti.push(item);
        }
      });
      this.state.carrello.forEach(item => {
        if (!carrello.some(existingItem => existingItem.id === item.id)) {
          carrello.push(item);
        }
      });
    }
    this.setState({
      nome: nome,
      cognome: cognome,
      username: username,
      telefono: telefono,
      indirizzo: indirizzo,
      carrello: carrello,
      preferiti: preferiti,
      ordini: ordini,
    }, () => {
        this.caricaUtente();
      }
    );
  }

  logout() {
    this.setState({
      nome: null,
      cognome: null,
      username: null,
      telefono: null,
      indirizzo: null,
      carrello: [],
      preferiti: [],
      ordini: [],
    });
  }

  preloadImages() {
    let formato = '';
  
    if (this.state.width < 480) {
      formato = 'small';
    } else if (this.state.width < 1024) {
      formato = 'medium';
    } else {
      formato = 'large';
    }
    this.state.articoli.slice(0, 4).forEach(articolo => {
      const imageURL = `${this.state.HTTPServer}/get-image?imageName=${articolo.images[0]}-${formato}.webp`;
      const preloadLink = document.createElement('link');
      preloadLink.rel = 'preload';
      preloadLink.href = imageURL;
      preloadLink.as = 'image';
      document.head.appendChild(preloadLink);
    });
    this.setState({
      preload: true,
    });
  }

  aggiornaArticoli() {
    fetch(`${this.state.HTTPServer}/articles`)
      .then((response) => response.json())
      .then((data) => {
        this.setState({ 
          articoli: Array.isArray(data) ? data : [] 
        }, () => {
          if(!this.state.preload) {
            this.preloadImages(); 
          }
        });
      })
      .catch((error) => {
        console.error('Errore nel recupero degli articoli:', error);
      });
  }
  aggiornaUtente () {
    fetch(`${this.state.HTTPServer}/aggiornaUtente`, {
      method: 'POST',
      headers: {
      'Content-Type': 'application/json',
      },
      body: JSON.stringify({ 
          username: this.state.username
      }),
    })
    .then((response) => response.json())
    .then((data) => {
      this.setState({
        nome: data.nome,
        cognome: data.cognome,
        telefono: data.telefono,
        indirizzo: data.indirizzo,
        carrello: data.carrello,
        preferiti: data.preferiti,
        ordini: data.ordini,
      });
    })
    .catch((error) => {
      console.error("Errore nel recupero dei dati dell'utente:", error);
    });
  }
  caricaUtente () {
    if(this.state.username) {
      fetch(`${this.state.HTTPServer}/caricaUtente`, {
        method: 'POST',
        headers: {
        'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
            username: this.state.username,
            nome: this.state.nome,
            cognome: this.state.cognome,
            telefono: this.state.telefono,
            indirizzo: this.state.indirizzo,
            carrello: this.state.carrello,
            preferiti: this.state.preferiti,
        }),
      })
      .then((response) => 
        response.json().then(data => ({ response, data }))
      )
      .then(({ response, data }) => {
        if (response.ok) {
          console.log(data.message);
        } else {
          console.log("Errore: " + data.message);
        }
      })
      .catch((error) => {
        console.error("Errore nel recupero dei dati dell'utente:", error);
      });
    }
  }

  addCarrello(id, quantita) {
    const existingItemIndex = this.state.carrello.findIndex(item => item.id === id);
    if (existingItemIndex === -1)
    {
      this.setState(prevState => {
        return { 
          carrello: [...prevState.carrello, { id, quantita }] 
        }}, () => {
          this.caricaUtente();
        }
      );
    }
    else
    {
      this.setState(prevState => {
        const updatedCarrello = [...prevState.carrello];
        updatedCarrello[existingItemIndex] = { id, quantita };
        return { 
          carrello: updatedCarrello
        };
      }, () => {
          this.caricaUtente();
        }
      );
    }
  }
  removeCarrello(index) {
    this.setState(prevState => {
      const updatedCarrello = [...prevState.carrello];
      updatedCarrello.splice(index, 1);
      return { carrello: updatedCarrello };
    }, () => {
        this.caricaUtente();
      }
    );
  }

  addPreferito(id) {
    const existingItemIndex = this.state.preferiti.findIndex(item => item === id);
    if (existingItemIndex === -1)
    {
      this.setState(prevState => {
        return { 
          preferiti: [...prevState.preferiti, id] 
        };
      }, () => {
          this.caricaUtente();
        }
      );
    }
  }
  removePreferito(index) {
    this.setState(prevState => {
      const updatedPreferiti = [...prevState.preferiti];
      updatedPreferiti.splice(index, 1);
      return { preferiti: updatedPreferiti };
    }, () => {
        this.caricaUtente();
      }
    );
  }

  caricaCompraInfo (compraInfo) {
    this.setState({
      compraInfo: compraInfo,
    });
  }
  caricaDettagliInfo (dettagliInfo) {
    this.setState({
      dettagliInfo: dettagliInfo,
    });
  }

  createFunzioni() {
    const cells = [];
    for(var i=0; i<this.state.funzioni.length; i++)
    {
      cells[i] = <Link key={i} className="list-item" to={`/${this.state.funzioni[i]}`}>{this.state.funzioni[i]}</Link>;
    }
    return cells;
  }
  /* LE IMMAGINI CARICATE SRCSET SONO INFLUENZATE DALLA WIDTH CALCOLATA MOLTIPLICANDO window.innerWidth e window.devicePixelRatio  */
  render() {
    return (
      <Router>
          <header style={{ display: 'flex', top: '0', position: 'sticky', backgroundColor: 'white', zIndex: '1000'}}>
            <h1 style={{ display: 'inline-block', marginLeft: '1vw', marginRight: 'auto' }}>
              Thriftly
              &nbsp;
              <img 
                src={`${this.state.HTTPServer}/get-image?imageName=logo2.webp`}
                alt="Logo"
                className="logo"
                ></img>
            </h1>
            <div className="icons-div">
              <Link className="icons-link" to={`/preferiti`}>
                <img 
                src={`${this.state.HTTPServer}/get-image?imageName=heart.svg`}
                alt="Preferiti"
                className="icons-img"
                ></img>
                <div className="iconsText">Preferiti</div>
              </Link>
              <Link className="icons-link" to={`/carrello`}>
               <img 
                src={`${this.state.HTTPServer}/get-image?imageName=chart.svg`}
                alt="Carrello"
                className="icons-img"
                ></img>
                <div className="iconsText">Carrello</div>
              </Link>
              <Link className="icons-link" to={`/login`}>
                <img 
                src={`${this.state.HTTPServer}/get-image?imageName=login.svg`}
                alt="Login"
                className="icons-img"
                ></img>
                <div className="iconsText">Login</div>
              </Link>
              <Link className="icons-link" to={`/signin`}>
                <img 
                src={`${this.state.HTTPServer}/get-image?imageName=signin.svg`}
                alt="Registrati"
                className="icons-img"
                ></img>
                <div className="iconsText">Signin</div>
              </Link>
              <Link className="icons-link" to={`/settings`}>
                <img 
                src={`${this.state.HTTPServer}/get-image?imageName=settings.svg`}
                alt="Impostazioni"
                className="icons-img"
                ></img>
                <div className="iconsText">Profilo</div>
              </Link>
            </div>
          </header>
          
          <div className="scroll-container">
            {this.createFunzioni()}
          </div>

          {/* Gestisci il routing con Routes */}
          <div style={{marginLeft: '1vw'}}>
          <Routes>
            <Route
              exact
              path="/"
              element={
                <Griglia
                  HTTPServer={this.state.HTTPServer}
                  articoli={this.state.articoli}
                />
              }
            />
            <Route
              exact
              path="/settings"
              element={
                this.state.username ? (
                <Settings
                  username={this.state.username}
                  nome={this.state.nome}
                  cognome={this.state.cognome}
                  telefono={this.state.telefono}
                  indirizzo={this.state.indirizzo}
                  HTTPServer={this.state.HTTPServer}
                  aggiornaUtente={this.aggiornaUtente}
                  logout={this.logout}
                />) : (
                  <div className='alert-div'>Per accedere a questa sezione deve prima effettuare il Login</div>
                )
              }
            />
            <Route
              exact
              path="/login"
              element={
                <Login
                  HTTPServer={this.state.HTTPServer}
                  login={this.login}
                />
              }
            />
            <Route
              exact
              path="/signin"
              element={
                <Signin
                  HTTPServer={this.state.HTTPServer}
                />
              }
            />
            <Route
              exact
              path="/articoli"
              element={
                <Griglia
                  HTTPServer={this.state.HTTPServer}
                  articoli={this.state.articoli}
                />
              }
            />
            <Route
              exact
              path="/vendi"
              element={
                this.state.username ? (
                <Vendi
                  HTTPServer={this.state.HTTPServer}
                  username={this.state.username}
                  aggiornaArticoli={this.aggiornaArticoli}
                  nome={this.state.nome}
                  cognome={this.state.cognome}
                  telefono={this.state.telefono}
                />) : (
                  <div className='alert-div'>Per accedere a questa sezione deve prima effettuare il Login</div>
                )
              }
            />
            <Route
              exact
              path="/articolo/:id"
              element={
                this.state.articoli.length > 0 ? (
                  <Articolo
                    username={this.state.username}
                    carrello={this.state.carrello}
                    articoli={this.state.articoli}
                    HTTPServer={this.state.HTTPServer}
                    addCarrello={this.addCarrello}
                    addPreferito={this.addPreferito}
                  />
                ) : (
                  <div className='alert-div'>Articolo non trovato</div>
                )
              }
            />
            <Route
              exact
              path="/carrello"
              element={
                (this.state.carrello && this.state.carrello.length>0) ? (
                  <Carrello
                    username={this.state.username}
                    HTTPServer={this.state.HTTPServer}
                    articoli={this.state.articoli}
                    carrello={this.state.carrello}
                    removeCarrello={this.removeCarrello}
                    caricaCompraInfo={this.caricaCompraInfo}
                  />
                ) : (
                  <div className='alert-div'>Non ci sono oggetti nel carrello</div>
                )
              }
            />
            <Route
              exact
              path="/compra"
              element={
                <Compra
                  username={this.state.username}
                  nome={this.state.nome}
                  cognome={this.state.cognome}
                  telefono={this.state.telefono}
                  indirizzo={this.state.indirizzo}
                  HTTPServer={this.state.HTTPServer}
                  removeCarrello={this.removeCarrello}
                  compraInfo={this.state.compraInfo}
                />
              }
            />
            <Route
              exact
              path="/preferiti"
              element={
                (this.state.preferiti &&  this.state.preferiti.length>0) ? (
                  <Preferiti
                    HTTPServer={this.state.HTTPServer}
                    articoli={this.state.articoli}
                    preferiti={this.state.preferiti}
                    removePreferito={this.removePreferito}
                  />
                ) : (
                  <div className='alert-div'>Non ci sono oggetti salvati</div>
                )
              }
            />
            <Route
              exact
              path="/ordini"
              element={
                (this.state.username) ? (
                  (this.state.ordini &&  this.state.ordini.length>0) ? (
                    <Ordini
                      HTTPServer={this.state.HTTPServer}
                      articoli={this.state.articoli}
                      ordini={this.state.ordini}
                      aggiornaUtente={this.aggiornaUtente}
                    />
                  ) : (
                    <div className='alert-div'>Non sono stati effettuati degli ordini</div>
                  )
                ) : (
                  <div className='alert-div'>Per accedere a questa sezione deve prima effettuare il Login</div>
                )
              }
            />
            <Route
              exact
              path="/vendite"
              element={
                (this.state.username) ? (
                  <Vendite
                    username={this.state.username}
                    HTTPServer={this.state.HTTPServer}
                    articoli={this.state.articoli}
                    caricaDettagliInfo={this.caricaDettagliInfo}
                  />
                ) : (
                  <div className='alert-div'>Per accedere a questa sezione deve prima effettuare il Login</div>
                )
              }
            />
            <Route
              exact
              path="/vendita"
              element={
                (this.state.username) ? (
                  <Vendita
                    username={this.state.username}
                    HTTPServer={this.state.HTTPServer}
                    dettagliInfo={this.state.dettagliInfo}
                  />
                ) : (
                  <div className='alert-div'>Per accedere a questa sezione deve prima effettuare il Login</div>
                )
              }
            />
            <Route
              exact
              path="/chats"
              element={
                (this.state.username) ? (
                  <ChatUtente
                    username={this.state.username}
                    HTTPServer={this.state.HTTPServer}
                    articoli={this.state.articoli}
                  />
                ) : (
                  <div className='alert-div'>Per accedere a questa sezione deve prima effettuare il Login</div>
                )
              }
            />
          </Routes>
          </div>
      </Router>
    );
  }
}

export default App;