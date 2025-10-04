import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import MenuCliente from './pages/MenuCliente';
import VistaEmpleado from './pages/VistaEmpleado';
import DetallePedido from './pages/PedidoSeguimiento';
import React, { useState, useEffect } from 'react';
import API from './api/axios';
import SeguimientoReservaDesplegable from "./componets/SeguimientoReservaDesplegable";
import ChatCotizacion from "./componets/ChatCotizacion";
import RegisterEmployee from './pages/RegisterEmployee';

function AppContent() {
  const location = useLocation();
  const [mostrarSeguimiento, setMostrarSeguimiento] = useState(false);
  const [reservas, setReservas] = useState([]);
  const [reservaSeleccionada, setReservaSeleccionada] = useState(null);
  const [mostrarChat, setMostrarChat] = useState(false);
  const [adminId, setAdminId] = useState(null);
  const usuario = JSON.parse(localStorage.getItem("usuario"));
  const remitente_id = usuario?.id;

  useEffect(() => {
    fetch('/api/usuarios/admin-id')
      .then(res => res.json())
      .then(data => setAdminId(data.adminId));
  }, []);
  useEffect(() => {
    API.get('/reservas')
      .then(res => {
        setReservas(res.data);
        if (res.data.length > 0) {
          setReservaSeleccionada(res.data[res.data.length - 1]);
        }
      })
      .catch(() => setReservas([]));
  }, [mostrarSeguimiento]);

 
  const mostrarBotones = location.pathname === "/" || location.pathname === "/menu";
  const mostrarChatEnVista = location.pathname === "/" || location.pathname === "/menu";

  return (
    <>
      <Routes>
        <Route path="/" element={<MenuCliente />} />
        <Route path="/menu" element={<MenuCliente />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/admin" element={<VistaEmpleado />} />
        <Route path="/seguimiento/:id" element={<DetallePedido />} />
        <Route path="/register-employee" element={<RegisterEmployee />} />
      </Routes>
      {mostrarBotones && (
        <div>
          {/* Botón de notificación */}
          <button
            style={{
              position: 'fixed',
              top: 180,
              right: 32,
              background: '#4e9dc7ff',
              color: '#9e5151ff',
              border: 'none',
              borderRadius: '50%',
              width: 48,
              height: 48,
              fontSize: 24,
              cursor: 'pointer',
              zIndex: 1001
            }}
            onClick={() => setMostrarSeguimiento(true)}
            disabled={reservas.length === 0}
            title={reservas.length > 0 ? "Ver seguimiento de reserva" : "No tienes reservas"}
          >
            🔔
          </button>

          {/* Desplegable de seguimiento */}
          <SeguimientoReservaDesplegable
            reserva={reservaSeleccionada}
            visible={mostrarSeguimiento}
            onClose={() => setMostrarSeguimiento(false)}
          />

          {/* Botón flotante para abrir el chat */}
          {mostrarChatEnVista && !mostrarChat && (
            <button
              style={{
                position: 'fixed',
                bottom: 32,
                right: 32,
                background: '#5098c8ff',
                color: '#fff',
                border: 'none',
                borderRadius: '50%',
                width: 56,
                height: 56,
                fontSize: 28,
                boxShadow: '0 4px 24px #0002',
                cursor: 'pointer',
                zIndex: 2100
              }}
              onClick={() => setMostrarChat(true)}
              title="Cotiza tu evento"
            >
              💬
            </button>
          )}

          {/* Chat desplegable */}
          {mostrarChatEnVista && mostrarChat && remitente_id && adminId && (
            <ChatCotizacion remitente_id={remitente_id} destinatario_id={adminId} onMinimizar={() => setMostrarChat(false)} />
          )}
        </div>
      )}
    </>
  );
}

function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}

export default App;
