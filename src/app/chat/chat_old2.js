"use client";
import { useEffect, useState, useRef } from "react";
import { io } from "socket.io-client";

let socket;
let typingTimeout;

export default function Chat() {
  const [messages, setMessages] = useState([]);
  const [message, setMessage] = useState("");
  const [typingUsers, setTypingUsers] = useState([]);
  const [username, setUsername] = useState("");
  const [joined, setJoined] = useState(false);
  const [users, setUsers] = useState([]);
  const [showUsers, setShowUsers] = useState(false);

  const messagesEndRef = useRef(null);

  // Initialize socket
  useEffect(() => {
    socket = io("http://10.10.14.128:5000");

    socket.on("connect", () => console.log("Connected:", socket.id));

    socket.on("chat-message", (data) => {
      setMessages(prev => [...prev, data]);
    });

    socket.on("typing", ({ username: typingUser, typing }) => {
      setTypingUsers(prev => {
        if (typing && typingUser !== username) {
          if (!prev.includes(typingUser)) return [...prev, typingUser];
        } else {
          return prev.filter(u => u !== typingUser);
        }
        return prev;
      });
    });

    socket.on("active-users", (data) => setUsers(data));

    return () => socket.disconnect();
  }, []); // Removed username dependency

  // Scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const joinChat = () => {
    if (!username.trim()) return;
    setJoined(true);
    socket.emit("join", username);
  };

  const sendMessage = () => {
    if (!message.trim()) return;
    socket.emit("chat-message", { text: message });
    setMessage("");
    socket.emit("typing", { typing: false });
  };

  const handleTyping = (e) => {
    setMessage(e.target.value);

    socket.emit("typing", { typing: true });

    clearTimeout(typingTimeout);
    typingTimeout = setTimeout(() => {
      socket.emit("typing", { typing: false });
    }, 1000); // stops typing after 1 second of inactivity
  };

  // Join screen
  if (!joined) {
    return (
      <div style={{
        display:"flex", flexDirection:"column", alignItems:"center",
        justifyContent:"center", height:"100vh", background:"#ECE5DD"
      }}>
        <h2 style={{ color:"#075E54" }}>Enter your name to join chat</h2>
        <input
          value={username}
          onChange={e => setUsername(e.target.value)}
          placeholder="Your Name"
          style={{ padding:"10px", margin:"10px", borderRadius:"5px", border:"1px solid #ccc", color:"#000" }}
          onKeyDown={e => e.key === "Enter" && joinChat()}
        />
        <button onClick={joinChat} style={{
          padding:"10px 20px", background:"#25D366", color:"#fff", border:"none", borderRadius:"5px"
        }}>Join</button>
      </div>
    );
  }

  // Chat screen
  return (
    <div style={{ display:"flex", height:"100vh", background:"#ECE5DD" }}>
      {showUsers && (
        <div style={{ width:"200px", borderRight:"1px solid #ccc", padding:"10px", background:"#f9f9f9" }}>
          <h3 style={{ color:"#000" }}>Active Users</h3>
          <ul>
            <li style={{ color:"#000", fontWeight:"bold" }}>{username} (You)</li>
            {users.filter(u => u !== username).map(u => (
              <li key={u} style={{ color:"#000" }}>{u}</li>
            ))}
          </ul>
        </div>
      )}

      <div style={{ flex:1, display:"flex", flexDirection:"column" }}>
        {/* Header */}
        <div style={{
          padding:"10px", borderBottom:"1px solid #ccc",
          background:"#075E54", color:"#fff",
          display:"flex", justifyContent:"space-between", alignItems:"center"
        }}>
          <span>{username}</span>
          <button onClick={() => setShowUsers(!showUsers)} style={{ padding:"5px 10px", borderRadius:"5px", border:"none", cursor:"pointer" }}>Users</button>
        </div>

        {/* Messages */}
        <div style={{ flex:1, padding:"10px", overflowY:"auto" }}>
          {messages.map((m,i) => (
            <div key={i} style={{
              display:"flex",
              justifyContent: m.username === username ? "flex-end" : "flex-start",
              margin:"5px 0"
            }}>
              <div style={{
                background: m.system ? "#EDEDED" : (m.username === username ? "#DCF8C6" : "#fff"),
                color:"#000", padding:"10px", borderRadius:"10px",
                maxWidth:"70%", wordBreak:"break-word",
                boxShadow:"0 1px 1px rgba(0,0,0,0.1)"
              }}>
                {!m.system && <div style={{ fontSize:"12px", marginBottom:"4px", fontWeight:"bold" }}>{m.username}</div>}
                {m.text}
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>

        {/* Typing indicator */}
        {typingUsers.length > 0 && (
          <div style={{ padding:"5px 10px", fontStyle:"italic", color:"#555" }}>
            {typingUsers.join(", ")} {typingUsers.length === 1 ? "is" : "are"} typing...
          </div>
        )}

        {/* Input */}
        <div style={{ display:"flex", padding:"10px", borderTop:"1px solid #ccc", background:"#f0f0f0" }}>
          <input
            type="text"
            value={message}
            onChange={handleTyping}
            placeholder="Type a message..."
            style={{ flex:1, padding:"10px", borderRadius:"10px", border:"1px solid #ccc", outline:"none", color:"#000" }}
            onKeyDown={e => e.key === "Enter" && sendMessage()}
          />
          <button onClick={sendMessage} style={{ marginLeft:"5px", padding:"10px 16px", borderRadius:"10px", background:"#25D366", color:"#fff", border:"none" }}>Send</button>
        </div>
      </div>
    </div>
  );
}
