import React from 'react';

const ProductoCard = ({ producto, agregarAlCarrito, eliminarProducto, editarProducto, esCliente }) => {
  return (
    <div
      style={{
        background: '#fff',
        borderRadius: 16,
        boxShadow: '0 4px 16px rgba(0,0,0,0.10)',
        padding: 20,
        minWidth: 240,
        maxWidth: 320,
        margin: '1.5rem auto',
        textAlign: 'center',
        transition: 'transform 0.2s, box-shadow 0.2s',
        cursor: 'pointer',
        border: '1px solid #f0f0f0'
      }}
      onMouseOver={e => {
        e.currentTarget.style.transform = 'scale(1.03)';
        e.currentTarget.style.boxShadow = '0 8px 24px rgba(230,81,0,0.15)';
      }}
      onMouseOut={e => {
        e.currentTarget.style.transform = 'scale(1)';
        e.currentTarget.style.boxShadow = '0 4px 16px rgba(0,0,0,0.10)';
      }}
    >
      {producto.imagen && (
        <img
          src={producto.imagen}
          alt={producto.nombre}
          style={{
            width: '100%',
            height: 180,
            objectFit: 'cover',
            borderRadius: 12,
            marginBottom: 16,
            boxShadow: '0 2px 8px rgba(230,81,0,0.08)'
          }}
        />
      )}
      <h2 style={{ fontSize: 22, fontWeight: 'bold', color: '#e65100', margin: '0 0 8px 0' }}>
        {producto.nombre}
      </h2>
      <p style={{ color: '#444', margin: '0 0 12px 0', minHeight: 40 }}>
        {producto.descripcion}
      </p>
      <div style={{
        fontWeight: 'bold',
        color: '#1565c0',
        fontSize: 20,
        marginBottom: 10,
        letterSpacing: 1
      }}>
        {new Intl.NumberFormat('es-GT', { style: 'currency', currency: 'GTQ' }).format(producto.precio)}
      </div>
      <span style={{
        display: 'inline-block',
        marginTop: 6,
        padding: '4px 14px',
        borderRadius: 12,
        fontSize: 14,
        fontWeight: 600,
        background: producto.disponible ? '#e8f5e9' : '#ffebee',
        color: producto.disponible ? '#388e3c' : '#c62828'
      }}>
        {producto.disponible ? 'Disponible' : 'No disponible'}
      </span>
      {esCliente && (
        <button
          onClick={() => agregarAlCarrito(producto)}
          style={{
            marginTop: 12,
            background: '#e65100',
            color: '#fff',
            border: 'none',
            borderRadius: 8,
            padding: '8px 16px',
            fontWeight: 'bold',
            cursor: 'pointer',
            transition: 'background 0.3s',
            width: '100%'
          }}
          onMouseOver={e => {
            e.currentTarget.style.background = '#d84315';
          }}
          onMouseOut={e => {
            e.currentTarget.style.background = '#e65100';
          }}
        >
          Agregar al carrito
        </button>
      )}
      {eliminarProducto && (
        <button
          onClick={() => eliminarProducto(producto.id)}
          style={{
            marginTop: 8,
            background: '#d32f2f',
            color: '#fff',
            border: 'none',
            borderRadius: 8,
            padding: '8px 16px',
            fontWeight: 'bold',
            cursor: 'pointer',
            transition: 'background 0.3s',
            width: '100%'
          }}
          onMouseOver={e => {
            e.currentTarget.style.background = '#b71c1c';
          }}
          onMouseOut={e => {
            e.currentTarget.style.background = '#d32f2f';
          }}
        >
          Eliminar
        </button>
      )}
      {editarProducto && (
        <button
          onClick={() => editarProducto(producto)}
          style={{
            marginTop: 8,
            background: '#1976d2',
            color: '#fff',
            border: 'none',
            borderRadius: 8,
            padding: '8px 16px',
            fontWeight: 'bold',
            cursor: 'pointer',
            width: '100%'
          }}
        >
          Editar
        </button>
      )}
    </div>
  );
};

export default ProductoCard;