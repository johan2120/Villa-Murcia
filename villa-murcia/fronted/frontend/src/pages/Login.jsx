import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import API from '../api/axios';
import './Login.css'; 

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [mensaje, setMensaje] = useState('');
  const navigate = useNavigate();

 const handleLogin = async (e) => {
  e.preventDefault();
  try {
    const res = await API.post('/auth/login', { email, password });
    localStorage.setItem('token', res.data.token);
    localStorage.setItem('rol', res.data.usuario.rol); 
    setMensaje('Login exitoso');
    localStorage.setItem('token', res.data.token);
  localStorage.setItem('email', res.data.usuario.email); // Guarda el email
  const { usuario } = res.data;
  localStorage.setItem("usuario", JSON.stringify(usuario)); // usuario debe tener el campo id

   
    if (res.data.usuario.rol === 'admin' || res.data.usuario.rol === 'trabajador') {
      navigate('/admin'); // Ruta del panel de empleado/admin
    } else {
      navigate('/menu'); // Ruta del cliente
    }
  } catch {
    setMensaje('Credenciales inválidas');
  }
};

  return (
    <div className="login-container">
      {/* Fondo animado glassmorphism con bolitas */}
      <div className="glass-bg">
        <div className="glass-ball ball1"></div>
        <div className="glass-ball ball2"></div>
        <div className="glass-ball ball3"></div>
      </div>
      <div className="login-box">
        <h2 className="login-title">Iniciar Sesión</h2>
        <form onSubmit={handleLogin} className="login-form">
          <input
            type="email"
            placeholder="Correo"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <input
            type="password"
            placeholder="Contraseña"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <button type="submit" className="login-button">
            Ingresar
          </button>
        </form>
        {mensaje && <p className="login-message">{mensaje}</p>}
        <div className="login-link">
          <Link to="/register">Regístrate aquí</Link>
        </div>
      </div>
    </div>
  );
}

export default Login;

