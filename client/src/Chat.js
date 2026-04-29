import React from 'react';

class Chat extends React.Component {
  constructor() {
    super();
    this.handleSubmit = this.handleSubmit.bind(this);

    this.state = {
      socket: null,
    }
    
    this.getTextWidth = this.getTextWidth.bind(this);
  }

  componentDidMount() {
    const socket = new WebSocket('ws://localhost:3002');

    socket.onopen = (event) => {
      const json = JSON.stringify({
        sender: this.props.username,
        receiver: this.props.destinatario,
      });

      if (socket.readyState === WebSocket.OPEN) {
        socket.send(json);
      }
    }

    socket.onmessage = (event) => {
      const chat = document.getElementById('chat');
      const data = JSON.parse(event.data);
      const sender = data.sender;
      const message = data.message;
      const totalMessage = sender + ': ' + message;

      const messageItem = document.createElement('div');
      messageItem.classList.add('message');

      messageItem.textContent = totalMessage;
      const textWidth = this.getTextWidth(totalMessage, '16px Arial'); 
      messageItem.style.width = `${textWidth + 20}px`;

      if(sender === this.props.username) {
        messageItem.classList.add('message-right');
      }

      chat.appendChild(messageItem);

      chat.scrollTop = chat.scrollHeight;
    };

    socket.onerror = (error) => {
      console.error('Errore durante la connessione WebSocket:', error);
    };

    socket.onclose = (error) => {
      console.log('Socket: chiudo');
    };
    this.setState(
    {
      socket: socket
    });
  }

  componentWillUnmount() {
    if (this.state.socket) {
      this.state.socket.close(); // Chiude la connessione WebSocket quando il componente è smontato
    }
  }

  getTextWidth(text, font) {
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    context.font = font; // Imposta il font per il calcolo
    return context.measureText(text).width; // Restituisce la larghezza del testo
  }

  handleSubmit(event) {
    event.preventDefault();
    const messageInput = document.getElementById('message-input');
    const message = messageInput.value;
    const json = JSON.stringify({
      sender: this.props.username,
      receiver: this.props.destinatario,
      message: message,
    });
    this.state.socket.send(json);
    messageInput.value = '';
  }

  render() {
    return (
      <fieldset id="chat-field">
        <label htmlFor="chat">Parla con il venditore:</label>
        <div id="chat" className="chat"></div>
        <form id="message-form" onSubmit={this.handleSubmit}>
          <input type="text" id="message-input" required placeholder="Scrivi un messaggio..." />
          <button id="send-message" type="submit">
            Invia
          </button>
        </form>
      </fieldset>
    );
  }
}

export default Chat;