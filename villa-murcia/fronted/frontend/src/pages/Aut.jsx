import { useState } from 'react';


function Aut() {
  const [showLogin, setShowLogin] = useState(true);

  return (
    <div style={{ maxWidth: 400, margin: 'auto', padding: 20, border: '1px solid #ccc', borderRadius: 8 }}>
      {showLogin ? (
        <>
          <Login />
          <p>
            ¿No tienes cuenta?{' '}
            <button style={{ color: 'blue', background: 'none', border: 'none', cursor: 'pointer' }} onClick={() => setShowLogin(false)}>
              Regístrate aquí
            </button>
          </p>
        </>
      ) : (
        <>
          <Register />
          <p>
            ¿Ya tienes cuenta?{' '}
            <button style={{ color: 'blue', background: 'none', border: 'none', cursor: 'pointer' }} onClick={() => setShowLogin(true)}>
              Inicia sesión
            </button>
          </p>
        </>
      )}
    </div>
  );
}

export default Aut;
