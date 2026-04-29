import React, { useEffect, useState, useCallback } from 'react';
import Chat from './Chat';

const ChatUtente = (props) => {
  const [chats, setChats] = useState([]);
  const [destinatario, setDestinatario] = useState(null);

  const caricaChats = useCallback(async () => {
    try {
      const response = await fetch(`${props.HTTPServer}/chats`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username: props.username }),
      });

      const data = await response.json();

      if (response.ok) {
        setChats(data.chats);
      } else {
        console.error(data.message);
      }
    } catch (error) {
      console.error('Errore durante il caricamento delle chat:', error);
    }
  }, [props.HTTPServer, props.username]);

  useEffect(() => {
    caricaChats();
  }, [caricaChats]);

  const showChat = (e, index) => {
    e.preventDefault();
    setDestinatario(chats[index].username);
  };

  const elencoChats = () => {
    return chats.map((chat, i) => (
      <li
        key={i}
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '2vw',
          marginBottom: '2vh',
          alignItems: 'center',
        }}
      >
        <span>Username: {chat.username}</span>
        <button
          onClick={(e) => showChat(e, i)}
          className="buyButton"
          style={{ width: '40vw', height: '5vh' }}
        >
          Chat
        </button>
      </li>
    ));
  };

  return (
    <div>
      <ul>{elencoChats()}</ul>
      {destinatario && (
        <Chat key={destinatario} username={props.username} destinatario={destinatario} />
      )}
    </div>
  );
};

export default ChatUtente;
