import React, { useState, useEffect, useRef } from "react";
import io from "socket.io-client";
import "./ChatCotizacion.css";

const SOCKET_URL = "http://localhost:3000"; // Cambia si usas otro puerto

const preguntas = [
  {
    texto:
      "¡Hola! 🍽️ Bienvenido a Villa Murcia. ¿Qué tipo de celebración tienes en mente?",
    opciones: [
      "Cumpleaños",
      "Boda",
      "Aniversario",
      "Evento Corporativo",
      "Graduación",
      "Otro evento",
    ],
  },
  { texto: "¿Para cuántas personas será el evento?" },
  { texto: "¿En qué fecha tienes planeado el evento? 📅" },
  { texto: "¿A qué hora será el evento?" },
  {
    texto: "¿Tienes algún requerimiento especial? (menú, decoración, música...)",
  },
];

function ChatCotizacion({ remitente_id, destinatario_id, onMinimizar }) {
  const [fase, setFase] = useState("cotizacion"); // "cotizacion" o "chatAdmin"
  const [paso, setPaso] = useState(0);
  const [cotizacion, setCotizacion] = useState([]);
  const [input, setInput] = useState("");
  const [mensajes, setMensajes] = useState([]);
  const chatRef = useRef(null);
  const socketRef = useRef(null);

  const CHAT_STORAGE_KEY = "chatCotizacionState";

  // recupera el estado si existe
  useEffect(() => {
    const guardado = localStorage.getItem(CHAT_STORAGE_KEY);
    if (guardado) {
      const estado = JSON.parse(guardado);
      setFase(estado.fase ?? "cotizacion");
      setPaso(estado.paso ?? 0);
      setCotizacion(estado.cotizacion ?? []);
      setInput(estado.input ?? "");
      setMensajes(estado.mensajes ?? []);
    }
  }, []);

  // guarda el estado actual
  const handleMinimizar = () => {
    localStorage.setItem(
      CHAT_STORAGE_KEY,
      JSON.stringify({ fase, paso, cotizacion, input, mensajes })
    );
    if (onMinimizar) onMinimizar();
  };

  useEffect(() => {
    if (fase === "cotizacion" && paso === 0) {
      setCotizacion([
        { texto: preguntas[0].texto, bot: true, opciones: preguntas[0].opciones },
      ]);
    }
  }, [fase, paso]);

  useEffect(() => {
    socketRef.current = io(SOCKET_URL);
    socketRef.current.emit("joinChat", { remitente_id, destinatario_id });

    fetch(
      `/api/mensajes?remitente_id=${remitente_id}&destinatario_id=${destinatario_id}`
    )
      .then((res) => res.json())
      .then((data) => {
        setMensajes(data);
      });

    socketRef.current.on("newMessage", (msg) => {
      setMensajes((prev) => {
        // Evitar duplicados por id
        if (prev.some((m) => m.id === msg.id)) return prev;
        return [...prev, msg];
      });
    });

    return () => socketRef.current.disconnect();
  }, [remitente_id, destinatario_id]);

  useEffect(() => {
    chatRef.current?.scrollTo(0, chatRef.current.scrollHeight);
  }, [cotizacion, mensajes]);


  const handleOpcion = (opcion) => {
    setCotizacion((prev) => [...prev, { texto: opcion, bot: false }]);
    setTimeout(() => {
      setPaso(paso + 1);
      if (paso + 1 < preguntas.length) {
        setCotizacion((prev) => [
          ...prev,
          { texto: preguntas[paso + 1].texto, bot: true },
        ]);
      }
    }, 400);
  };

  const handleCotizacionSend = (e) => {
    e.preventDefault();
    if (!input.trim()) return;
    setCotizacion((prev) => [...prev, { texto: input, bot: false }]);
    setInput("");
    setTimeout(() => {
      setPaso((prevPaso) => {
        const nextPaso = prevPaso + 1;
        if (nextPaso < preguntas.length) {
          setCotizacion((prev) => [
            ...prev,
            { texto: preguntas[nextPaso].texto, bot: true },
          ]);
        }
        return nextPaso;
      });
    }, 400);
  };

  const cotizacionTerminada = paso >= preguntas.length;

  // Chat con administrador
  const handleChatSend = (e) => {
    e.preventDefault();
    if (!input.trim()) return;
    const tempId = `temp-${Date.now()}`;
    const msg = {
      remitente_id,
      destinatario_id,
      mensaje: input,
      fecha: new Date().toISOString(),
      id: tempId,
      cargando: true,
    };
    setMensajes((prev) => [...prev, msg]);
    socketRef.current.emit("sendMessage", msg);
    fetch("/api/mensajes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(msg),
    });
    setInput("");
  };

  return (
    <div
      className="chat-cotizacion-container"
      style={{
        position: "fixed",
        bottom: 32,
        right: 32,
        zIndex: 2200,
        width: 350,
        maxWidth: "90vw",
        background: "#fff",
        borderRadius: "20px 20px 0 20px",
        boxShadow: "0 4px 24px #0002",
        overflow: "hidden",
      }}
    >
      <div
        className="chat-cotizacion-header"
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          background: "#ff8000",
          color: "#fff",
          padding: "12px 18px",
          borderRadius: "20px 20px 0 0",
        }}
      >
        <span style={{ fontWeight: "bold", fontSize: 18 }}>Villa Murcia</span>
        <span
          className="chat-cotizacion-online"
          style={{
            marginLeft: 8,
            color: "#00c853",
            fontWeight: "bold",
          }}
        >
          ● En línea
        </span>
        {onMinimizar && (
          <button
            style={{
              background: "#fff",
              color: "#ff8000",
              border: "2px solid #ff8000",
              borderRadius: "50%",
              width: 32,
              height: 32,
              fontSize: 18,
              cursor: "pointer",
              marginLeft: 8,
            }}
            onClick={handleMinimizar}
            title="Minimizar chat"
          >
            ─
          </button>
        )}
        <div
          className="chat-cotizacion-sub"
          style={{
            marginLeft: 12,
            color: "#fff",
            fontWeight: "normal",
          }}
        >
          {fase === "cotizacion"
            ? "Cotiza tu evento especial"
            : "Chat con el administrador"}
        </div>
      </div>
      <div
        className="chat-cotizacion-body"
        ref={chatRef}
        style={{
          maxHeight: 260,
          minHeight: 120,
          overflowY: "auto",
          padding: "12px 16px",
          background: "#f7f7f7",
        }}
      >
        {fase === "cotizacion" && (
          <>
            {cotizacion.map((msg, i) => (
              <div
                key={i}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: msg.bot ? "flex-start" : "flex-end",
                  marginBottom: 8,
                }}
              >
                <div
                  style={{
                    background: msg.bot ? "#fff" : "#ff8000",
                    color: msg.bot ? "#333" : "#fff",
                    border: msg.bot ? "1px solid #ddd" : "none",
                    borderRadius: msg.bot
                      ? "16px 16px 16px 0"
                      : "16px 16px 0 16px",
                    padding: "8px 14px",
                    maxWidth: "80%",
                    fontSize: 15,
                    boxShadow: msg.bot
                      ? "0 2px 8px #0001"
                      : "0 2px 8px #ff800033",
                  }}
                >
                  {msg.texto}
                </div>
                {msg.opciones && (
                  <div
                    className="chat-cotizacion-opciones"
                    style={{ marginTop: 6 }}
                  >
                    {msg.opciones.map((op, idx) => (
                      <button
                        key={idx}
                        onClick={() => handleOpcion(op)}
                        style={{
                          marginRight: 8,
                          padding: "6px 14px",
                          borderRadius: 8,
                          border: "1px solid #ff8000",
                          background: "#fff",
                          color: "#ff8000",
                          fontWeight: "bold",
                          cursor: "pointer",
                        }}
                      >
                        {op}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </>
        )}
        {fase === "chatAdmin" && (
          <>
            {mensajes.map((msg, i) => (
              <div
                key={i}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems:
                    msg.remitente_id === remitente_id
                      ? "flex-end"
                      : "flex-start",
                  marginBottom: 8,
                }}
              >
                <div
                  style={{
                    background:
                      msg.remitente_id === remitente_id ? "#ff8000" : "#fff",
                    color:
                      msg.remitente_id === remitente_id ? "#fff" : "#333",
                    border:
                      msg.remitente_id === remitente_id ? "none" : "1px solid #ddd",
                    borderRadius:
                      msg.remitente_id === remitente_id
                        ? "16px 16px 0 16px"
                        : "16px 16px 16px 0",
                    padding: "8px 14px",
                    maxWidth: "80%",
                    fontSize: 15,
                    boxShadow:
                      msg.remitente_id === remitente_id
                        ? "0 2px 8px #ff800033"
                        : "0 2px 8px #0001",
                  }}
                >
                  {msg.mensaje}
                  {msg.cargando && (
                    <span
                      style={{
                        marginLeft: 8,
                        color: "#888",
                        fontSize: 13,
                      }}
                    >
                      (Cargando...)
                    </span>
                  )}
                </div>
                <div
                  style={{
                    fontSize: 11,
                    color: "#888",
                    marginTop: 2,
                  }}
                >
                  {new Date(msg.fecha).toLocaleString()}
                </div>
              </div>
            ))}
            <form
              className="chat-cotizacion-input"
              onSubmit={handleChatSend}
              style={{
                display: "flex",
                padding: "10px 16px",
                background: "#fff",
                borderTop: "1px solid #eee",
              }}
            >
              <input
                type="text"
                placeholder="Escribe tu mensaje..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                style={{
                  flex: 1,
                  padding: "8px 12px",
                  borderRadius: 8,
                  border: "1px solid #ddd",
                  fontSize: 15,
                  marginRight: 8,
                }}
              />
              <button
                type="submit"
                style={{
                  background: "#222",
                  color: "#fff",
                  border: "none",
                  borderRadius: 8,
                  padding: "0 18px",
                  fontSize: 15,
                  fontWeight: "bold",
                }}
              >
                ➤
              </button>
            </form>
          </>
        )}
      </div>
      {fase === "cotizacion" && !cotizacionTerminada && (
        <form
          className="chat-cotizacion-input"
          onSubmit={handleCotizacionSend}
          style={{
            display: "flex",
            padding: "10px 16px",
            background: "#fff",
            borderTop: "1px solid #eee",
          }}
        >
          <input
            type="text"
            placeholder="Escribe tu respuesta..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={cotizacion[cotizacion.length - 1]?.opciones}
            style={{
              flex: 1,
              padding: "8px 12px",
              borderRadius: 8,
              border: "1px solid #ddd",
              fontSize: 15,
              marginRight: 8,
            }}
          />
          <button
            type="submit"
            disabled={cotizacion[cotizacion.length - 1]?.opciones}
            style={{
              background: "#222",
              color: "#fff",
              border: "none",
              borderRadius: 8,
              padding: "0 18px",
              fontSize: 15,
              fontWeight: "bold",
            }}
          >
            ➤
          </button>
        </form>
      )}
      {fase === "cotizacion" && cotizacionTerminada && (
        <div style={{ padding: 12, textAlign: "center" }}>
          <b>¡Cotización registrada!</b>
          <br />
          <button
            style={{
              marginTop: 10,
              background: "#ff8000",
              color: "#fff",
              border: "none",
              borderRadius: 18,
              padding: "8px 18px",
              cursor: "pointer",
            }}
            onClick={() => setFase("chatAdmin")}
          >
            Hablar con un asesor
          </button>
        </div>
      )}
    </div>
  );
}

export default ChatCotizacion;
