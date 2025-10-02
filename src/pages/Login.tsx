import { useState } from 'react';
import { Container, Row, Col } from 'react-bootstrap';
import { AuthForm } from '../components/AuthForm';

export default function Login() {
  const [mode, setMode] = useState<'login' | 'register'>('login');

  return (
    <Container className="py-5">
      <Row className="justify-content-center">
        <Col md={6} lg={5}>
          <div className="text-center mb-4">
            <h1>🚴 SENA Bici</h1>
            <p className="text-muted">Sistema de Alquiler de Bicicletas</p>
          </div>
          <AuthForm
            mode={mode}
            onToggleMode={() => setMode(mode === 'login' ? 'register' : 'login')}
          />
        </Col>
      </Row>
    </Container>
  );
}