import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

function Vendi({ HTTPServer, username, aggiornaArticoli, nome, cognome, telefono }) {
    const [nomeArticolo, setNomeArticolo] = useState('');
    const [prezzo, setPrezzo] = useState('');
    const [quantita, setQuantita] = useState('');
    const [descrizione, setDescrizione] = useState('');
    const [categoria, setCategoria] = useState('');
    const [files, setFiles] = useState([]);
    const [errorMessage, setErrorMessage] = useState('');
    const navigate = useNavigate();

    const handleFileChange = (event) => {
        const selectedFiles = Array.from(event.target.files);
        if (selectedFiles.length > 5) {
            alert("Puoi caricare al massimo 5 immagini.");
            return;
        }
        setFiles(selectedFiles);
    };

    const handle = async (e) => {
        e.preventDefault();
        try {
            const formData = new FormData();
            formData.append("nomeArticolo", nomeArticolo);
            formData.append("username", username);
            formData.append("nome", nome);
            formData.append("cognome", cognome);
            formData.append("prezzo", prezzo);
            formData.append("quantita", quantita);
            formData.append("categoria", categoria);
            formData.append("descrizione", descrizione);
            formData.append("telefono", telefono);
            if(files.length==0 || files.length>5) {
                setErrorMessage('Devi selezionare 1-5 immagini.');
                return;
            }
            for (let i = 0; i < files.length; i++) {
                formData.append("images[]", files[i]);
            }
            const response = await fetch(`${HTTPServer}/upload`, {
                method: 'POST',
                body: formData
            });

            const data = await response.json();

            if (response.ok) {
                console.log(data.message);
                aggiornaArticoli();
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
        <h2>Inserisci i dati del tuo oggetto</h2>
        <form onSubmit={handle} style={{marginLeft: '4vw'}}>
            <label>Nome articolo</label><br/>
            <input
                type="text"
                value={nomeArticolo}
                onChange={(e) => setNomeArticolo(e.target.value)}
                required
                placeholder='Nome articolo'
                maxLength={30}
            />
            <br/><label>Prezzo</label><br/>
            <input
                type="number"
                value={prezzo}
                onChange={(e) => setPrezzo(e.target.value)}
                required
                placeholder='Prezzo'
            />
            <br/><label>Quantità</label><br/>
            <input
                type="number"
                value={quantita}
                onChange={(e) => setQuantita(e.target.value)}
                required
                placeholder='Quantità'
            />
            <br/><label>Categoria</label><br/>
            <select id="opzioni" name="opzioni" value={categoria} required onChange={(e) => setCategoria(e.target.value)}>
                <option value="" disabled>
                    Seleziona una categoria
                </option>
                <option value="Abbigliamento">Abbigliamento</option>
                <option value="Libri">Libri</option>
                <option value="Sport">Sport</option>
                <option value="Musica">Musica</option>
                <option value="Elettronica">Elettronica</option>
                <option value="Telefonia">Telefonia</option>
                <option value="Arredamento">Arredamento</option>
                <option value="Auto">Auto</option>
                <option value="Bici">Bici</option>
            </select>
            <br/><label>Descrizione</label><br/>
            <input
                type="text"
                value={descrizione}
                onChange={(e) => setDescrizione(e.target.value)}
                required
                placeholder='Descrizione'
            />
            <br/><label>Immagini (formato 4:5)</label>
            <input type="file" name="images[]" accept="image/*" multiple onChange={handleFileChange} />
            <br/><button type="submit">Pubblica</button>
        </form>
        {errorMessage && <p style={{ color: 'red' }}>{errorMessage}</p>}
    </div>
  );
}

export default Vendi;
