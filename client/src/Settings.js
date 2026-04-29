import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

function Settings(props) {
    const navigate = useNavigate();
    const username = props.username;
    const [password, setPassword] = useState('');
    const [nome, setNome] = useState(props.nome);
    const [cognome, setCognome] = useState(props.cognome);
    const [telefono, setTelefono] = useState(props.telefono);
    const [indirizzo, setIndirizzo] = useState(props.indirizzo);
    const [errorMessage, setErrorMessage] = useState('');

    const salvaModifiche = async (event) => {
        event.preventDefault();

        try {
            const response = await fetch(`${props.HTTPServer}/settings`, {
                method: 'POST',
                headers: {
                'Content-Type': 'application/json',
                },
                body: JSON.stringify({ 
                    username: username, 
                    password: password,
                    nome: nome, 
                    cognome: cognome, 
                    telefono: telefono, 
                    indirizzo: indirizzo, 
                }),
            });

            const data = await response.json();

            if (response.ok) {
                props.aggiornaUtente();
                console.log('Dati aggiornati');
            } else {
                setErrorMessage(data.message);
                console.log(data.message);
            }
        } catch (error) {
            setErrorMessage('Si è verificato un errore. Riprova più tardi.');
            console.log(error);
        }
    };

    const logout = async (event) => {
        event.preventDefault();
        props.logout();
        navigate('/articoli');
    }

    return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <h2>Dati</h2>
        <form>
            <fieldset>
                <label>Username</label>
                <br/>
                <input
                    type="text"
                    value={username}
                    disabled
                />
                <label>Password</label>
                <br/>
                <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    placeholder='Password'
                />
                <label>Nome</label>
                <br/>
                <input
                    type="text"
                    value={nome}
                    onChange={(e) => setNome(e.target.value)}
                    required
                    placeholder='Nome'
                />
                <label>Cognome</label>
                <br/>
                <input
                    type="text"
                    value={cognome}
                    onChange={(e) => setCognome(e.target.value)}
                    required
                    placeholder='Cognome'
                />
                <label>Telefono</label>
                <br/>
                <input
                    type="text"
                    value={telefono}
                    onChange={(e) => setTelefono(e.target.value)}
                    required
                    placeholder='Telefono'
                />
                <label>Indirizzo</label>
                <input
                type="text"
                value={indirizzo}
                onChange={(e) => setIndirizzo(e.target.value)}
                required
                placeholder='Indirizzo'
                />
            </fieldset>
            <button onClick={(e) => salvaModifiche(e)} className="buyButton">Salva Modifiche</button>
            {errorMessage && <p style={{ color: 'red' }}>{errorMessage}</p>}
            <button onClick={(e) => logout(e)} className="removeButton" style={{width: '99%'}}>Esci dall'account</button>
            </form>
        </div>
    );
}

export default Settings;
