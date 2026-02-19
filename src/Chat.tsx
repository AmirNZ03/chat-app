import { useState, useEffect } from "react";
import { IoMdSend } from "react-icons/io";
import { io } from "socket.io-client";
import './chat.css'

function Chat() {
  const [text, setText] = useState("");
  const [messages, setMessages] = useState([]);
  const [answers, setAnswers] = useState([]);

  const [socket, setSocket] = useState(null);

  useEffect(() => {
    const s = io("http://localhost:3000");
    setSocket(s);

    // دریافت پیام از سرور
    s.on("message", (msg) => {
      const newMsg = {
        answer: msg,
        time: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit"
        })
      };
      setAnswers(prev => [...prev, newMsg]);
    });

    s.on("welcome", (msg) => {
      console.log("Server says:", msg);
    });

    return () => {
      s.disconnect();
    }
  }, []);

  const sendMessage = () => {
    if (!text.trim() || !socket) return;

    const message = {
      text,
      time: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit"
      })
    };
    setMessages(prev => [...prev, message]);

    socket.emit("message", text);
    setText("");
  };

  return (
    <div>
      <div>
        {answers.map((msg, index) => (
          <div className="box2" key={index}>
            <p>{msg.answer}</p>
            <small>{msg.time}</small>
          </div>
        ))}
      </div>

      <div>
        {messages.map((msg, index) => (
          <div className="box" key={index}>
            <p>{msg.text}</p>
            <small>{msg.time}</small>
          </div>
        ))}
      </div>

      <input
        type="text"
        className="input"
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => { if (e.key === "Enter") sendMessage(); }}
      />

      <button onClick={sendMessage}>
        <IoMdSend />
      </button>
    </div>
  );
 
}

export default Chat;
