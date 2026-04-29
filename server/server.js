import http from 'http';
import fs from 'fs';
import WebSocket from 'ws';
import { WebSocketServer } from 'ws';

import lighthouse from 'lighthouse';
import * as chromeLauncher from 'chrome-launcher';
import express from 'express';
import cors from 'cors';

import { fileURLToPath } from 'url';
import path from 'path';

import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';

import multer from 'multer';
import mongoose from 'mongoose';
import sharp from 'sharp';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const wss = new WebSocketServer({ port: 3002 });

//DATABASE
const articleSchema = new mongoose.Schema({
    nomeArticolo: { type: String, required: true },
    username: { type: String, required: true },
    nome: { type: String, required: true },
    cognome: { type: String, required: true },
    prezzo: { type: Number, required: true },
    quantita: { type: Number, required: true },
    categoria: { type: String, required: true },
    descrizione: { type: String, required: true },
    telefono: { type: String, required: true },
    images: { type: [String], required: true },
    acquirenti: { type: [Object], required: false }
});
const Article = mongoose.model('Article', articleSchema);
const userSchema = new mongoose.Schema({
    nome: { type: String, required: true },
    cognome: { type: String, required: true },
    username: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    telefono: { type: String, required: true },
    indirizzo: { type: String, required: true },
    carrello: { type: [Object], required: false },
    preferiti: { type: [String], required: false },
    ordini: { type: [Object], required: false },
});
const User = mongoose.model('User', userSchema);
const messageSchema = new mongoose.Schema({
    mittente: { type: String, required: true },
    destinatario: { type: String, required: true },
    messaggio: { type: String, required: true },
    timestamp: { type: Date, default: Date.now }
});
const Message = mongoose.model('Message', messageSchema);

mongoose.connect('mongodb://localhost:27017/mioDatabase', { })
.then(() => {
    const users = [
        { nome:'Mario', cognome: 'Rossi', username: 'mario', password: 'password', telefono: '+393368129461', indirizzo: 'Via Indipendenza' },
        { nome:'Luca', cognome: 'Ferrari', username: 'luca', password: 'password', telefono: '+393373013628', indirizzo: 'Viale del Risorgimento' },
    ];
    const articles = [
      { nomeArticolo: 'Fischer XTR RC4', username: 'mario', nome:'Mario', cognome: 'Rossi', prezzo: 449, quantita: 5, categoria: 'Sport', descrizione: 'Sci', telefono:'+393368129461', images: ['fischer'] },
      { nomeArticolo: 'Maglietta a maniche lunghe', username: 'mario', nome:'Mario', cognome: 'Rossi', prezzo: 29, quantita: 10, categoria: 'Abbigliamento', descrizione: 'Maglietta premium pesante a maniche lunghe', telefono:'+393368129461', images: ['maglia'] },
      { nomeArticolo: 'Scott Scale 980 Blue', username: 'luca', nome:'Luca', cognome: 'Ferrari', prezzo: 650, quantita: 2, categoria: 'Bici', descrizione: 'Telaio Scale in lega di alluminio 6061 QR', telefono:'+393373013628', images: ['bici'] },
      { nomeArticolo: 'PC Desktop gaming', username: 'luca', nome:'Luca', cognome: 'Ferrari', prezzo: 800, quantita: 1, categoria: 'Elettronica', descrizione: 'PC Desktop gaming Ryzen 5 5600, RTX 4060, 16GB RAM, 1TB SSD NVMe', telefono:'+393373013628', images: ['computer'] },
      { nomeArticolo: 'Apple iPhone 16 Pro Max', username: 'mario', nome:'Mario', cognome: 'Rossi', prezzo: 1200, quantita: 2, categoria: 'Telefonia', descrizione: 'APPLE iPhone 16 Pro Max 256GB Titanio nero + APPLE Custodia MagSafe trasparente per iPhone 16 Pro Max o APPLE Custodia MagSafe in silicone per iPhone 16 Pro Max - Nero', telefono:'+393368129461', images: ['telefono', 'telefono2', 'telefono3'] },
      { nomeArticolo: 'Sci Head', username: 'mario', nome:'Mario', cognome: 'Rossi', prezzo: 500, quantita: 4, categoria: 'Sport', descrizione: 'Head Sci Supershape e-Speed + PRD 12 GW', telefono:'+393368129461', images: ['head'] },
    ];

    users.forEach(async (user) => {
        try {
          const existingUser = await User.findOne({ username: user.username });
          
          if (!existingUser) {
            const nuovoUtente = new User(user);
            await nuovoUtente.save();
          }
        } catch (error) {
          console.error('Errore nel salvataggio dell\'articolo:', error);
        }
    });
    articles.forEach(async (article) => {
        try {
          const existingArticolo = await Article.findOne({ nomeArticolo: article.nomeArticolo });
          
          if (!existingArticolo) {
            const nuovoArticolo = new Article(article);
            await nuovoArticolo.save();
          }
        } catch (error) {
          console.error('Errore nel salvataggio dell\'articolo:', error);
        }
    });
  })
  .catch((error) => {
    console.error('Errore nella connessione al database:', error);
  });

const db = mongoose.connection;
db.on('error', console.error.bind(console, 'Errore di connessione:'));
db.once('open', () => {
    console.log('Connessione al database riuscita!');
});


wss.on('connection', function connection(ws) 
{
    ws.on('message', function incoming(message) 
    {
        const data = JSON.parse(message);
        console.log(data);

        if (data && !data.message) {
            if (!ws.sender && !ws.receiver)
            {
                console.log("Avviata chat tra "+data.sender+" e "+data.receiver);
                ws.sender=data.sender;
                ws.receiver=data.receiver;
                try {
                    Message.find({
                        $or: [
                            { mittente: data.sender, destinatario: data.receiver },
                            { mittente: data.receiver, destinatario: data.sender }
                        ]
                    })
                    .sort({ timestamp: 1 })
                    .then(messaggi => {
                        messaggi.forEach(messaggio => {
                            const json = JSON.stringify({ sender: messaggio.mittente, message: messaggio.messaggio });
                            ws.send(json);
                        });
                    })
                    .catch(err => {
                        console.error(err);
                    });                
                } catch (err) {
                    console.error(err);
                }
            }
        } 
        else 
        {
            console.log("Server: "+ws.sender+" ha inviato un messaggio a "+ws.receiver);
            handleMessage(data, ws);
        }
    });

    // Funzione per gestire la chiusura della connessione
    ws.on('close', function () {
        ws.close();
        console.log("Server: "+ws.sender+" chiudo");
    });
});

// Funzione per gestire i messaggi inviati dai client WebSocket
function handleMessage(data, ws) 
{
    var message=data.message;

    wss.clients.forEach(client => {
        if ((client.sender === ws.sender || client.sender === ws.receiver) && client.readyState === WebSocket.OPEN) {
            const json = JSON.stringify({ sender: ws.sender, message: message });
            const newMessage = new Message({
                mittente: ws.sender,
                destinatario: ws.receiver,
                messaggio: message,
            });
            newMessage.save();
            client.send(json);
        }
    });
}

dotenv.config();

const app = express();
app.use(cors({
    origin: ['http://localhost:3000'],
  }));
app.use(express.static('public'));
app.use(express.json());

//FUNZIONE PER CARICARE LE IMMAGINI
app.get('/get-image', (req, res) => {
    const imageName = req.query.imageName;
    if (!imageName) {
        return res.status(400).send('Parametro "imageName" mancante');
    }
    const imagePath = path.join(__dirname, 'public', 'images', imageName);
    var extname = path.extname(imagePath).toLowerCase();
    let mimeType = 'application/octet-stream'
    if (extname === '.png') mimeType = 'image/png';
    else if (extname === '.svg') mimeType = 'image/svg+xml';
    else if (extname === '.webp') mimeType = 'image/webp';
    else if (extname === '.jpg' || extname === '.jpeg') mimeType = 'image/jpeg';
    
    fs.readFile(imagePath, (err, data) => {
        if (err) {
            return res.status(404).send('Immagine non trovata');
        }

        res.setHeader('Cache-Control', 'public, max-age=3600');
        res.writeHead(200, { 'Content-Type': mimeType });
        res.end(data);
    });
});

//FUNZIONE CHE RESTITUISCE GLI ARTICOLI
app.get('/articles', async (req, res) => {
    try {
        const articles = await Article.find(); 
        res.json(articles); 
    } catch (error) {
        console.error('Errore durante il recupero degli articoli:', error);
        res.status(500).json({ message: 'Errore durante il recupero degli articoli.' });
    }
});

//FUNZIONE CHE GESTISCE LOGIN
app.post('/login', async (req, res) => {
    const { username, password } = req.body;
    const user = await User.findOne({ username: username, password: password });

    if (user) {
        const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET, { expiresIn: '1h' });
        return res.json({ token: token, nome: user.nome, cognome: user.cognome, telefono: user.telefono, indirizzo: user.indirizzo, carrello: user.carrello, preferiti: user.preferiti, ordini: user.ordini });
    }

    res.status(401).json({ message: 'Credenziali non valide' });
});

//FUNZIONE CHE GESTISCE REGISTRAZIONE
app.post('/signin', async (req, res) => {
    const { nome, cognome, username, password, telefono, indirizzo } = req.body;
    const user = await User.findOne({ username: username });
    if(user) {
        return res.status(401).json({ message: 'Username già registrato' });
    }
    const newUser = new User({
        nome: nome,
        cognome: cognome,
        username: username,
        password: password,
        telefono: telefono,
        indirizzo: indirizzo,
        carrello: [],
        preferiti: [],
        ordini: [],
    });

    await newUser.save();
    return res.json({ message: 'Registrato' });
});

//FUNZIONE CHE GESTISCE TOKEN AUTENTICAZIONE
app.get('/profile', async (req, res) => {
    const token = req.headers['authorization']?.split(' ')[1];
    
    if (!token) {
        return res.status(401).json({ message: 'Token non fornito' });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findById(decoded.userId); 
        
        if (!user) {
            return res.status(401).json({ message: 'Utente non trovato' });
        }

        res.json({ username: user.username, nome: user.nome, cognome: user.cognome, telefono: user.telefono, indirizzo: user.indirizzo, carrello: user.carrello, preferiti: user.preferiti, ordini: user.ordini });
    } catch (err) {
        res.status(401).json({ message: 'Token non valido o scaduto' });
    }
});


//FUNZIONE CHE GESTISCE GLI ACQUISTI
app.post('/buy', async (req, res) => {
    const { username, nome, cognome, telefono, indirizzo, spedizione, articolo, quantita } = req.body;
    const articoloDB = await Article.findOne({ _id: articolo._id });
    if(quantita > articoloDB.quantita)
    {
        return res.status(401).json({ message: 'La quantità richiesta non è disponibile' });
    }
    try {
        var prezzoSpedizione;
        if(spedizione == "Standard") {
            if(articolo.prezzo > 50) {
                prezzoSpedizione=0;
            } else {
                prezzoSpedizione=2,5;
            }
        }
        else {
            prezzoSpedizione=4,99;
        }
        const prezzoTotale=(articolo.prezzo*quantita)+prezzoSpedizione;
        await Article.findByIdAndUpdate(
          articolo._id, {
            $inc: { quantita: -quantita },
            $push: { acquirenti: { 
                username: username, 
                nome: nome, 
                cognome: cognome, 
                telefono: telefono, 
                indirizzo: indirizzo, 
                spedizione: spedizione, 
                quantita: quantita, 
                prezzoTotale:prezzoTotale 
            } } 
        }, { new: true }
        );

        const updatedUser = await User.findOneAndUpdate(
            { username: username },
            { 
                $push: { ordini: { 
                    articolo: articolo, 
                    quantita: quantita
                } } 
            },
            { new: true }
        );
    } catch (error) {
        console.error("Errore durante aggiornamento dell'articolo", error);
    }
    
    return res.json({ message: 'Oggetto acquistato' });
});

//FUNZIONE CHE INVIA GLI OGGETTI PUBBLICATI DA UN UTENTE
app.post('/vendite', async (req, res) => {
    var vendite = [];
    const { username } = req.body;
    try {
        vendite = await Article.find({ username: username });    
    } catch (error) {
        console.error(`Errore durante il recupero degli articoli dell'utente ${username}:`, error);
    }
    return res.json({ vendite: vendite });
});

//FUNZIONE CHE AGGIORNA VALORI DELL'UTENTE
app.post('/aggiornaUtente', async (req, res) => {
    const { username } = req.body;
    const user = await User.findOne({ username: username });

    if (user) {
        return res.json({ nome: user.nome, cognome: user.cognome, telefono: user.telefono, indirizzo: user.indirizzo, carrello: user.carrello, preferiti: user.preferiti, ordini: user.ordini });
    }

    res.status(401).json({ message: 'Aggiornamento fallito' });
});

//FUNZIONE PER AGGIORNARE VALORI DELL'UTENTE NEL DB
app.post('/caricaUtente', async (req, res) => {
    const { username, nome, cognome, telefono, indirizzo, carrello, preferiti, ordini } = req.body;
    const updatedUser = await User.findOneAndUpdate(
        { username: username },
        {
            nome: nome,
            cognome: cognome,
            telefono: telefono,
            indirizzo: indirizzo,
            carrello: carrello || [],
            preferiti: preferiti || [],
        },
        {
            new: true,
            upsert: true,
        }
    );
    if (updatedUser) {
        res.status(200).json({ message: 'Utente aggiornato con successo' });
    } else {
        res.status(404).json({ message: 'Utente non trovato' });
    }
});

//FUNZIONE CHE GESTISCE IMPOSTAZIONI PROFILO UTENTE
app.post('/settings', async (req, res) => {
    const { nome, cognome, username, password, telefono, indirizzo } = req.body;
    const updatedUser = await User.findOneAndUpdate(
        { username: username }, {
            nome: nome,
            cognome: cognome,
            password: password,
            telefono: telefono,
            indirizzo: indirizzo,
        }, {
            new: true,
            upsert: true,
        }
    );
    if (updatedUser) {
        res.status(200).json({ message: 'Utente aggiornato con successo' });
    } else {
        res.status(404).json({ message: 'Utente non trovato' });
    }
});

//FUNZIONE CHE RESTITUISCE LE CHAT DEL VENDITORE
app.post('/chats', async (req, res) => {
    var chats = [];
    const { username } = req.body;
    try {
        const messages = await Message.find({
            $or: [
              { mittente: username },
              { destinatario: username }
            ]
          });
      
          const chats = messages.map(message => 
            message.mittente === username 
              ? { username: message.destinatario } 
              : { username: message.mittente }
          );
      
          // Rimuovi eventuali duplicati
          const uniqueChats = [...new Set(chats.map(chat => JSON.stringify(chat)))].map(chat => JSON.parse(chat));
        return res.json({ chats: uniqueChats });
    } 
    catch (error) {
        console.error(`Errore durante il recupero delle chat del venditore ${username}:`, error);
        res.status(401).json();
    }
});

// Configurazione di multer per salvare i file in memoria
const storage = multer.memoryStorage(); 
const upload = multer({ storage: storage });

const sizes = {
    small: { width: 200, height: 250 },
    medium: { width: 400, height: 500 },
    large: { width: 800, height: 1000 }
};

//FUNZIONE CHE SI OCCUPA DEL SALVATAGGIO DEGLI ARTICOLI
app.post('/upload', upload.array('images[]', 5), async (req, res) => {
    if (!req.files || req.files.length === 0) {
        return res.status(400).json({ message: 'Nessun file caricato' });
    }

    const { nomeArticolo, username, nome, cognome, prezzo, quantita, categoria, descrizione, telefono } = req.body;
    const images = [];

    try {
        for (const file of req.files) {
            const timestamp = Date.now().toString();

            // Creazione delle varianti delle immagini
            for (const [key, size] of Object.entries(sizes)) {
                const resizedBuffer = await sharp(file.buffer)
                    .resize(size.width, size.height)
                    .toFormat('webp')
                    .toBuffer();

                const filePath = path.join('public/images', `${timestamp}-${key}.webp`);
                await fs.promises.writeFile(filePath, resizedBuffer);
            }
            images.push(timestamp);
        }

        const newArticle = new Article({
            nomeArticolo: nomeArticolo,
            username: username,
            nome: nome,
            cognome: cognome,
            prezzo: prezzo,
            quantita: quantita,
            categoria: categoria,
            descrizione: descrizione,
            telefono: telefono,
            images: images,
            acquirenti: []
        });

        await newArticle.save();
        res.json({ message: 'Articolo caricato con successo!' });
    } catch (error) {
        console.error('Errore durante il salvataggio dell\'articolo:', error);
        res.status(500).json({ message: 'Errore durante il salvataggio dell\'articolo.' });
    }
});

const PORT = process.env.PORT || 3001;
http.createServer(app).listen(PORT, () => {
    console.log(`Server HTTP avviato sulla porta ${PORT}`);
});

async function launchChromeAndRunLighthouse(url, flags = {}, config = null) {
    const chrome = await chromeLauncher.launch({chromeFlags: ['--headless']});
    flags.port = chrome.port;

    const results = await lighthouse(url, flags, config);
    fs.writeFileSync('report.html', results.report);

    chrome.kill();
    return results.lhr;
}

const flags = {
    logLevel: 'info',
    output: 'html',
    formFactor: 'mobile',
    throttlingMethod: 'simulate',
    throttling: {
        rttMs: 150,
        throughputKbps: 1600,
        cpuSlowdownMultiplier: 3,
    },
    disableStorageReset: false,
};

launchChromeAndRunLighthouse('http://localhost:3000/', flags).then(results => {
    console.log(`Punteggio Performance: ${results.categories.performance.score * 100}`);
    console.log(`Punteggio Accessibilità: ${results.categories.accessibility.score * 100}`);
    console.log(`Punteggio Best Practices: ${results.categories['best-practices'].score * 100}`);
    console.log(`Punteggio SEO: ${results.categories.seo.score * 100}`);
}).catch(err => {
    console.error('Errore durante la scansione:', err);
}).then(() => {
    //close();
});
