import { useState, useEffect, useCallback } from 'react';
import { Card, Button, Alert, Badge } from 'react-bootstrap';
import { AlquilerActivo } from '../types/db';
import { getActiveRental, returnBike } from '../services/rentals';
import { useAuth } from '../hooks/useAuth';
import { useRealtimeRentals } from '../hooks/useRealtime';

export const LeasePanel = () => {
  const { usuario } = useAuth();
  const [rental, setRental] = useState<AlquilerActivo | null>(null);
  const [loading, setLoading] = useState(true);
  const [returning, setReturning] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadRental = useCallback(async () => {
    if (!usuario) return;
    
    try {
      setError('');
      const data = await getActiveRental(usuario.id);
      setRental(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [usuario]);

  useEffect(() => {
    loadRental();
  }, [loadRental]);

  useRealtimeRentals(loadRental);

  const handleReturn = async () => {
    if (!rental || !usuario) return;

    setReturning(true);
    setError('');
    setSuccess('');

    try {
      const returned = await returnBike(rental.id, usuario.estrato || 3);
      setSuccess(`Bicicleta devuelta. Total a pagar: $${returned.valor_total}`);
      setRental(null);
    } catch (err: any) {
      setError(err.message || 'Error al devolver la bicicleta');
    } finally {
      setReturning(false);
    }
  };

  const calcularDescuento = (estrato: number) => {
    if (estrato >= 1 && estrato <= 2) return '10%';
    if (estrato >= 3 && estrato <= 4) return '5%';
    return '0%';
  };

  if (loading) return null;

  if (!rental) {
    return (
      <>
        {success && <Alert variant="success" dismissible onClose={() => setSuccess('')}>{success}</Alert>}
        {error && <Alert variant="danger" dismissible onClose={() => setError('')}>{error}</Alert>}
      </>
    );
  }

  const tiempoTranscurrido = Math.floor(
    (Date.now() - new Date(rental.fecha_inicio!).getTime()) / 1000 / 60
  );

  return (
    <Card className="mb-4 border-primary">
      <Card.Header className="bg-primary text-white">
        <h5 className="mb-0">Alquiler Activo</h5>
      </Card.Header>
      <Card.Body>
        {error && <Alert variant="danger">{error}</Alert>}
        {success && <Alert variant="success">{success}</Alert>}

        <div className="mb-3">
          <strong>Bicicleta:</strong> {rental.bicicleta.marca} ({rental.bicicleta.color})<br />
          <strong>Precio base:</strong> ${rental.precio_base}<br />
          <strong>Descuento (Estrato {usuario?.estrato}):</strong>{' '}
          <Badge bg="info">{calcularDescuento(usuario?.estrato || 3)}</Badge><br />
          <strong>Tiempo transcurrido:</strong> {tiempoTranscurrido} minutos
        </div>

        <Button
          variant="danger"
          onClick={handleReturn}
          disabled={returning}
          className="w-100"
        >
          {returning ? 'Devolviendo...' : 'Devolver Bicicleta'}
        </Button>
      </Card.Body>
    </Card>
  );
};