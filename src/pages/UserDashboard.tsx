import { useState } from 'react';
import { Container, Tabs, Tab, Modal, Alert } from 'react-bootstrap';
import { Navbar } from '../components/Navbar';
import { BikeList } from '../components/BikeList';
import { LeasePanel } from '../components/LeasePanel';
import { EventList } from '../components/EventList';
import { Bicicleta } from '../types/db';
import { rentBike } from '../services/rentals';
import { useAuth } from '../hooks/useAuth';

export default function UserDashboard() {
  const { usuario } = useAuth();
  const [showRentModal, setShowRentModal] = useState(false);
  const [selectedBike, setSelectedBike] = useState<Bicicleta | null>(null);
  const [renting, setRenting] = useState(false);
  const [error, setError] = useState('');

  const handleRentClick = (bike: Bicicleta) => {
    setSelectedBike(bike);
    setShowRentModal(true);
    setError('');
  };

 const handleConfirmRent = async () => {
  if (!selectedBike || !usuario) return;

  setRenting(true);
  setError('');

  if (!navigator.geolocation) {
    setError('Tu navegador no soporta geolocalización.');
    setRenting(false);
    return;
  }

  navigator.geolocation.getCurrentPosition(
    async (position) => {
      const lat = position.coords.latitude;
      const lng = position.coords.longitude;

      try {
        await rentBike(
          usuario.id,
          selectedBike.id,
          selectedBike.precio_alquiler || 0,
          usuario.estrato || 3,
          lat,
          lng
        );
        setShowRentModal(false);
        setSelectedBike(null);
      } catch (err: any) {
        setError(err.message || 'Error al alquilar la bicicleta');
      } finally {
        setRenting(false);
      }
    },
    (err) => {
      console.error(err);
      setError('No se pudo obtener tu ubicación.');
      setRenting(false);
    },
    { enableHighAccuracy: true }
  );
};

  return (
    <>
      <Navbar />
      <Container className="py-7">
        <h2 className="mb-4">Panel de Usuario</h2>
        
        <LeasePanel />

        <Tabs defaultActiveKey="bikes" className="mb-3">
          <Tab eventKey="bikes" title="Bicicletas Disponibles">
            <BikeList onRent={handleRentClick} availableOnly />
          </Tab>
          
          <Tab eventKey="events" title="Eventos de Ciclopaseo">
            <EventList />
          </Tab>
        </Tabs>
      </Container>

      <Modal show={showRentModal} onHide={() => setShowRentModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Confirmar Alquiler</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {error && <Alert variant="danger">{error}</Alert>}
          
          {selectedBike && (
            <>
              <p>¿Deseas alquilar esta bicicleta?</p>
              <ul>
                <li><strong>Marca:</strong> {selectedBike.marca}</li>
                <li><strong>Color:</strong> {selectedBike.color}</li>
                <li><strong>Precio base:</strong> ${selectedBike.precio_alquiler}</li>
                <li><strong>Tu descuento (Estrato {usuario?.estrato}):</strong>{' '}
                  {usuario?.estrato && usuario.estrato <= 2 ? '10%' : 
                   usuario?.estrato && usuario.estrato <= 4 ? '5%' : '0%'}
                </li>
              </ul>
            </>
          )}
        </Modal.Body>
        <Modal.Footer>
          <button
            className="btn btn-secondary"
            onClick={() => setShowRentModal(false)}
          >
            Cancelar
          </button>
          <button
            className="btn btn-primary"
            onClick={handleConfirmRent}
            disabled={renting}
          >
            {renting ? 'Alquilando...' : 'Confirmar Alquiler'}
          </button>
        </Modal.Footer>
      </Modal>
    </>
  );
}