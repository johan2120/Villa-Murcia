import React, { useEffect, useState } from 'react';
import API from '../api/axios';
import { useParams, useNavigate } from 'react-router-dom';

const pasos = [
  { estado: 'pendiente', label: 'Pedido Realizado', descripcion: 'Tu pedido ha sido recibido correctamente.', icon: '📝' },
  { estado: 'confirmado', label: 'Esperando Confirmación', descripcion: 'El restaurante está revisando tu pedido.', icon: '⏳' },
  { estado: 'preparando', label: 'Preparando Pedido', descripcion: 'El chef está preparando tu comida.', icon: '👨‍🍳' },
  { estado: 'listo', label: 'Listo para Entrega', descripcion: 'Tu pedido está listo y empacado.', icon: '📦' },
  { estado: 'en_camino', label: 'En Camino', descripcion: 'El repartidor está en camino a tu ubicación.', icon: '🛵' },
  { estado: 'entregado', label: 'Entregado', descripcion: '¡Disfruta tu comida!', icon: '🎉' }
];

export default function DetallePedido() {
  const { id } = useParams();
  const [pedido, setPedido] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!id) return;
    const fetchPedido = () => {
      API.get(`/pedidos/${id}`).then(res => setPedido(res.data));
    };
    fetchPedido();
    const interval = setInterval(fetchPedido, 5000);
    return () => clearInterval(interval);
  }, [id]);

  if (!pedido) return <div style={{padding: 32}}>Cargando...</div>;

  const pasoActual = pasos.findIndex(p => p.estado === pedido.estado);

  return (
    <div style={{
      maxWidth: 500,
      margin: '40px auto',
      background: '#fff',
      borderRadius: 16,
      boxShadow: '0 4px 24px #0002',
      padding: 32,
      position: 'relative'
    }}>
      <h2 style={{textAlign: 'center', marginBottom: 32, color: '#4caf50', letterSpacing: 1}}>Seguimiento de tu Pedido</h2>
      <div style={{position: 'relative', paddingLeft: 36}}>
        {/* Línea vertical de progreso */}
        <div style={{
          position: 'absolute',
          left: 22,
          top: 24,
          bottom: 24,
          width: 4,
          background: 'linear-gradient(to bottom, #4caf50 0%, #ccc 100%)',
          borderRadius: 2,
          zIndex: 0
        }} />
        {pasos.map((paso, idx) => {
          const completado = idx < pasoActual;
          const actual = idx === pasoActual;
          return (
            <div key={paso.estado} style={{ display: 'flex', alignItems: 'center', marginBottom: idx === pasos.length - 1 ? 0 : 36, position: 'relative', zIndex: 1 }}>
              <div style={{
                width: 44,
                height: 44,
                borderRadius: '50%',
                background: actual ? '#4caf50' : completado ? '#a5d6a7' : '#e0e0e0',
                color: actual ? '#fff' : '#555',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 24,
                fontWeight: 'bold',
                border: actual ? '3px solid #388e3c' : completado ? '2px solid #81c784' : '2px solid #bdbdbd',
                boxShadow: actual ? '0 0 8px #4caf50aa' : undefined,
                transition: 'all 0.3s'
              }}>
                {paso.icon}
              </div>
              <div style={{ marginLeft: 18 }}>
                <div style={{
                  fontWeight: actual ? 'bold' : 'normal',
                  fontSize: 17,
                  color: actual ? '#388e3c' : completado ? '#555' : '#888',
                  marginBottom: 2
                }}>
                  {paso.label}
                </div>
                <div style={{
                  fontSize: 14,
                  color: actual ? '#388e3c' : '#888'
                }}>
                  {paso.descripcion}
                </div>
              </div>
            </div>
          );
        })}
      </div>
      <div style={{
        marginTop: 40,
        fontSize: 15,
        background: '#cd5a5aff',
        borderRadius: 8,
        padding: 16,
        boxShadow: '0 1px 4px #0001'
      }}>
        <b>Dirección:</b> {pedido.direccion}<br/>
        <b>Total:</b> Q{pedido.total}
      </div>
      {pedido.estado === 'entregado' && (
        <div style={{ textAlign: 'center', marginTop: 32 }}>
          <button
            style={{
              background: '#e65100',
              color: '#fff',
              padding: '12px 32px',
              border: 'none',
              borderRadius: 8,
              fontWeight: 'bold',
              fontSize: 16,
              cursor: 'pointer'
            }}
            onClick={() => navigate('/', { state: { productos: pedido.productos } })}
          >
            Ordenar de nuevo
          </button>
        </div>
      )}
    </div>
  );
}