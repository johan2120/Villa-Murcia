import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api/axios';
import ProductoCard from '../componets/ProductoCard';
import { PayPalScriptProvider, PayPalButtons } from '@paypal/react-paypal-js';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import './MenuCliente.css';
import L from 'leaflet';
import ChatAdmin from '../componets/ChatAdmin';


delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png',
});

function MenuCliente() {
  const navigate = useNavigate();
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [productos, setProductos] = useState([]);
  const [seccionActiva, setSeccionActiva] = useState('menu');
  const [carrito, setCarrito] = useState([]);
  const [pedido, setPedido] = useState({
    nombre_cliente: '',
    telefono: '',
    direccion: '',
    forma_pago: 'efectivo'
  });
  const [mensajePedido, setMensajePedido] = useState('');
  const [reserva, setReserva] = useState({
    nombre: '',
    email: '',
    telefono: '',
    fecha: '',
    hora: '',
    personas: ''
  });
  const [mensajeReserva, setMensajeReserva] = useState('');
  const [carritoAbierto, setCarritoAbierto] = useState(false);
  
  const [mesaSeleccionada, setMesaSeleccionada] = useState(null);
  const [mapPosition, setMapPosition] = useState([14.6549, -89.9937]); // Coordenadas por defecto
  const [markerPosition, setMarkerPosition] = useState(null);

  const handleReservaChange = e => {
    setReserva({ ...reserva, [e.target.name]: e.target.value });
    
  };

  const handleReservaSubmit = async e => {
    e.preventDefault();
    setMensajeReserva('');
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/login');
      return;
    }
    if (
      !reserva.nombre ||
      !reserva.email ||
      !reserva.telefono ||
      !reserva.fecha ||
      !reserva.hora ||
      !reserva.personas ||
      !mesaSeleccionada 
    ) {
      setMensajeReserva('Por favor, completa todos los campos y selecciona una mesa.');
      return;
    }
    try {
      await API.post('/reservas', {
        ...reserva,
        personas: Number(reserva.personas),
        mesa_id: mesaSeleccionada 
      });
      setMensajeReserva('¡Reserva enviada con éxito!');
      setReserva({ nombre: '', email: '', telefono: '', fecha: '', hora: '', personas: '' ,});
      setMesaSeleccionada(null);
    } catch {
      setMensajeReserva('Error al enviar la reserva. Intenta de nuevo.');
    }
  };

  // Agregar producto al carrito
  const agregarAlCarrito = (producto) => {
  const token = localStorage.getItem('token');
  if (!token) {
    navigate('/login');
    return;
  }
  setCarrito(prev => {
    const existe = prev.find(p => p.id === producto.id);
    if (existe) {
      return prev.map(p => p.id === producto.id ? { ...p, cantidad: p.cantidad + 1 } : p);
    }
    return [...prev, { ...producto, cantidad: 1 }];
  });
};

  // Quitar producto del carrito
  const quitarDelCarrito = (id) => {
    setCarrito(prev => prev.filter(p => p.id !== id));
  };

  // Cambiar cantidad
  const cambiarCantidad = (id, cantidad) => {
    setCarrito(prev => prev.map(p => p.id === id ? { ...p, cantidad } : p));
  };

  // Enviar pedido
  const enviarPedido = async (e) => {
    e.preventDefault();
    setMensajePedido('');
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/login');
      return;
    }
    if (!pedido.nombre_cliente || !pedido.telefono || !pedido.direccion || carrito.length === 0) {
      setMensajePedido('Completa todos los campos y agrega productos.');
      return;
    }
    const total = carrito.reduce((sum, p) => sum + p.precio * p.cantidad, 0);
    try {
      const res = await API.post('/pedidos', {
    ...pedido,
    productos: carrito.map(({ id, nombre, cantidad, precio }) => ({ id, nombre, cantidad, precio })),
    total
});
      setMensajePedido('¡Pedido realizado con éxito!');
      setCarrito([]);
      setPedido({ nombre_cliente: '', telefono: '', direccion: '' });
      // Redirige al seguimiento del pedido
      navigate(`/seguimiento/${res.data.id}`);
    } catch {
      setMensajePedido('Error al enviar el pedido.');
    }
  };
useEffect(() => {
    const data = localStorage.getItem('carrito');
    if (data) {
      const { carrito: carritoGuardado, timestamp } = JSON.parse(data);
      // dos hora del carrito
      if (Date.now() - timestamp < 2 * 60 * 60 * 1000) {
        setCarrito(carritoGuardado);
      } else {
        localStorage.removeItem('carrito');
      }
    }
  }, []);
  

  // Guardar carrito en localStorage cada vez que cambie
  useEffect(() => {
    if (carrito.length > 0) {
      localStorage.setItem('carrito', JSON.stringify({
        carrito,
        timestamp: Date.now()
      }));
    } else {
      localStorage.removeItem('carrito');
    }
  }, [carrito]);

  useEffect(() => {
    const fetchProductos = () => {
      API.get('/productos')
        .then(res => setProductos(res.data))
        .catch(() => setProductos([]));
    };
    fetchProductos();
    const interval = setInterval(fetchProductos, 5000); // cada 5 segundos
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const onStorage = () => setToken(localStorage.getItem('token'));
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const cerrarSesion = () => {
    localStorage.removeItem('token');
    setToken(null);
    navigate('/');
  };

  const handleSeccion = (seccion) => {
    setSeccionActiva(seccion);
    window.location.hash = seccion;
  };

  return (
    <div>
      {/* HEADER */}
      <header className="header">
        <div className="logoBox">
          <img
            src="/imagenes/logoMurcia.jpg"
            alt="Villa Murcia"
            className="logo"
          />
          <span className="brand">Villa Murcia</span>
        </div>
        <nav className="nav">
          <button onClick={() => handleSeccion('menu')} className="navLink">Menú</button>
          <button onClick={() => handleSeccion('about')} className="navLink">Sobre Nosotros</button>
          <button onClick={() => handleSeccion('galeria')} className="navLink">Galería</button>
          <button onClick={() => handleSeccion('contacto')} className="navLink">Contacto</button>
          <button onClick={() => handleSeccion('reservas')} className="navLink">Reservas</button>
          {token ? (
            <button onClick={cerrarSesion} className="logoutButton">Cerrar sesión</button>
          ) : (
            <button onClick={() => navigate('/login')} className="logoutButton">Iniciar sesión</button>
          )}
        </nav>
      </header>
      {seccionActiva === 'reservas' && (
  <section id="reservas" style={{ background: '#fff', padding: '60px 0' }}>
    
    <h2 style={{ textAlign: 'center', color: '#e65100', fontSize: 36, marginBottom: 40, fontWeight: 'bold' }}>
      Reserva tu Mesa
    </h2>
    <div style={{
      maxWidth: 500,
      margin: '0 auto',
      background: '#f9f6f2',
      borderRadius: 16,
      boxShadow: '0 4px 16px rgba(0,0,0,0.08)',
      padding: '2rem'
    }}>
      <form onSubmit={handleReservaSubmit}>
  <div style={{ marginBottom: 20 }}>
    <label className="label">Nombre:</label>
    <input type="text" name="nombre" className="input" placeholder="Tu nombre completo" value={reserva.nombre} onChange={handleReservaChange} />
  </div>
  <div style={{ marginBottom: 20 }}>
    <label className="label">Correo electrónico:</label>
    <input type="email" name="email" className="input" placeholder="ejemplo@correo.com" value={reserva.email} onChange={handleReservaChange} />
  </div>
  <div style={{ marginBottom: 20 }}>
    <label className="label">Teléfono:</label>
    <input type="tel" name="telefono" className="input" placeholder="Tu teléfono" value={reserva.telefono} onChange={handleReservaChange} />
  </div>
  <div style={{ marginBottom: 20 }}>
    <label className="label">Fecha:</label>
    <input type="date" name="fecha" className="input" value={reserva.fecha} onChange={handleReservaChange} />
  </div>
  <div style={{ marginBottom: 20 }}>
    <label className="label">Hora:</label>
    <input type="time" name="hora" className="input" value={reserva.hora} onChange={handleReservaChange} />
  </div>
  <div style={{ marginBottom: 20 }}>
    <label className="label">Número de personas:</label>
    <input type="number" name="personas" min="1" max="20" className="input" placeholder="Ej: 4" value={reserva.personas} onChange={handleReservaChange} />
  </div>
  <div style={{ marginBottom: 20 }}>
    <label className="label">Elige tu mesa en el plano:</label>
    {/* Leyenda */}
    <div style={{ display: 'flex', gap: 18, marginBottom: 18, justifyContent: 'center' }}>
      <span style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#43a047' }}>
        <span style={{ width: 18, height: 18, borderRadius: '50%', background: '#43a047', display: 'inline-block' }} /> Disponible
      </span>
      <span style={{ display: 'flex', alignItems: 'center', gap: 6 , color: '#e53935'}}>
        <span style={{ width: 18, height: 18, borderRadius: '50%', background: '#e53935', display: 'inline-block' }} /> Ocupada
      </span>
      <span style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#ffd600' }}>
        <span style={{ width: 18, height: 18, borderRadius: '50%', background: '#ffd600', display: 'inline-block' }} /> Reservada
      </span>
      <span style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#1976d2' }}>
        <span style={{ width: 18, height: 18, borderRadius: '50%', background: '#1976d2', display: 'inline-block' }} /> Seleccionada
      </span>
    </div>
    {/* Plano de mesas */}
    <div
      style={{
        position: 'relative',
        width: 420,
        height: 340,
        background: '#fafbfc',
        borderRadius: 18,
        margin: '0 auto 10px auto',
        border: '2px dashed #813030ff',
        boxShadow: '0 2px 8px rgba(0,0,0,0.07)'
      }}
    >
      {/* Mesas */}
      {[
  { id: 1, left: 30, top: 30, cap: 2, estado: 'disponible' },
  { id: 2, left: 170, top: 30, cap: 4, estado: 'disponible' },
  { id: 3, left: 310, top: 30, cap: 2, estado: 'ocupada' },
  { id: 4, left: 30, top: 110, cap: 6, estado: 'disponible' },
  { id: 5, left: 170, top: 110, cap: 4, estado: 'reservada' },
  { id: 6, left: 310, top: 110, cap: 2, estado: 'disponible' },
  { id: 7, left: 30, top: 190, cap: 4, estado: 'disponible' },
  { id: 8, left: 170, top: 190, cap: 2, estado: 'disponible' },
  { id: 9, left: 310, top: 190, cap: 6, estado: 'disponible' },
  { id: 10, left: 30, top: 270, cap: 4, estado: 'ocupada' },
  { id: 11, left: 170, top: 270, cap: 2, estado: 'seleccionada' }, // ejemplo seleccionada
  { id: 12, left: 310, top: 270, cap: 4, estado: 'disponible' },
].map(mesa => {
  
  let color = '#43a047'; // disponible  
  if (mesa.estado === 'ocupada') color = '#e53935';
  if (mesa.estado === 'reservada') color = '#ffd600';
  if (mesaSeleccionada === mesa.id) color = '#1976d2';
  if (mesa.estado === 'seleccionada') color = '#1976d2';

  const disabled = mesa.estado !== 'disponible' && mesaSeleccionada !== mesa.id;
  return (
    <button
      key={mesa.id}
      type="button"
      disabled={disabled}
      onClick={() => setMesaSeleccionada(mesa.id)}
      style={{
        position: 'absolute',
        left: mesa.left,
        top: mesa.top,
        width: 64,
        height: 64,
        borderRadius: '50%',
        border: mesaSeleccionada === mesa.id ? '4px solid #1976d2' : '2px solid #fff',
        background: color,
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 20,
        boxShadow: '0 2px 8px rgba(0,0,0,0.10)',
        cursor: disabled ? 'not-allowed' : 'pointer',
        outline: 'none',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        transition: 'all 0.2s'
      }}
      title={`Mesa ${mesa.id}`}
    >
      <span style={{ fontSize: 22 }}>{mesa.id}</span>
      <span style={{ fontSize: 13 }}>{mesa.cap}p</span>
    </button>
  );
})}
    {/* BAR */}
    <div style={{
      position: 'absolute',
      left: 320,
      top: 10,
      width: 80,
      height: 40,
      background: '#8d5524',
      color: '#fff',
      borderRadius: 12,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontWeight: 'bold',
      fontSize: 18,
      letterSpacing: 1
    }}>
      COCINA
    </div>
    {/* ENTRADA */}
    <div style={{
      position: 'absolute',
      left: 150,
      bottom: -36,
      width: 120,
      height: 36,
      background: '#757575',
      color: '#fff',
      borderRadius: 12,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontWeight: 'bold',
      fontSize: 18,
      letterSpacing: 1
    }}>
      ENTRADA
    </div>
  </div>
  {mesaSeleccionada && (
    <div style={{ marginTop: 8, color: '#1976d2', fontWeight: 'bold' }}>
      Mesa seleccionada: {mesaSeleccionada}
    </div>
  )}
</div>
  <button type="submit" className="submitButton">Reservar</button>
  {mensajeReserva && (
    <div style={{ marginTop: 16, color: mensajeReserva.includes('éxito') ? 'green' : 'red', fontWeight: 'bold' }}>
      {mensajeReserva}
    </div>
  )}
</form>
    </div>
  </section>
)}
      {/* HERO */}
      <section className="hero">
        <div className="heroContent">
          <h1 className="heroTitle">Bienvenido a Villa Murcia</h1>
          <p className="heroSubtitle">Disfruta de la mejor experiencia gastronómica</p>
          <a href="#menu" className="heroButton">Ver Menú</a>
          <a href="#reservas" className="heroButton" onClick={() => setSeccionActiva('reservas')}>Reservas Mesas</a>
        </div>
      </section>

      {/* SECCIÓN MENÚ */}
      {seccionActiva === 'menu' && (
        <section id="menu" style={{ background: '#fff', padding: '60px 0' }}>
          <h2 style={{
            textAlign: 'center',
            color: '#e65100',
            fontSize: 36,
            marginBottom: 40,
            fontWeight: 'bold',
            letterSpacing: 2
          }}>
            Nuestro Menú
          </h2>
          <div style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'center',
            gap: '2rem'
          }}>
            {productos.length === 0 ? (
              <p style={{ color: '#888', fontSize: 20 }}>No hay productos disponibles.</p>
            ) : (
              productos.map(producto => (
          <ProductoCard
            key={producto.id}
            producto={producto}
            agregarAlCarrito={agregarAlCarrito}
            esCliente={true}
          />
              ))
            )}
          </div>
        </section>
      )}

      {/* SECCIÓN SOBRE NOSOTROS */}
      {seccionActiva === 'about' && (
        <section id="about" style={{ background: '#f9f6f2', padding: '60px 0' }}>
          <div style={{
            maxWidth: 1000,
            margin: '0 auto',
            padding: '0 2rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '2rem'
          }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '2rem', alignItems: 'center' }}>
              <img
                src="/imagenes/sobre.jpg"
                alt="Sobre Villa Murcia"
                style={{
                  width: 350,
                  borderRadius: 16,
                  boxShadow: '0 4px 16px rgba(0,0,0,0.08)',
                  objectFit: 'cover',
                  flex: '1 1 350px'
                }}
              />
              <div style={{ flex: '2 1 400px' }}>
                <h2 style={{ color: '#e65100', fontSize: 32, marginBottom: 12, fontWeight: 'bold' }}>
                  Sobre Nosotros
                </h2>
                <p style={{ color: '#444', fontSize: 18, lineHeight: 1.7 }}>
                  En <b>Villa Murcia</b> fusionamos tradición y modernidad para ofrecerte una experiencia gastronómica única. Nuestro equipo está comprometido con la calidad, el sabor y el servicio en un ambiente acogedor y familiar.
                </p>
              </div>
            </div>

            <div>
              <h3 style={{ color: '#e65100', fontSize: 24, fontWeight: 'bold' }}>Nuestra Historia</h3>
              <p style={{ color: '#555', fontSize: 17, lineHeight: 1.6 }}>
                Villa Murcia, fundada en San Pedro Pinula por los hermanos Maria Mercedes y su hermano, nació como un sueño familiar que combina tradición gastronómica y atención cálida. Con esfuerzo, pasó de ser un pequeño comedor a un restaurante reconocido que ofrece reservas, pedidos y un ambiente acogedor para familias, turistas y ejecutivos. Hoy es un emblema local de dedicación, crecimiento y orgullo comunitario.
              </p>
            </div>

            <div>
              <h3 style={{ color: '#e65100', fontSize: 24, fontWeight: 'bold' }}>Misión</h3>
              <p style={{ color: '#555', fontSize: 17, lineHeight: 1.6 }}>
                Ofrecer a nuestros clientes una experiencia agradable y momentos felices, con platillos de alta calidad inspirados en la cocina moderna o tradicional, en un ambiente agradable y elegante. En villa Murcia nos comprometemos a ofrecer uno de los mejores servicios, ideal para disfrutar momentos inolvidables y celebrar eventos especiales.
              </p>
            </div>

            <div>
              <h3 style={{ color: '#e65100', fontSize: 24, fontWeight: 'bold' }}>Visión</h3>
              <p style={{ color: '#555', fontSize: 17, lineHeight: 1.6 }}>
                Ser reconocidos como un restaurante familiar más queridos y de tan alta calidad lideres en la región, con la mejor atención al cliente, destaco por nuestro ambiente acogedor y espacios versátiles que hacen de cada visita una experiencia memorable
              </p>
            </div>

            <div style={{
              marginTop: '3rem',
              padding: '2rem',
              backgroundColor: '#fff3e0',
              borderRadius: 12,
              border: '1px solid #ffcc80',
              textAlign: 'center'
            }}>
              <h3 style={{ fontSize: 24, color: '#e65100', marginBottom: 10 }}>¡Estamos contratando!</h3>
              <p style={{ fontSize: 17, color: '#444', marginBottom: 20 }}>
                ¿Te apasiona el servicio y la buena comida? En Villa Murcia buscamos personas como tú para unirte a nuestro equipo.
              </p>
              <button
                style={{
                  backgroundColor: '#e65100',
                  color: '#fff',
                  padding: '0.75rem 1.5rem',
                  fontSize: 16,
                  fontWeight: 'bold',
                  borderRadius: 8,
                  border: 'none',
                  cursor: 'pointer'
                }}
              >
                Postúlate aquí
              </button>
            </div>
          </div>
        </section>
      )}

      {/* SECCIÓN GALERÍA */}
      {seccionActiva === 'galeria' && (
        <section id="galeria" style={{ background: '#fff', padding: '60px 0' }}>
          <h2 style={{
            textAlign: 'center',
            color: '#e65100',
            fontSize: 36,
            marginBottom: 40,
            fontWeight: 'bold'
          }}>
            Galería
          </h2>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
            gap: '1.5rem',
            padding: '0 2rem',
            maxWidth: 1000,
            margin: '0 auto'
          }}>
            {[
              '/imagenes/galeria1.jpg',
              '/imagenes/galeria2.jpg',
              '/imagenes/galeria3.jpg',
              '/imagenes/galeria4.jpg',
              '/imagenes/galeria5.jpg',
              '/imagenes/galeria6.jpg',
              '/imagenes/galeria7.jpg',
              '/imagenes/galeria8.jpg',
            ].map((src, i) => (
              <img
                key={i}
                src={src}
                alt={`Galería ${i + 1}`}
                style={{
                  width: '100%',
                  borderRadius: 12,
                  objectFit: 'cover',
                  boxShadow: '0 4px 10px rgba(0,0,0,0.1)'
                }}
              />
            ))}
          </div>
        </section>
      )}

      {/* SECCIÓN CONTACTO */}
      {seccionActiva === 'contacto' && (
        <section id="contacto" style={{ background: '#f4f4f4', padding: '60px 0' }}>
          <h2 style={{
            textAlign: 'center',
            color: '#e65100',
            fontSize: 36,
            marginBottom: 40,
            fontWeight: 'bold'
          }}>
            Contáctanos
          </h2>
          <div style={{
            maxWidth: 600,
            margin: '0 auto',
            backgroundColor: '#fff',
            padding: '2rem',
            borderRadius: 12,
            boxShadow: '0 4px 10px rgba(0,0,0,0.05)'
          }}>
            <form>
              <div style={{ marginBottom: '1rem' }}>
                <label className="label">Nombre:</label>
                <input type="text" className="input" placeholder="Tu nombre completo" />
              </div>
              <div style={{ marginBottom: '1rem' }}>
                <label className="label">Correo electrónico:</label>
                <input type="email" className="input" placeholder="ejemplo@correo.com" />
              </div>
              <div style={{ marginBottom: '1rem' }}>
                <label className="label">Mensaje:</label>
                <textarea className="textarea" rows="5" placeholder="Escríbenos tu mensaje..." />
              </div>
              <button type="submit" className="submitButton">Enviar mensaje</button>
            </form>
          </div>
        </section>
      )}

      
      <button
        onClick={() => setCarritoAbierto(!carritoAbierto)}
        style={{
          position: 'fixed',
          top: 90,
          right: 30,
          zIndex: 2100,
          background: '#e65100',
          color: '#fff',
          border: 'none',
          borderRadius: '50%',
          width: 56,
          height: 56,
          fontSize: 28,
          boxShadow: '0 4px 16px rgba(0,0,0,0.15)',
          cursor: 'pointer',
          display: carritoAbierto ? 'none' : 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}
        aria-label="Abrir carrito"
      >
        🛒
        {carrito.length > 0 && (
          <span style={{
            position: 'absolute',
            top: 6,
            right: 6,
            background: '#c62828',
            color: '#fff',
            borderRadius: '50%',
            width: 22,
            height: 22,
            fontSize: 14,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 'bold',
            border: '2px solid #fff',
            boxSizing: 'border-box'
          }}>
            {carrito.reduce((sum, p) => sum + p.cantidad, 0)}
          </span>
        )}
      </button>

      {/* Carrito y pedido panel flotante */}
      {carritoAbierto && (
        <div style={{
          position: 'fixed',
          top: 80,
          right: 20,
          width: 540,
          maxHeight: '80vh',
          overflowY: 'auto',
          background: '#383b37ff',
          borderRadius: 16,
          boxShadow: '0 4px 16px rgba(0,0,0,0.12)',
          padding: 20,
          zIndex: 2000,
          // Responsive para pantallas pequeñas
      ...(window.innerWidth < 600
        ? {
            width: '95vw',
            right: '2.5vw',
            left: '2.5vw',
            top: 10,
            padding: 10,
            maxHeight: '90vh',
          }
           : {}),
        }}>
          <div style={{ color: '#e65100', fontSize: 15, marginBottom: 10 }}>
      Tu carrito se guardará por 2 horas aunque cierres sesión.
    </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ color: '#e65100', marginBottom: 10 }}>🛒 Tu Pedido</h3>
            <button
              onClick={() => setCarritoAbierto(false)}
              style={{
                background: 'none',
                border: 'none',
                fontSize: 22,
                color: '#e65100',
                cursor: 'pointer',
                fontWeight: 'bold'
              }}
              aria-label="Cerrar carrito"
            >✕</button>
          </div>
          {carrito.length === 0 ? (
            <p style={{ color: '#888' }}>El carrito está vacío.</p>
          ) : (
            <ul style={{ listStyle: 'none', padding: 0 }}>
              {carrito.map(item => (
                <li key={item.id} style={{ marginBottom: 8 }}>
                  <b>{item.nombre}</b> x
                  <input
                    type="number"
                    min={1}
                    value={item.cantidad}
                    onChange={e => cambiarCantidad(item.id, Number(e.target.value))}
                    style={{ width: 40, margin: '0 8px', borderRadius: 4, border: '1px solid #ccc' }}
                  />
                  <span style={{ color: '#1565c0' }}>
                    Q{(item.precio * item.cantidad).toFixed(2)}
                  </span>
                  <button onClick={() => quitarDelCarrito(item.id)} style={{
                    marginLeft: 8, background: 'none', border: 'none', color: '#c62828', cursor: 'pointer'
                  }}>✕</button>
                </li>
              ))}
            </ul>
          )}
          <div style={{ margin: '12px 0', fontWeight: 'bold' }}>
            Total: Q{carrito.reduce((sum, p) => sum + p.precio * p.cantidad, 0).toFixed(2)}
          </div>
          <form onSubmit={enviarPedido}>
            <input
              type="text"
              placeholder="Tu nombre"
              value={pedido.nombre_cliente}
              onChange={e => setPedido({ ...pedido, nombre_cliente: e.target.value })}
              style={{ width: '100%', marginBottom: 8, padding: 6, borderRadius: 6, border: '1px solid #ccc' }}
              required
            />
            <input
              type="tel"
              placeholder="Teléfono"
              value={pedido.telefono}
              onChange={e => setPedido({ ...pedido, telefono: e.target.value })}
              style={{ width: '100%', marginBottom: 8, padding: 6, borderRadius: 6, border: '1px solid #ccc' }}
              required
            />
            <div style={{ marginBottom: 8 }}>
              <label className="label">Dirección:</label>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <input
                  type="text"
                  placeholder="Dirección"
                  value={pedido.direccion}
                  onChange={e => setPedido({ ...pedido, direccion: e.target.value })}
                  className="input"
                  required
                />
                <button
                  type="button"
                  style={{
                    background: '#e65100',
                    color: '#fff',
                    border: 'none',
                    borderRadius: 6,
                    padding: '6px 14px',
                    fontWeight: 'bold',
                    cursor: 'pointer'
                  }}
                  onClick={() => {
                    if (markerPosition) {
                      setPedido({
                        ...pedido,
                        direccion: `Lat: ${markerPosition[0].toFixed(5)}, Lng: ${markerPosition[1].toFixed(5)}`
                      });
                    } else {
                      alert('Selecciona una ubicación en el mapa');
                    }
                  }}
                >
                  Buscar
                </button>
              </div>
              {/* Mapa para seleccionar ubicación */}
              <MapContainer
                center={mapPosition}
                zoom={15}
                style={{ height: 180, width: '100%', marginTop: 8, borderRadius: 8 }}
                whenCreated={map => map.on('click', e => setMapPosition([e.latlng.lat, e.latlng.lng]))}
              >
                <TileLayer
                  attribution='&copy; OpenStreetMap'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                <LocationMarker setMarkerPosition={setMarkerPosition} />
                {markerPosition && <Marker position={markerPosition} />}
              </MapContainer>
              {markerPosition && (
                <div style={{ marginTop: 6, fontSize: 13, color: '#1976d2' }}>
                  Seleccionado: Lat {markerPosition[0].toFixed(5)}, Lng {markerPosition[1].toFixed(5)}
                </div>
              )}
            </div>
            <label className="label">Forma de pago:</label>
          <select
            value={pedido.forma_pago}
            onChange={e => setPedido({ ...pedido, forma_pago: e.target.value })}
            style={{ width: '100%', marginBottom: 8, padding: 6, borderRadius: 6, border: '1px solid #ccc' }}
            required
            >
            <option value="efectivo">Efectivo</option>
            <option value="tarjeta">Tarjeta</option>
            <option value="local">Pagar en el local</option>
</select>
     {pedido.forma_pago === 'tarjeta' && (
  <div style={{ marginBottom: 12 }}>
    <PayPalScriptProvider options={{ "client-id": "AW2Fv6upyuoTeHnSPJz3f6F4PnAC4T8sHUa-9wMw8xX6NWz2PNfH3RLCAfRhGX-kwVL8bAi7YMVNlIxr" }}>
      <PayPalButtons
        style={{ layout: "vertical" }}
        createOrder={(data, actions) => {
          return actions.order.create({
            purchase_units: [{
              amount: {
                value: carrito
                  .reduce((sum, p) => sum + p.precio * p.cantidad, 0)
                  .toFixed(2)
              }
            }]
          });
        }}
        onApprove={(data, actions) => {
          return actions.order.capture()
            .then((paymentDetails) => {
              console.log("Detalles del pago:", paymentDetails);

              
              const nombreCliente = paymentDetails?.payer?.name?.given_name || "Cliente";

              
              setMensajePedido(`¡Pago realizado por ${nombreCliente} y pedido enviado con éxito!`);

             
              enviarPedido();

              
              setCarrito([]);
            })
            .catch((err) => {
              console.error("Error al capturar el pago:", err);
              setMensajePedido("Ocurrió un error al procesar el pago");
            });
        }}
      />
    </PayPalScriptProvider>
  </div>
)}

            {pedido.forma_pago !== 'tarjeta' && (
  <button type="submit" className="submitButton" style={{ width: '100%', marginTop: 8 }}>
    Realizar pedido
  </button>
)}

            {mensajePedido && (
              <div style={{ marginTop: 10, color: mensajePedido.includes('éxito') ? 'green' : 'red', fontWeight: 'bold' }}>
                {mensajePedido}
              </div>
            )}
          </form>
        </div>
      )}

      {/* abajo*/}
      <footer style={{
        background: '#e65100',
        color: '#fff',
        textAlign: 'center',
        padding: '2rem 1rem',
        marginTop: 40,
        borderTopLeftRadius: 16,
        borderTopRightRadius: 16
      }}>
        <div style={{ fontSize: 20, fontWeight: 'bold', letterSpacing: 2 }}>
          Villa Murcia
        </div>
        <div style={{ margin: '1rem 0' }}>
          Calle Principal, Bo.San Jose, San Pedro Pinula, Jalapa &nbsp;|&nbsp; Tel: (502) 4543-5167 &nbsp;|&nbsp; Villamurcia@gmail.com
        </div>
        <div style={{ fontSize: 14, opacity: 0.8 }}>
          © {new Date().getFullYear()} Villa Murcia. Todos los derechos reservados.
        </div>
      </footer>


    </div>
    
  );
}


export default MenuCliente;

function LocationMarker({ setMarkerPosition }) {
  useMapEvents({
    click(e) {
      setMarkerPosition([e.latlng.lat, e.latlng.lng]);
    },
  });
  return null;
}

