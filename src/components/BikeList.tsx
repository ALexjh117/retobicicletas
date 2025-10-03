import { useState, useEffect, useCallback } from 'react';
import { Row, Col, Spinner, Alert } from 'react-bootstrap';
import { BikeCard } from './BikeCard';
import { Bicicleta } from '../types/db';
import { getAvailableBikes, getBikes } from '../services/bikes';
import { useRealtimeBikes } from '../hooks/useRealtime';

interface BikeListProps {
  onRent?: (bike: Bicicleta) => void;
  onEdit?: (bike: Bicicleta) => void;
  onDelete?: (bikeId: string) => void;
  isAdmin?: boolean;
  availableOnly?: boolean;
}

export const BikeList = ({ onRent, onEdit, onDelete, isAdmin, availableOnly = false }: BikeListProps) => {
  const [bikes, setBikes] = useState<Bicicleta[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadBikes = useCallback(async () => {
    try {
      setError('');
      const data = availableOnly ? await getAvailableBikes() : await getBikes();
      setBikes(data);
    } catch (err :any) {
      setError(err.message || 'Error al cargar bicicletas');
    } finally {
      setLoading(false);
    }
  }, [availableOnly]);

  useEffect(() => {
    loadBikes();
  }, [loadBikes]);

  useRealtimeBikes(loadBikes);

  if (loading) {
    return (
      <div className="text-center py-5">
        <Spinner animation="border" role="status">
          <span className="visually-hidden">Cargando...</span>
        </Spinner>
      </div>
    );
  }

  if (error) {
    return <Alert variant="danger">{error}</Alert>;
  }

  if (bikes.length === 0) {
    return (
      <Alert variant="info">
        {availableOnly
          ? 'No hay bicicletas disponibles en este momento.'
          : 'No hay bicicletas registradas.'}
      </Alert>
    );
  }

  return (
    <Row xs={1} md={2} lg={3} xl={4} className="g-4">
      {bikes.map((bike) => (
        <Col key={bike.id}>
          <BikeCard
            bike={bike}
            onRent={onRent}
            onEdit={onEdit}
            onDelete={onDelete}
            isAdmin={isAdmin}
          />
        </Col>
      ))}
    </Row>
  );
};