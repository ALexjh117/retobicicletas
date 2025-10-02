import { useState, useEffect } from 'react';
import { Modal, Form, Button, Alert } from 'react-bootstrap';
import { Evento, Regional } from '../types/db';
import { createEvent, updateEvent } from '../services/events';
import { supabase } from '../services/supabaseClient';

interface EventFormProps {
  show: boolean;
  onHide: () => void;
  evento?: Evento | null;
  onSuccess: () => void;
}

export const EventForm = ({ show, onHide, evento, onSuccess }: EventFormProps) => {
  const [titulo, setTitulo] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [fechaInicio, setFechaInicio] = useState('');
  const [fechaFin, setFechaFin] = useState('');
  const [regionalId, setRegionalId] = useState('');
  const [regionales, setRegionales] = useState<Regional[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    loadRegionales();
  }, []);

  useEffect(() => {
    if (evento) {
      setTitulo(evento.titulo || '');
      setDescripcion(evento.descripcion || '');
      setFechaInicio(evento.fecha_inicio ? evento.fecha_inicio.slice(0, 16) : '');
      setFechaFin(evento.fecha_fin ? evento.fecha_fin.slice(0, 16) : '');
      setRegionalId(evento.regional_id || '');
    } else {
      resetForm();
    }
  }, [evento]);

  const loadRegionales = async () => {
    const { data } = await supabase.from('regional').select('*');
    if (data) setRegionales(data);
  };

  const resetForm = () => {
    setTitulo('');
    setDescripcion('');
    setFechaInicio('');
    setFechaFin('');
    setRegionalId('');
    setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const eventoData = {
        titulo,
        descripcion,
        fecha_inicio: new Date(fechaInicio).toISOString(),
        fecha_fin: new Date(fechaFin).toISOString(),
        regional_id: regionalId || null
      };

      if (evento) {
        await updateEvent(evento.id, eventoData);
      } else {
        await createEvent(eventoData as Omit<Evento, 'id'>);
      }

      onSuccess();
      onHide();
      resetForm();
    } catch (err: any) {
      setError(err.message || 'Error al guardar el evento');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal show={show} onHide={onHide} size="lg">
      <Modal.Header closeButton>
        <Modal.Title>{evento ? 'Editar Evento' : 'Crear Evento'}</Modal.Title>
      </Modal.Header>
      <Form onSubmit={handleSubmit}>
        <Modal.Body>
          {error && <Alert variant="danger">{error}</Alert>}

          <Form.Group className="mb-3">
            <Form.Label>Título</Form.Label>
            <Form.Control
              type="text"
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              required
            />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Descripción</Form.Label>
            <Form.Control
              as="textarea"
              rows={3}
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              required
            />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Regional</Form.Label>
            <Form.Select
              value={regionalId}
              onChange={(e) => setRegionalId(e.target.value)}
            >
              <option value="">Seleccionar regional</option>
              {regionales.map(r => (
                <option key={r.id} value={r.id}>{r.nombre}</option>
              ))}
            </Form.Select>
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Fecha y Hora de Inicio</Form.Label>
            <Form.Control
              type="datetime-local"
              value={fechaInicio}
              onChange={(e) => setFechaInicio(e.target.value)}
              required
            />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Fecha y Hora de Fin</Form.Label>
            <Form.Control
              type="datetime-local"
              value={fechaFin}
              onChange={(e) => setFechaFin(e.target.value)}
              required
            />
          </Form.Group>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={onHide}>
            Cancelar
          </Button>
          <Button variant="primary" type="submit" disabled={loading}>
            {loading ? 'Guardando...' : 'Guardar'}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
};