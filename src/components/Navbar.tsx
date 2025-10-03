import { Navbar as BSNavbar, Container, Nav, Button } from 'react-bootstrap';
import { useAuth } from '../hooks/useAuth';

export const Navbar = () => {
  const { usuario, signOut } = useAuth();

  const handleSignOut = async () => {
    try {
      await signOut();
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  return (
    <BSNavbar bg="black" variant="dark" expand="lg" className="mb-4">
      <Container>
        <img src="/img/loguito-insano.png" alt="" width={200} height={200} />
        <BSNavbar.Brand href="/"> SENA Bici</BSNavbar.Brand>
        <BSNavbar.Toggle aria-controls="basic-navbar-nav" />
        <BSNavbar.Collapse id="basic-navbar-nav">
          <Nav className="ms-auto align-items-center">
            {usuario && (
              <>
                <Nav.Item className="text-light me-3">
                  {usuario.nombre} ({usuario.rol})
                </Nav.Item>
                <Button variant="outline-light" size="sm" onClick={handleSignOut}>
                  Cerrar Sesión
                </Button>
              </>
            )}
          </Nav>
        </BSNavbar.Collapse>
      </Container>
    </BSNavbar>
  );
};