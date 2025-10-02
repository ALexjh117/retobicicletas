import { useAuth } from './hooks/useAuth';
import Login from './pages/Login';
import UserDashboard from './pages/UserDashboard';
import AdminDashboard from './pages/AdminDashboard';
import { Spinner, Container } from 'react-bootstrap';

function App() {
  const { usuario, loading } = useAuth();

  if (loading) {
    return (
      <Container className="d-flex justify-content-center align-items-center" style={{ minHeight: '100vh' }}>
        <Spinner animation="border" role="status">
          <span className="visually-hidden">Cargando...</span>
        </Spinner>
      </Container>
    );
  }

  if (!usuario) {
    return <Login />;
  }

  if (usuario.rol === 'administrador') {
    return <AdminDashboard />;
  }

  return <UserDashboard />;
}

export default App;