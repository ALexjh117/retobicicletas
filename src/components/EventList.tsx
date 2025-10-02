import { useState, useEffect, useCallback } from 'react';
import { Card, Button, Badge, Row, Col, Spinner, Alert } from 'react-bootstrap';
import { Evento } from '../types/db';
import { getUpcomingEvents, joinEvent, isUserJoined } from '../services/events';
import { useAuth } from '../hooks/useAuth';
import { useRealtimeEvents } from '../hooks/useRealtime';

interface EventListProps {
  onEdit?: (evento: Evento) => void;
  onDelete?: (eventoId: string) => void;
  isAdmin?: boolean;
}

export const EventList = ({ onEdit, onDelete, isAdmin }: EventListProps) => {
  const { usuario } = useAuth();
  const [eventos, setEventos] = useState<Evento[]>([]);
  const [joinedEvents, setJoinedEvents] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [joiningEvent, setJoiningEvent] = useState<string | null>(null);
  const [error, setError] = useState('');

  const loadEventos = useCallback(async () => {
    try {
      setError('');
      const data = await getUpcomingEvents();
      setEventos(data);

      if (usuario && !isAdmin) {
        const joined = new Set<string>();
        for (const evento of data) {
          const isJoined = await isUserJoined(usuario.id, evento.id);
          if (isJoined) joined.add(evento.id);
        }
        setJoinedEvents(joined);
      }
    } catch (err: any) {
      setError(err.message || 'Error al cargar eventos');
    } finally {
      setLoading(false);
    }
  }, [usuario, isAdmin]);

  useEffect(() => {
    loadEventos();
  }, [loadEventos]);

  useRealtimeEvents(loadEventos);

  const handleJoin = async (eventoId: string) => {
    if (!usuario) return;

    setJoiningEvent(eventoId);
    setError('');

    try {
      await joinEvent(usuario.id, eventoId);
      setJoinedEvents(prev => new Set(prev).add(eventoId));
    } catch (err: any) {
      setError(err.message || 'Error al inscribirse');
    } finally {
      setJoiningEvent(null);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-5">
        <Spinner animation="border" />
      </div>
    );
  }

  if (error) {
    return <Alert variant="danger">{error}</Alert>;
  }

  if (eventos.length === 0) {
    return <Alert variant="info">No hay eventos próximos.</Alert>;
  }

  return (
    <Row xs={1} md={2} className="g-4">
      {eventos.map((evento) => {
        const isJoined = joinedEvents.has(evento.id);
        const fechaInicio = new Date(evento.fecha_inicio!);
        const fechaFin = new Date(evento.fecha_fin!);

        return (
          <Col key={evento.id}>
            <Card className="h-100">
              <Card.Body>
                <Card.Title className="d-flex justify-content-between align-items-start">
                  <span>{evento.titulo}</span>
                  {isJoined && <Badge bg="success">Inscrito</Badge>}
                </Card.Title>
                
                <Card.Text>
                  {evento.descripcion}
                </Card.Text>

                <div className="mb-3">
                  <small className="text-muted">
                    <strong>Inicio:</strong> {fechaInicio.toLocaleString('es-CO')}<br />
                    <strong>Fin:</strong> {fechaFin.toLocaleString('es-CO')}<br />
                    {evento.regional && (
                      <>
                        <strong>Regional:</strong> {evento.regional.nombre}
                      </>
                    )}
                  </small>
                </div>

                <div className="d-flex gap-2">
                  {isAdmin ? (
                    <>
                      <Button
                        variant="warning"
                        size="sm"
                        onClick={() => onEdit && onEdit(evento)}
                        className="flex-grow-1"
                      >
                        Editar
                      </Button>
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={() => onDelete && onDelete(evento.id)}
                      >
                        Eliminar
                      </Button>
                    </>
                  ) : (
                    <Button
                      variant={isJoined ? 'secondary' : 'primary'}
                      onClick={() => !isJoined && handleJoin(evento.id)}
                      disabled={isJoined || joiningEvent === evento.id}
                      className="w-100"
                    >
                      {joiningEvent === evento.id
                        ? 'Inscribiendo...'
                        : isJoined
                        ? 'Ya inscrito'
                        : 'Inscribirse'}
                    </Button>
                  )}
                </div>
              </Card.Body>
            </Card>
          </Col>
        );
      })}
    </Row>
  );
};