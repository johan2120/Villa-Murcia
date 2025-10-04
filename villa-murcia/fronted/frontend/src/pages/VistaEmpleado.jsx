import React, { useEffect, useState } from 'react';
import API from '../api/axios';
import ProductoCard from '../componets/ProductoCard';
import ChatAdmin from '../componets/ChatAdmin';
import './VistaEmpleado.css';

const UI_TO_DB_PEDIDO = {
  pendiente: 'pendiente',
  confirmar: 'confirmado',
  preparar: 'preparar',      
  listo: 'listo',
  en_camino: 'en_camino',
  entregado: 'entregado'
};

const DB_TO_UI_PEDIDO = {
  pendiente: 'pendiente',
  confirmado: 'confirmar',
  preparar: 'preparar',
  listo: 'listo',
  en_camino: 'en_camino',
  entregado: 'entregado'
};

function VistaEmpleado() {
  const [adminId, setAdminId] = useState(null); // <-- ahora dinámico
  const [vista, setVista] = useState('reservas');
  const [reservas, setReservas] = useState([]);
  const [productos, setProductos] = useState([]);
  const [nuevoProducto, setNuevoProducto] = useState({
    nombre: '',
    descripcion: '',
    precio: '',
    imagen: ''
  });
  const [pedidos, setPedidos] = useState([]);
  const [clienteId, setClienteId] = useState(null);
  const [clientes, setClientes] = useState([]);
  const [productoEditando, setProductoEditando] = useState(null);

  //  resumen reservas
  const totalReservas = reservas.length;
  const confirmadas = reservas.filter(r => r.estado === 'confirmada').length;
  const pendientes = reservas.filter(r => r.estado === 'pendiente').length;
  const totalPersonas = reservas.reduce((acc, r) => acc + (Number(r.personas) || 0), 0);

  //  resumen pedidos
  const totalPedidos = pedidos.length;
  const pedidosEntregados = pedidos.filter(p => (DB_TO_UI_PEDIDO[p.estado] || p.estado) === 'entregado').length;
  const pedidosPendientes = pedidos.filter(p => (DB_TO_UI_PEDIDO[p.estado] || p.estado) !== 'entregado').length;
  const totalClientesPedidos = [...new Set(pedidos.map(p => p.nombre_cliente))].length;


  useEffect(() => {
    let interval;
    if (vista === 'reservas') {
      const fetchReservas = () => {
        API.get('/reservas')
          .then(res => setReservas(res.data))
          .catch(() => setReservas([]));
      };
      fetchReservas();
      interval = setInterval(fetchReservas, 5000);
    } else if (vista === 'productos' || vista === 'menuCliente') {
      API.get('/productos')
        .then(res => setProductos(res.data))
        .catch(() => setProductos([]));
    } else if (vista === 'pedidos') {
      const fetchPedidos = () => {
        API.get('/pedidos')
          .then(res => setPedidos(res.data))
          .catch(() => setPedidos([]));
      };
      fetchPedidos();
      interval = setInterval(fetchPedidos, 5000);
    }
    return () => clearInterval(interval);
  }, [vista]);

  useEffect(() => {
    // Obtiene el id del trabajador (antes admin)
    API.get('/usuarios/admin-id')
      .then(res => setAdminId(res.data.adminId))
      .catch(() => setAdminId(null));
  }, []);

  useEffect(() => {
    // Obtiene clientes con mensajes activos
    API.get('/usuarios/clientes-con-mensajes')
      .then(res => {
        setClientes(res.data);
        if (res.data.length > 0) {
          setClienteId(res.data[0].id);
        }
      })
      .catch(() => setClientes([]));
  }, []);

  // RESERVAS
  const cambiarEstado = async (id, nuevoEstado) => {
    try {
      await API.put(`/reservas/${id}`, { estado: nuevoEstado });
      const res = await API.get('/reservas');
      setReservas(res.data);
    } catch (err) {
      console.error('Error cambiando estado de reserva:', err?.response?.data || err.message);
      alert(err?.response?.data?.error || 'Error actualizando reserva');
    }
  };

  // PEDIDOS: 
  const cambiarEstadoPedido = async (id, nuevoEstadoUI) => {
    const estadoDB = UI_TO_DB_PEDIDO[nuevoEstadoUI];
    if (!estadoDB) {
      console.error('Estado UI no mapeado:', nuevoEstadoUI);
      return;
    }
    try {
      await API.patch(`/pedidos/${id}/estado`, { estado: estadoDB });
      const res = await API.get('/pedidos');
      setPedidos(res.data);
    } catch (err) {
      console.error('Error cambiando estado de pedido:', err?.response?.data || err.message);
      alert(err?.response?.data?.error || 'Error actualizando pedido');
    }
  };

  // Eliminar producto
  const eliminarProducto = async (id) => {
    try {
      await API.delete(`/productos/${id}`);
      setProductos(productos.filter(p => p.id !== id));
    } catch {
      alert('Error al eliminar el producto');
    }
  };

  const editarProducto = (producto) => setProductoEditando(producto);

  const actualizarProducto = async (e) => {
    e.preventDefault();
    try {
      await API.put(`/productos/${productoEditando.id}`, productoEditando);
      setProductos(productos.map(p => p.id === productoEditando.id ? productoEditando : p));
      setProductoEditando(null);
    } catch {
      alert('Error al actualizar el producto');
    }
  };

  return (
    <div className="vistaempleado-root">
      <header className="vistaempleado-header">
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%'}}>
          <h1 className="vistaempleado-title">Panel de Empleado/Admin</h1>
          <button className="salir-btn" onClick={() => window.location.href = '/login'}>Salir</button>
        </div>
        <nav>
          <button onClick={() => setVista('reservas')} className={`vistaempleado-navBtn${vista === 'reservas' ? ' active' : ''}`}>Reservas</button>
          <button onClick={() => setVista('productos')} className={`vistaempleado-navBtn${vista === 'productos' ? ' active' : ''}`}>Productos</button>
          <button onClick={() => setVista('menuCliente')} className={`vistaempleado-navBtn${vista === 'menuCliente' ? ' active' : ''}`}>Vista Cliente</button>
          <button onClick={() => setVista('pedidos')} className={`vistaempleado-navBtn${vista === 'pedidos' ? ' active' : ''}`}>Pedidos</button>
        </nav>
      </header>

      {/* Dashboard resumen para reservas y pedidos */}
      {vista === 'reservas' && (
        <div className="dashboard-summary">
          <div className="dashboard-card">
            <div className="dashboard-card-number">{totalReservas}</div>
            <div className="dashboard-card-label">Total Reservas</div>
          </div>
          <div className="dashboard-card">
            <div className="dashboard-card-number">{confirmadas}</div>
            <div className="dashboard-card-label">Confirmadas</div>
          </div>
          <div className="dashboard-card">
            <div className="dashboard-card-number">{pendientes}</div>
            <div className="dashboard-card-label">Pendientes</div>
          </div>
          <div className="dashboard-card">
            <div className="dashboard-card-number">{totalPersonas}</div>
            <div className="dashboard-card-label">Personas Total</div>
          </div>
        </div>
      )}
      {vista === 'pedidos' && (
        <div className="dashboard-summary">
          <div className="dashboard-card">
            <div className="dashboard-card-number">{totalPedidos}</div>
            <div className="dashboard-card-label">Total Pedidos</div>
          </div>
          <div className="dashboard-card">
            <div className="dashboard-card-number">{pedidosEntregados}</div>
            <div className="dashboard-card-label">Entregados</div>
          </div>
          <div className="dashboard-card">
            <div className="dashboard-card-number">{pedidosPendientes}</div>
            <div className="dashboard-card-label">Pendientes</div>
          </div>
          <div className="dashboard-card">
            <div className="dashboard-card-number">{totalClientesPedidos}</div>
            <div className="dashboard-card-label">Clientes Únicos</div>
          </div>
        </div>
      )}

      {/* Sección de chat solo en la vista de reservas */}
      {vista === 'reservas' && (
        <section className="vistaempleado-chat-section">
          <div className="chat-card">
            <div className="chat-card-header">
              <span className="chat-icon" role="img" aria-label="chat">💬</span>
              <h2 className="vistaempleado-chat-title">Chats con clientes</h2>
            </div>
            <select className="vistaempleado-select" onChange={e => setClienteId(Number(e.target.value))}>
              <option value="">Selecciona un cliente</option>
              {clientes.map(c => (
                <option key={c.id} value={c.id}>{c.nombre} ({c.email})</option>
              ))}
            </select>
            {clienteId && adminId && <ChatAdmin
              adminId={adminId}
              clienteId={clienteId}
              titulo="Chat con cliente"
            />}
          </div>
        </section>
      )}

      <main className="vistaempleado-main">
        {vista === 'reservas' && (
          <section>
            <h2 className="vistaempleado-section-title">Reservas de Mesas</h2>
            <table className="vistaempleado-table">
              <thead>
                <tr>
                  <th>Nombre</th>
                  <th>Email</th>
                  <th>Teléfono</th>
                  <th>Fecha</th>
                  <th>Hora</th>
                  <th>Personas</th>
                  <th>Mesa</th> {/* <-- Nueva columna */}
                  <th>Estado</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {reservas.map(r => (
                  <tr key={r.id}>
                    <td>{r.nombre}</td>
                    <td>{r.email}</td>
                    <td>{r.telefono}</td>
                    <td>{new Date(r.fecha).toLocaleDateString()}</td>
                    <td>{r.hora}</td>
                    <td>{r.personas}</td>
                    <td>{r.mesa || r.mesa_id || '-'}</td> {/* <-- Muestra nombre o id de la mesa */}
                    <td>{r.estado}</td>
                    <td>
                      <button onClick={() => cambiarEstado(r.id, 'confirmada')} className="vistaempleado-actionBtn" style={{ background: '#28a745' }}>Aceptar</button>
                      <button onClick={() => cambiarEstado(r.id, 'pendiente')} className="vistaempleado-actionBtn" style={{ background: '#ffc107', color: '#fff' }}>Pendiente</button>
                      <button onClick={() => cambiarEstado(r.id, 'cancelada')} className="vistaempleado-actionBtn" style={{ background: '#dc3545' }}>Cancelar</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}

        {vista === 'productos' && (
          <section>
            <h2 className="vistaempleado-section-title">Productos</h2>
            <form className="vistaempleado-form" onSubmit={async (e) => {
              e.preventDefault();
              if (!nuevoProducto.nombre || !nuevoProducto.descripcion || !nuevoProducto.precio) return;
              await API.post('/productos', {
                ...nuevoProducto,
                precio: Number(nuevoProducto.precio),
                disponible: true
              });
              
              const productosActualizados = await API.get('/productos');
              setProductos(productosActualizados.data);
              setNuevoProducto({ nombre: '', descripcion: '', precio: '', imagen: '' });
            }}>
              <input type="text" placeholder="Nombre" value={nuevoProducto.nombre}
                onChange={e => setNuevoProducto({ ...nuevoProducto, nombre: e.target.value })}
                required />
              <input type="text" placeholder="Descripción" value={nuevoProducto.descripcion}
                onChange={e => setNuevoProducto({ ...nuevoProducto, descripcion: e.target.value })}
                required />
              <input type="number" placeholder="Precio" value={nuevoProducto.precio}
                onChange={e => setNuevoProducto({ ...nuevoProducto, precio: e.target.value })}
                min="0" step="0.01" required />
              <input type="text" placeholder="URL de la imagen" value={nuevoProducto.imagen || ''}
                onChange={e => setNuevoProducto({ ...nuevoProducto, imagen: e.target.value })}
                />
              <button type="submit">Agregar</button>
            </form>
            {productoEditando && (
              <form onSubmit={actualizarProducto} style={{ margin: '20px 0', background: '#f9f6f2', padding: 20, borderRadius: 12 }}>
                <h3>Editar producto</h3>
                <input
                  type="text"
                  value={productoEditando.nombre}
                  onChange={e => setProductoEditando({ ...productoEditando, nombre: e.target.value })}
                  placeholder="Nombre"
                  required
                />
                <input
                  type="text"
                  value={productoEditando.descripcion}
                  onChange={e => setProductoEditando({ ...productoEditando, descripcion: e.target.value })}
                  placeholder="Descripción"
                  required
                />
                <input
                  type="number"
                  value={productoEditando.precio}
                  onChange={e => setProductoEditando({ ...productoEditando, precio: Number(e.target.value) })}
                  placeholder="Precio"
                  required
                />
                <input
                  type="text"
                  value={productoEditando.imagen}
                  onChange={e => setProductoEditando({ ...productoEditando, imagen: e.target.value })}
                  placeholder="URL de la imagen"
                />
                <button type="submit" style={{ background: '#1976d2', color: '#fff', padding: '8px 16px', borderRadius: 8, marginTop: 8 }}>Guardar cambios</button>
                <button type="button" onClick={() => setProductoEditando(null)} style={{ marginLeft: 8 }}>Cancelar</button>
              </form>
            )}
            <div className="vistaempleado-productos">
              {productos.map(producto => (
                <ProductoCard
                  key={producto.id}
                  producto={producto}
                  eliminarProducto={eliminarProducto}
                  editarProducto={editarProducto}
                />
              ))}
            </div>
          </section>
        )}

        {vista === 'menuCliente' && (
          <section>
            <h2 className="vistaempleado-section-title">Vista Cliente (Menú)</h2>
            <div className="vistaempleado-pedidos-lista">
              {productos.map(producto => (
                <ProductoCard
                  key={producto.id}
                  producto={producto}
                  // No se pasa eliminarProducto aquí
                />
              ))}
            </div>
          </section> 
        )}

        {vista === 'pedidos' && (
          <section>
            <h2 className="vistaempleado-section-title">Pedidos en Línea</h2>
            <table className="vistaempleado-table">
              <thead>
                <tr>
                  <th>Cliente</th>
                  <th>Teléfono</th>
                  <th>Dirección</th>
                  <th>Productos</th>
                  <th>Total</th>
                  <th>Estado</th>
                  <th>Fecha</th>
                  <th>Acción</th>
                </tr>
              </thead>
              <tbody>
                {pedidos.map(p => {
                  
                  let productos = [];
                  try {
                    productos = typeof p.productos === 'string' ? JSON.parse(p.productos) : p.productos;
                    if (!Array.isArray(productos)) productos = [];
                  } catch {
                    productos = [];
                  }

                 
                  const estadoUI = DB_TO_UI_PEDIDO[p.estado] || p.estado;

                  // Calcula siguiente estado (en UI)
                  let nextStateUI = null;
                  let btnText = '';
                  if (estadoUI === 'pendiente')      { nextStateUI = 'confirmar'; btnText = 'Confirmar'; }
                  else if (estadoUI === 'confirmar') { nextStateUI = 'preparar';  btnText = 'Preparar'; }
                  else if (estadoUI === 'preparar')  { nextStateUI = 'listo';     btnText = 'Listo'; }
                  else if (estadoUI === 'listo')     { nextStateUI = 'en_camino'; btnText = 'En Camino'; }
                  else if (estadoUI === 'en_camino') { nextStateUI = 'entregado'; btnText = 'Entregar'; }

                  return (
                    <tr key={p.id}>
                      <td>{p.nombre_cliente}</td>
                      <td>{p.telefono}</td>
                      <td>{p.direccion}</td>
                      <td>
                        <ul style={{ paddingLeft: 16 }}>
                          {productos.map((prod, i) => (
                            <li key={i}>
                              {prod.nombre} x{prod.cantidad} (Q{prod.precio})
                            </li>
                          ))}
                        </ul>
                      </td>
                      <td>Q{Number(p.total).toFixed(2)}</td>
                      <td>
                        <span className={`estado-${estadoUI}`}>
                          {estadoUI.charAt(0).toUpperCase() + estadoUI.slice(1).replace('_',' ')}
                        </span>
                      </td>
                      <td>{new Date(p.fecha).toLocaleString()}</td>
                      <td>
                        {nextStateUI && (
                          <button
                            onClick={() => cambiarEstadoPedido(p.id, nextStateUI)}
                            className="vistaempleado-actionBtn"
                            style={{ background: '#43a047' }}
                          >
                            {btnText}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </section>
        )}
      </main>
    </div>
  );
}



export default VistaEmpleado;
