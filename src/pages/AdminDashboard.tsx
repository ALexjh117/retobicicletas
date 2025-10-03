import { useState, useEffect } from 'react';
import { Container, Tabs, Tab, Button, Modal, Form, Alert, Table, Card } from 'react-bootstrap';
import { Navbar } from '../components/Navbar';
import { BikeList } from '../components/BikeList';
import { EventList } from '../components/EventList';
import { EventForm } from '../components/EventForm';
import { MapView } from '../components/MapView';
import { Bicicleta, Evento, GananciasMensuales } from '../types/db';
import { createBike, updateBike, deleteBike } from '../services/bikes';
import { uploadBicicletaImage } from '../services/storage';
import { deleteEvent } from '../services/events';
import { getMonthlyEarnings, getTotalEarnings } from '../services/stats';

export default function AdminDashboard() {
  const [showBikeModal, setShowBikeModal] = useState(false);
  const [showEventModal, setShowEventModal] = useState(false);
  const [editingBike, setEditingBike] = useState<Bicicleta | null>(null);
  const [editingEvent, setEditingEvent] = useState<Evento | null>(null);
  const [earnings, setEarnings] = useState<GananciasMensuales[]>([]);
  const [totalEarnings, setTotalEarnings] = useState(0);
  const [error, setError] = useState('');
  const [file, setFile] = useState<File | null>(null);
const [bikeFile, setBikeFile] = useState<File | null>(null);

  const [refreshKey, setRefreshKey] = useState(0);

  // Form states
  const [marca, setMarca] = useState('');
  const [color, setColor] = useState('');
  const [precioAlquiler, setPrecioAlquiler] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadEarnings();
  }, []);

  const loadEarnings = async () => {
    try {
      const [monthly, total] = await Promise.all([
        getMonthlyEarnings(),
        getTotalEarnings()
      ]);
      setEarnings(monthly);
      setTotalEarnings(total);
    } catch (err: any) {
      console.error('Error loading earnings:', err);
    }
  };
const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
  if (e.target.files && e.target.files[0]) {
    setFile(e.target.files[0]);
  }
};

  const handleEditBike = (bike: Bicicleta) => {
    setEditingBike(bike);
    setMarca(bike.marca || '');
    setColor(bike.color || '');
    setPrecioAlquiler(String(bike.precio_alquiler || ''));
    setShowBikeModal(true);
  };

  const handleNewBike = () => {
    setEditingBike(null);
    setMarca('');
    setColor('');
    setPrecioAlquiler('');
    setShowBikeModal(true);
  };

 const handleSaveBike = async (e: React.FormEvent) => {
  e.preventDefault();
  setSaving(true);
  setError('');

  try {
    let imageUrl: string | null = editingBike?.imagen_url || null;

    // Si hay archivo seleccionado
    if (file) {
      // Si es bici nueva, generamos un id temporal
      const bikeId = editingBike?.id || `${Date.now()}`;
      imageUrl = await uploadBicicletaImage(file, bikeId);
    }

    const bikeData = {
      marca,
      color,
      estado: 'disponible' as const,
      precio_alquiler: Number(precioAlquiler),
      imagen_url: imageUrl,
    };

    if (editingBike) {
      await updateBike(editingBike.id, bikeData);
    } else {
      await createBike(bikeData);
    }

    setShowBikeModal(false);
    setFile(null);
    setRefreshKey(prev => prev + 1);
  } catch (err: any) {
    setError(err.message || 'Error al guardar la bicicleta');
  } finally {
    setSaving(false);
  }
};



  const handleDeleteBike = async (bikeId: string) => {
    if (!confirm('¿Estás seguro de eliminar esta bicicleta?')) return;

    try {
      await deleteBike(bikeId);
      setRefreshKey(prev => prev + 1);
    } catch (err: any) {
      alert(err.message || 'Error al eliminar la bicicleta');
    }
  };

  const handleDeleteEvent = async (eventoId: string) => {
    if (!confirm('¿Estás seguro de eliminar este evento?')) return;

    try {
      await deleteEvent(eventoId);
      setRefreshKey(prev => prev + 1);
    } catch (err: any) {
      alert(err.message || 'Error al eliminar el evento');
    }
  };

  return (
    <>
      <Navbar />
      <Container className="py-4">
        <h2 className="mb-4">Panel de Administración</h2>

        <Tabs defaultActiveKey="bikes" className="mb-3">
          <Tab eventKey="bikes" title="Gestión de Bicicletas">
            <Button variant="success" className="mb-3" onClick={handleNewBike}>
              + Nueva Bicicleta
            </Button>
            <BikeList
              key={refreshKey}
              onEdit={handleEditBike}
              onDelete={handleDeleteBike}
              isAdmin
            />
          </Tab>

          <Tab eventKey="events" title="Gestión de Eventos">
            <Button
              variant="success"
              className="mb-3"
              onClick={() => {
                setEditingEvent(null);
                setShowEventModal(true);
              }}
            >
              + Nuevo Evento
            </Button>
            <EventList
              key={refreshKey}
              onEdit={(evento) => {
                setEditingEvent(evento);
                setShowEventModal(true);
              }}
              onDelete={handleDeleteEvent}
              isAdmin
            />
          </Tab>

          <Tab eventKey="map" title="Mapa en Tiempo Real">
            <MapView />
          </Tab>

          <Tab eventKey="earnings" title="Ganancias Mensuales">
            <Card className="mb-4">
              <Card.Body>
                <h4>Total Acumulado: ${totalEarnings.toFixed(2)}</h4>
              </Card.Body>
            </Card>

            {earnings.length > 0 ? (
              <Table striped bordered hover>
                <thead>
                  <tr>
                    <th>Mes</th>
                    <th>Total</th>
                  </tr>
                </thead>
                <tbody>
                  {earnings.map((earning, index) => (
                    <tr key={index}>
                      <td>{earning.mes}</td>
                      <td>${earning.total.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            ) : (
              <Alert variant="info">No hay datos de ganancias aún.</Alert>
            )}
          </Tab>
        </Tabs>
      </Container>

      <Modal show={showBikeModal} onHide={() => setShowBikeModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>
            {editingBike ? 'Editar Bicicleta' : 'Nueva Bicicleta'}
          </Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSaveBike}>
          <Modal.Body>
            {error && <Alert variant="danger">{error}</Alert>}

            <Form.Group className="mb-3">
              <Form.Label>Marca</Form.Label>
              <Form.Control
                type="text"
                value={marca}
                onChange={(e) => setMarca(e.target.value)}
                required
              />
            </Form.Group>
            <Form.Group className="mb-3">
  <Form.Label>Imagen</Form.Label>
  <Form.Control
    type="file"
    accept="image/*"
    onChange={handleFileChange}
  />
</Form.Group>


            <Form.Group className="mb-3">
              <Form.Label>Color</Form.Label>
              <Form.Control
                type="text"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                required
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Precio de Alquiler</Form.Label>
              <Form.Control
                type="number"
                step="0.01"
                value={precioAlquiler}
                onChange={(e) => setPrecioAlquiler(e.target.value)}
                required
              />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowBikeModal(false)}>
              Cancelar
            </Button>
            <Button variant="primary" type="submit" disabled={saving}>
              {saving ? 'Guardando...' : 'Guardar'}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>

      <EventForm
        show={showEventModal}
        onHide={() => setShowEventModal(false)}
        evento={editingEvent}
        onSuccess={() => {
          setRefreshKey(prev => prev + 1);
          loadEarnings();
        }}
      />
    </>
  );
}