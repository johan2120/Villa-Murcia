import React, { useState, useEffect, useRef } from "react";
import io from "socket.io-client";
import "./ChatCotizacion.css";


function ChatAdmin({ adminId, clienteId, titulo }) {
  const [mensajes, setMensajes] = useState([]);
  const [input, setInput] = useState("");
  const [minimizado, setMinimizado] = useState(false);
  const chatRef = useRef(null);
  const socketRef = useRef(null);

  useEffect(() => {
    socketRef.current = io(); 
    socketRef.current.emit("joinChat", { remitente_id: adminId, destinatario_id: clienteId });

      // Cargar mensajes previos
    fetch(`/api/mensajes?remitente_id=${adminId}&destinatario_id=${clienteId}`)
      .then(res => res.json())
      .then(data => setMensajes(data || []));

    // Escuchar 
    socketRef.current.on("newMessage", (msg) => {
      setMensajes((prev) => {
        if (prev.some(m => m.id === msg.id)) return prev;
        const tempIndex = prev.findIndex(
          m => m.__temp && m.mensaje === msg.mensaje && m.remitente_id === msg.remitente_id
        );
        if (tempIndex !== -1) {
          const cp = [...prev];
          cp[tempIndex] = msg;
          return cp;
        }
        return [...prev, msg];
      });
    });

    return () => {
      socketRef.current?.off("newMessage");
      socketRef.current?.disconnect();
    };
  }, [adminId, clienteId]);

  useEffect(() => {
    chatRef.current?.scrollTo(0, chatRef.current.scrollHeight);
  }, [mensajes]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const optimistic = {
      remitente_id: adminId,
      destinatario_id: clienteId,
      mensaje: input,
      fecha: new Date().toISOString(),
      __temp: true,
    };

    setMensajes((prev) => [...prev, optimistic]);
    setInput("");

    try {
      await fetch("/api/mensajes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          remitente_id: optimistic.remitente_id,
          destinatario_id: optimistic.destinatario_id,
          mensaje: optimistic.mensaje,
          fecha: optimistic.fecha,
        }),
      });
      
    } catch (err) {
      console.error(err);
    }
  };

  const formatFecha = (fecha) => {
    const d = new Date(fecha);
    const pad = (n) => String(n).padStart(2, "0");
    return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  };

  if (minimizado) {
    return (
      <div className="chat-cotizacion-minimizado" style={{ position: "fixed", bottom: 32, right: 32, zIndex: 9999 }}>
        <button onClick={() => setMinimizado(false)} style={{ background: "#e65100", color: "#fff", borderRadius: "50%", width: 56, height: 56, fontSize: 28, border: "none", boxShadow: "0 4px 24px #0002" }}>
          💬
        </button>
      </div>
    );
  }

  return (
    <div className="chat-cotizacion-container" style={{ position: "fixed", bottom: 32, right: 32, zIndex: 2200, width: 350, maxWidth: "90vw", background: "#fff", borderRadius: "20px 20px 0 20px", boxShadow: "0 4px 24px #0002", overflow: "hidden" }}>
      <div className="chat-cotizacion-header" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", background: "#ff8000", color: "#fff", padding: "12px 18px", borderRadius: "20px 20px 0 0" }}>
        <span style={{ fontWeight: "bold", fontSize: 18 }}>{titulo}</span>
        <span className="chat-cotizacion-online" style={{ marginLeft: 8, color: "#00c853", fontWeight: "bold" }}>● En línea</span>
        <button onClick={() => setMinimizado(true)} style={{ background: "none", border: "none", fontSize: 22, color: "#fff", cursor: "pointer", marginLeft: "auto" }}>─</button>
      </div>

      <div className="chat-cotizacion-body" ref={chatRef} style={{ maxHeight: 260, minHeight: 120, overflowY: "auto", padding: "12px 16px", background: "#f7f7f7" }}>
        {mensajes.length === 0 && (
          <div style={{ textAlign: "center", color: "#888", marginTop: 24 }}>No hay mensajes aún.</div>
        )}
        {mensajes
          .filter(msg =>
            (String(msg.remitente_id) === String(adminId) && String(msg.destinatario_id) === String(clienteId)) ||
            (String(msg.remitente_id) === String(clienteId) && String(msg.destinatario_id) === String(adminId))
          )
          .map((msg, i) => (
            <div key={msg.id ?? `tmp-${i}`} style={{ display: "flex", flexDirection: "column", alignItems: String(msg.remitente_id) === String(adminId) ? "flex-end" : "flex-start", marginBottom: 8 }}>
              <div style={{
                background: String(msg.remitente_id) === String(adminId) ? "#ff8000" : "#fff",
                color: String(msg.remitente_id) === String(adminId) ? "#fff" : "#333",
                border: String(msg.remitente_id) === String(adminId) ? "none" : "1px solid #ddd",
                borderRadius: String(msg.remitente_id) === String(adminId) ? "16px 16px 0 16px" : "16px 16px 16px 0",
                padding: "8px 14px",
                maxWidth: "80%",
                fontSize: 15,
                boxShadow: String(msg.remitente_id) === String(adminId) ? "0 2px 8px #ff800033" : "0 2px 8px #0001"
              }}>
                {msg.mensaje || msg.contenido}
                {msg.__temp && <span style={{ marginLeft: 8, color: "#888", fontSize: 13 }}>(Enviando...)</span>}
              </div>
              <span className="chat-cotizacion-fecha" style={{ fontSize: 11, color: "#888", marginTop: 2 }}>
                {formatFecha(msg.fecha)}
              </span>
            </div>
          ))}
      </div>

      <form className="chat-cotizacion-form" onSubmit={handleSend} style={{ display: "flex", padding: "10px 16px", background: "#fff", borderTop: "1px solid #eee" }}>
        <input
          type="text"
          className="chat-cotizacion-input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Escribe tu mensaje..."
          style={{ flex: 1, padding: "8px 12px", borderRadius: 8, border: "1px solid #ddd", fontSize: 15, background: "#db3d3dff", marginRight: 8 }}
        />
        <button type="submit" className="chat-cotizacion-boton" style={{ background: "#222", color: "#fff", border: "none", borderRadius: 8, padding: "0 18px", fontSize: 15, fontWeight: "bold" }}>Enviar</button>
      </form>
    </div>
  );
}

export default ChatAdmin;
