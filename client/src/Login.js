import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

function Login({ HTTPServer, login }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      const response = await fetch(`${HTTPServer}/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username: username, password: password }),
      });

      const data = await response.json();

      if (response.ok) {
        localStorage.setItem('token', data.token);
        console.log('Benvenuto');
        login(username, data.nome, data.cognome, data.telefono, data.indirizzo, data.carrello, data.preferiti, data.ordini);
        navigate('/articoli');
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
      <h2>Accedi al tuo account</h2>
      <form onSubmit={handleLogin}>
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
            onChange={(e) => setPassword(e.target.value)}
            required
            placeholder='Password'
          />
        </div>
        <button type="submit">Accedi</button>
      </form>
      {errorMessage && <p style={{ color: 'red' }}>{errorMessage}</p>}
    </div>
  );
}

export default Login;
