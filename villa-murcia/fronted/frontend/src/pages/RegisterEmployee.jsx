import React, { useState } from 'react';
import axios from '../api/axios';
import { useNavigate } from 'react-router-dom';
import './Register.css';

const RegisterEmployee = () => {
  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [codigoAcceso, setCodigoAcceso] = useState('');
  const [errorCodigo, setErrorCodigo] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (codigoAcceso !== 'EMPLEADO2025') {
      setErrorCodigo('Código de acceso incorrecto');
      return;
    }
    setErrorCodigo('');
    try {
      await axios.post('/usuarios/register-employee', { nombre, email, password });
      alert('Empleado registrado correctamente');
      navigate('/login');
    } catch (error) {
      alert('Error al registrar empleado: ' + (error.response?.data?.message || error.message));
    }
  };

  return (
    <div className="register-container">
      <div className="register-box">
        <h2>Registro Empleado</h2>
        <form onSubmit={handleSubmit}>
          <input
            type="text"
            placeholder="Nombre"
            value={nombre}
            onChange={e => setNombre(e.target.value)}
            required
          />
          <input
            type="email"
            placeholder="Correo"
            value={email}
            onChange={e => setEmail(e.target.value)}
            required
          />
          <input
            type="password"
            placeholder="Contraseña"
            value={password}
            onChange={e => setPassword(e.target.value)}
            required
          />
          <input
            type="text"
            placeholder="Código de acceso"
            value={codigoAcceso}
            onChange={e => setCodigoAcceso(e.target.value)}
            required
          />
          {errorCodigo && <div style={{ color: 'red', marginBottom: '10px' }}>{errorCodigo}</div>}
          <button type="submit" className="register-button">Registrar Empleado</button>
        </form>
        <div className="link">
          ¿Ya tienes cuenta? <a href="#" onClick={() => navigate('/login')}>Inicia sesión aquí</a>
        </div>
      </div>
    </div>
  );
};

export default RegisterEmployee;