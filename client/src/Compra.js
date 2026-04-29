import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

function Compra(props) {
    const navigate = useNavigate();
    const [nome, setNome] = useState(props.nome);
    const [cognome, setCognome] = useState(props.cognome);
    const [telefono, setTelefono] = useState(props.telefono);
    const [indirizzo, setIndirizzo] = useState(props.indirizzo);
    const [spedizione, setSpedizione] = useState('');
    const [errorMessage, setErrorMessage] = useState('');
    const index=props.compraInfo.index;
    const articolo=props.compraInfo.articolo;
    const quantita=props.compraInfo.quantita;

    const compra = async (event, index, articolo, quantita) => {
        event.preventDefault();

        try {
            const response = await fetch(`${props.HTTPServer}/buy`, {
                method: 'POST',
                headers: {
                'Content-Type': 'application/json',
                },
                body: JSON.stringify({ 
                    username: props.username, 
                    nome: nome, 
                    cognome: cognome, 
                    telefono: telefono, 
                    indirizzo: indirizzo, 
                    spedizione: spedizione, 
                    articolo: articolo, 
                    quantita: quantita,
                }),
            });

            const data = await response.json();

            if (response.ok) {
                console.log('Oggetto comprato');
                props.removeCarrello(index);
                navigate('/carrello');
            } else {
                setErrorMessage(data.message);
                console.log(data.message);
            }
        } catch (error) {
            setErrorMessage('Si è verificato un errore. Riprova più tardi.');
            console.log(error);
        }
    };

    const totale=articolo.prezzo*quantita;

    return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <h2>Riepilogo</h2>
        <form>
            <fieldset>
                <legend>Dati utente</legend>
                <div>
                    <label>Nome</label>
                    <br/>
                    <input
                        type="text"
                        value={nome}
                        onChange={(e) => setNome(e.target.value)}
                        required
                        placeholder='Nome'
                    />
                </div>
                <div>
                    <label>Cognome</label>
                    <br/>
                    <input
                        type="text"
                        value={cognome}
                        onChange={(e) => setCognome(e.target.value)}
                        required
                        placeholder='Cognome'
                    />
                </div>
                <div>
                    <label>Telefono</label>
                    <br/>
                    <input
                        type="text"
                        value={telefono}
                        onChange={(e) => setTelefono(e.target.value)}
                        required
                        placeholder='Telefono'
                    />
                </div>
            </fieldset>
            <fieldset>
                <legend>Indirizzo</legend>
                <input
                    type="text"
                    value={indirizzo}
                    onChange={(e) => setIndirizzo(e.target.value)}
                    required
                    placeholder='Indirizzo'
                />
            </fieldset>
            <fieldset style={{width: 'auto'}}>
                <legend>Spedizione</legend>
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: '1vw' }}>
                    <input
                        type="radio"
                        name="spedizione"
                        value="Standard"
                        onChange={(e) => setSpedizione(e.target.value)}
                        style={{width: 'auto'}}
                    />
                    Spedizione Standard - {(totale > 50) ? "Gratis" : "2,50 €"}
                </label>
                <br/>
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: '1vw' }}>
                    <input
                        type="radio"
                        name="spedizione"
                        value="Premium"
                        onChange={(e) => setSpedizione(e.target.value)}
                        style={{width: 'auto'}}
                    />
                    Spedizione Premium - 4,99 €
                </label>
            </fieldset>
            <button onClick={(e) => compra(e, index, articolo, quantita)} className="buyButton">Compra ora</button>
            </form>
        {errorMessage && <p style={{ color: 'red' }}>{errorMessage}</p>}
        </div>
    );
}

export default Compra;
