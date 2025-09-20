/* "use client";
import { useEffect, useState, useRef } from "react";
import { io } from "socket.io-client";

let socket;

export default function Chat() {
  const [messages, setMessages] = useState([]);
  const [message, setMessage] = useState("");
  const [typing, setTyping] = useState("");
  const [username, setUsername] = useState("");
  const [joined, setJoined] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    socket = io("http://10.10.14.128:5000");

    socket.on("connect", () => console.log("Connected:", socket.id));

    socket.on("chat-message", (data) => {
      setMessages(prev => [...prev, data]);
      scrollToBottom();
    });

    socket.on("typing", (data) => {
      setTyping(`${data.username} is typing...`);
      setTimeout(() => setTyping(""), 2000);
    });

    return () => socket.disconnect();
  }, []);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const joinChat = () => {
    if (username.trim() === "") return;
    setJoined(true);
    socket.emit("join", username);
  };

  const sendMessage = () => {
    if (!message.trim()) return;
    const msgData = { text: message };
    socket.emit("chat-message", msgData); // send only to server
    setMessage("");
  };

  const handleTyping = (e) => {
    setMessage(e.target.value);
    socket.emit("typing", {});
  };

  if (!joined) {
    return (
      <div style={{
        display:"flex", flexDirection:"column", alignItems:"center",
        justifyContent:"center", height:"100vh", background:"#ECE5DD"
      }}>
        <h2 style={{ color:"#075E54" }}>Enter your name to join chat</h2>
        <input value={username} onChange={e=>setUsername(e.target.value)} placeholder="Your Name"
          style={{ padding:"10px", margin:"10px", borderRadius:"5px", border:"1px solid #ccc", color:"#000" }}
        />
        <button onClick={joinChat} style={{
          padding:"10px 20px", background:"#25D366", color:"#fff", border:"none", borderRadius:"5px"
        }}>Join</button>
      </div>
    );
  }

  return (
    <div style={{
      maxWidth:"100vw", display:"flex", flexDirection:"column", height:"100vh", background:"#ECE5DD"
    }}>
      <div style={{ flex:"1", padding:"10px", overflowY:"auto" }}>
        {messages.map((m, i) => (
          <div key={i} style={{
            display:"flex",
            justifyContent: m.username === username ? "flex-end" : "flex-start",
            margin: "5px 0"
          }}>
            <div style={{
              background: m.system ? "#EDEDED" : (m.username === username ? "#DCF8C6" : "#fff"),
              color: "#000",
              padding:"10px",
              borderRadius:"10px",
              maxWidth:"70%",
              wordBreak:"break-word",
              boxShadow:"0 1px 1px rgba(0,0,0,0.1)"
            }}>
              {!m.system && <div style={{ fontSize:"12px", marginBottom:"4px", fontWeight:"bold" }}>{m.username}</div>}
              {m.text}
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>
      {typing && <div style={{ padding:"5px 10px", fontStyle:"italic", color:"#555" }}>{typing}</div>}
      <div style={{ display:"flex", padding:"10px", borderTop:"1px solid #ccc", background:"#f0f0f0" }}>
        <input
          type="text"
          value={message}
          onChange={handleTyping}
          placeholder="Type a message..."
          style={{
            flex:"1", padding:"10px", borderRadius:"10px",
            border:"1px solid #ccc", outline:"none", color:"#000"
          }}
          onKeyDown={e => e.key === "Enter" && sendMessage()}
        />
        <button onClick={sendMessage} style={{
          marginLeft:"5px", padding:"10px 16px", borderRadius:"10px",
          background:"#25D366", color:"#fff", border:"none"
        }}>Send</button>
      </div>
    </div>
  );
}
 */


"use client";
import { useEffect, useState, useRef } from "react";
import { io } from "socket.io-client";

let socket;

export default function Chat() {
  const [messages, setMessages] = useState([]);
  const [message, setMessage] = useState("");
  const [typing, setTyping] = useState("");
  const [username, setUsername] = useState("");
  const [joined, setJoined] = useState(false);
  const [users, setUsers] = useState([]);
  const [showUsers, setShowUsers] = useState(false);

  const messagesEndRef = useRef(null);
  const messagesContainerRef = useRef(null);

  useEffect(() => {
    socket = io("http://10.10.14.128:5000");

    socket.on("connect", () => console.log("Connected:", socket.id));

    // Receive messages from server
    socket.on("chat-message", (data) => {
      setMessages(prev => [...prev, data]);
      scrollToBottomIfAtBottom();
    });

    // Typing indicator
    socket.on("typing", (data) => {
      setTyping(`${data.username} is typing...`);
      setTimeout(() => setTyping(""), 2000);
    });

    // Active users
    socket.on("active-users", (data) => {
      setUsers(data);
    });

    return () => socket.disconnect();
  }, []);

  const scrollToBottomIfAtBottom = () => {
    const container = messagesContainerRef.current;
    if (!container) return;
    const atBottom = container.scrollHeight - container.scrollTop - container.clientHeight < 50;
    if (atBottom) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  };

  const joinChat = () => {
    if (!username.trim()) return;
    setJoined(true);
    socket.emit("join", username);
  };

  const sendMessage = () => {
    if (!message.trim()) return;
    socket.emit("chat-message", { text: message }); // server broadcasts
    setMessage(""); // clear input
  };

  const handleTyping = (e) => {
    setMessage(e.target.value);
    socket.emit("typing", {});
  };

  // Join screen
  if (!joined) {
    return (
      <div style={{
        display:"flex", flexDirection:"column", alignItems:"center",
        justifyContent:"center", height:"100vh", background:"#ECE5DD"
      }}>
        <h2 style={{ color:"#075E54" }}>Enter your name to join chat</h2>
        <input value={username} onChange={e=>setUsername(e.target.value)} placeholder="Your Name"
          style={{ padding:"10px", margin:"10px", borderRadius:"5px", border:"1px solid #ccc", color:"#000" }}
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
      {/* Sidebar for active users */}
      {showUsers && (
        <div style={{ width:"200px", borderRight:"1px solid #ccc", padding:"10px", background:"#f9f9f9" }}>
          <h3>Active Users</h3>
          <ul>
            {users.map(u => <li key={u}>{u}</li>)}
          </ul>
        </div>
      )}

      <div style={{ flex:1, display:"flex", flexDirection:"column" }}>
        {/* Header */}
        <div style={{ padding:"10px", borderBottom:"1px solid #ccc", background:"#075E54", color:"#fff", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
          <span>{username}</span>
          <button onClick={() => setShowUsers(!showUsers)} style={{ padding:"5px 10px", borderRadius:"5px", border:"none", cursor:"pointer" }}>Users</button>
        </div>

        {/* Messages */}
        <div ref={messagesContainerRef} style={{ flex:1, padding:"10px", overflowY:"auto" }}>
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
        {typing && <div style={{ padding:"5px 10px", fontStyle:"italic", color:"#555" }}>{typing}</div>}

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
