import React from 'react';

export default function SeguimientoReservaDesplegable({ reserva, visible, onClose }) {
  if (!visible || !reserva) return null;

  const estados = [
    { estado: 'pendiente', label: 'Pendiente', color: '#ff9800', icon: '⏳' },
    { estado: 'confirmada', label: 'Confirmada', color: '#43a047', icon: '✅' }
    // Agrega más estados si los tienes
  ];
  const estadoActual = estados.find(e => e.estado === reserva.estado);

  return (
    <div style={{
      position: 'fixed',
      top: 0, right: 0, bottom: 0, left: 0,
      background: 'rgba(0,0,0,0.25)',
      zIndex: 1000,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center'
    }}>
      <div style={{
        background: '#2b0404ff',
        borderRadius: 16,
        maxWidth: 420,
        width: '90%',
        padding: 32,
        boxShadow: '0 4px 24px #0002',
        position: 'relative'
      }}>
        <button onClick={onClose} style={{
          position: 'absolute', top: 16, right: 16, background: 'none', border: 'none', fontSize: 22, cursor: 'pointer'
        }}>✖</button>
        <h2 style={{ textAlign: 'center', marginBottom: 18, color: '#e65100' }}>Seguimiento de Reserva</h2>
        <div style={{ textAlign: 'center', marginBottom: 18 }}>
          <span style={{
            fontSize: 38,
            background: estadoActual?.color || '#ccc',
            borderRadius: '50%',
            padding: 12,
            color: '#fff'
          }}>{estadoActual?.icon}</span>
          <div style={{
            marginTop: 8,
            fontWeight: 'bold',
            color: estadoActual?.color || '#333',
            fontSize: 18
          }}>{estadoActual?.label}</div>
        </div>
        <div style={{ marginBottom: 18, textAlign: 'center', color: '#555' }}>
          {reserva.estado === 'confirmada'
            ? '¡Tu reserva ha sido confirmada! Te esperamos en la fecha y hora indicada.'
            : 'Tu reserva está pendiente de confirmación.'}
        </div>
        <div style={{
          background: '#944747ff',
          borderRadius: 8,
          padding: 16,
          marginBottom: 18,
          fontSize: 15
        }}>
          <b>Cliente:</b> {reserva.nombre}<br />
          <b>Teléfono:</b> {reserva.telefono}<br />
          <b>Email:</b> {reserva.email}<br />
          <b>Fecha:</b> {new Date(reserva.fecha).toLocaleDateString()}<br />
          <b>Hora:</b> {reserva.hora}<br />
          <b>Personas:</b> {reserva.personas}<br />
          <b>Mesa:</b> {reserva.mesa || reserva.mesa_id || '-'}
        </div>
        {reserva.mensaje && (
          <div style={{
            background: '#fff3cd',
            color: '#856404',
            borderRadius: 8,
            padding: 12,
            marginBottom: 8,
            fontWeight: 'bold'
          }}>
            <span role="img" aria-label="notificación">🔔</span> {reserva.mensaje}
          </div>
        )}
      </div>
    </div>
  );
}