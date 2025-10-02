import { useState } from 'react';
import { Form, Button, Alert, Card } from 'react-bootstrap';
import { useAuth } from '../hooks/useAuth';

interface AuthFormProps {
  mode: 'login' | 'register';
  onToggleMode: () => void;
}

export const AuthForm = ({ mode, onToggleMode }: AuthFormProps) => {
  const { signIn, signUp } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [nombre, setNombre] = useState('');
  const [estrato, setEstrato] = useState(3);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (mode === 'login') {
        await signIn(email, password);
      } else {
        await signUp(email, password, nombre, estrato);
      }
    } catch (err: any) {
      setError(err.message || 'Error en la autenticación');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <Card.Body>
        <Card.Title className="text-center mb-4">
          {mode === 'login' ? 'Iniciar Sesión' : 'Registro'}
        </Card.Title>

        {error && <Alert variant="danger">{error}</Alert>}

        <Form onSubmit={handleSubmit}>
          {mode === 'register' && (
            <Form.Group className="mb-3">
              <Form.Label>Nombre</Form.Label>
              <Form.Control
                type="text"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                required
                placeholder="Ingrese su nombre"
              />
            </Form.Group>
          )}

          <Form.Group className="mb-3">
            <Form.Label>Email</Form.Label>
            <Form.Control
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="ejemplo@email.com"
            />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Contraseña</Form.Label>
            <Form.Control
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="Mínimo 6 caracteres"
              minLength={6}
            />
          </Form.Group>

          {mode === 'register' && (
            <Form.Group className="mb-3">
              <Form.Label>Estrato Socioeconómico</Form.Label>
              <Form.Select
                value={estrato}
                onChange={(e) => setEstrato(Number(e.target.value))}
              >
                <option value={1}>Estrato 1 (Descuento 10%)</option>
                <option value={2}>Estrato 2 (Descuento 10%)</option>
                <option value={3}>Estrato 3 (Descuento 5%)</option>
                <option value={4}>Estrato 4 (Descuento 5%)</option>
                <option value={5}>Estrato 5 (Sin descuento)</option>
                <option value={6}>Estrato 6 (Sin descuento)</option>
              </Form.Select>
            </Form.Group>
          )}

          <Button
            variant="primary"
            type="submit"
            className="w-100 mb-3"
            disabled={loading}
          >
            {loading ? 'Cargando...' : mode === 'login' ? 'Ingresar' : 'Registrarse'}
          </Button>

          <div className="text-center">
            <Button variant="link" onClick={onToggleMode}>
              {mode === 'login'
                ? '¿No tienes cuenta? Regístrate'
                : '¿Ya tienes cuenta? Inicia sesión'}
            </Button>
          </div>
        </Form>
      </Card.Body>
    </Card>
  );
};