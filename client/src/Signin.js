import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

function Signin({ HTTPServer }) {
  const [nome, setNome] = useState('');
  const [cognome, setCognome] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [telefono, setTelefono] = useState('');
  const [indirizzo, setIndirizzo] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const navigate = useNavigate();

  const handleSignin = async (e) => {
    e.preventDefault();

    try {
      const response = await fetch(`${HTTPServer}/signin`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ nome: nome, cognome: cognome, username: username, password: password, telefono: telefono , indirizzo: indirizzo}),
      });

      const data = await response.json();

      if (response.ok) {
        console.log(data.message);
        navigate('/login');
      } else {
        setErrorMessage(data.message);
        console.log(data.message);
      }
    } catch (error) {
      setErrorMessage('Si è verificato un errore. Riprova più tardi.');
      console.log(error);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <h2>Crea un account</h2>
      <form onSubmit={handleSignin}>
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
          <label>Username</label>
          <br/>
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
            placeholder='Username'
          />
        </div>
        <div>
          <label>Password</label>
          <br/>
          <input
            type="password"
            value={password}
            minLength="5"
            onChange={(e) => setPassword(e.target.value)}
            required
            placeholder='Password'
          />
        </div>
        <div>
          <label>Telefono (con prefisso, es. +39)</label>
          <br/>
          <input
            type="tel"
            pattern="^\+?\d{10,15}$"
            value={telefono}
            onChange={(e) => setTelefono(e.target.value)}
            required
            placeholder='Telefono'
          />
        </div>
        <div>
          <label>Indirizzo</label>
          <br/>
          <input
            type="text"
            value={indirizzo}
            onChange={(e) => setIndirizzo(e.target.value)}
            required
            placeholder='Indirizzo'
          />
        </div>
        <button type="submit">Registrati</button>
      </form>
      {errorMessage && <p style={{ color: 'red' }}>{errorMessage}</p>}
    </div>
  );
}

export default Signin;
