import { useEffect, useState, useCallback } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import { Card, Spinner, Alert } from 'react-bootstrap';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { getRentedBikesWithLocation } from '../services/stats';
import { useRealtimeRentals, useRealtimeRoutes } from '../hooks/useRealtime';

// Fix para los iconos de Leaflet
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

interface RentedBike {
  id: string;
  bicicleta: {
    marca: string;
    color: string;
  };
  usuario: {
    nombre: string;
  };
  fecha_inicio: string;
  ubicacion_inicio_lat: number | null;
  ubicacion_inicio_lng: number | null;
}

export const MapView = () => {
  const [rentedBikes, setRentedBikes] = useState<RentedBike[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Coordenadas de Popayán como fallback
  const defaultPosition: [number, number] = [2.4419, -76.6063];

  const loadRentedBikes = useCallback(async () => {
    try {
      setError('');
      const data = await getRentedBikesWithLocation();
      setRentedBikes(data as RentedBike[]);
    } catch (err: any) {
      setError(err.message || 'Error al cargar bicicletas alquiladas');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRentedBikes();
  }, [loadRentedBikes]);

  useRealtimeRentals(loadRentedBikes);
  useRealtimeRoutes(loadRentedBikes);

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

  // Centrar el mapa en la primera bicicleta alquilada si existe
  const mapCenter: [number, number] =
    rentedBikes.length &&
    rentedBikes[0].ubicacion_inicio_lat &&
    rentedBikes[0].ubicacion_inicio_lng
      ? [
          Number(rentedBikes[0].ubicacion_inicio_lat),
          Number(rentedBikes[0].ubicacion_inicio_lng),
        ]
      : defaultPosition;

  return (
    <Card>
      <Card.Header>
        <h5 className="mb-0">Mapa de Bicicletas Alquiladas</h5>
      </Card.Header>
      <Card.Body className="p-0">
        <div style={{ height: '500px', width: '100%' }}>
          <MapContainer center={mapCenter} zoom={13} style={{ height: '100%', width: '100%' }}>
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            {rentedBikes.map((rental) => {
              if (rental.ubicacion_inicio_lat == null || rental.ubicacion_inicio_lng == null) return null;

              const position: [number, number] = [
                Number(rental.ubicacion_inicio_lat),
                Number(rental.ubicacion_inicio_lng),
              ];

              return (
                <Marker key={rental.id} position={position}>
                  <Popup>
                    <div>
                      <strong>{rental.bicicleta.marca}</strong>
                      <br />
                      Color: {rental.bicicleta.color}
                      <br />
                      Usuario: {rental.usuario.nombre}
                      <br />
                      Desde: {new Date(rental.fecha_inicio).toLocaleString('es-CO')}
                    </div>
                  </Popup>
                </Marker>
              );
            })}
          </MapContainer>
        </div>

        {rentedBikes.length === 0 && (
          <Alert variant="info" className="m-3">
            No hay bicicletas alquiladas en este momento.
          </Alert>
        )}
      </Card.Body>
    </Card>
  );
};
