import { Card, Button, Badge } from 'react-bootstrap';
import { Bicicleta } from '../types/db';

interface BikeCardProps {
  bike: Bicicleta;
  onRent?: (bike: Bicicleta) => void;
  onEdit?: (bike: Bicicleta) => void;
  onDelete?: (bikeId: string) => void;
  isAdmin?: boolean;
}



export const BikeCard = ({ bike, onRent, onEdit, onDelete, isAdmin }: BikeCardProps) => {
  const isAvailable = bike.estado === 'disponible';

  return (
    <Card className={`h-100 ${!isAvailable ? 'border-danger' : ''}`}>
      {bike.imagen_url && (
        <Card.Img 
          variant="top" 
         src={bike.imagen_url || '/placeholder-bike.png'}
          style={{ height: '180px', objectFit: 'cover' }} 
        />
      )}
      
      <Card.Body>
        <Card.Title className="d-flex justify-content-between align-items-center">
          <span>{bike.marca || 'Sin marca'}</span>
          <Badge bg={isAvailable ? 'success' : 'danger'}>
            {isAvailable ? 'Disponible' : 'No disponible'}
          </Badge>
        </Card.Title>
        
        <Card.Text>
          <strong>Color:</strong> {bike.color || 'N/A'}<br />
          <strong>Precio:</strong> ${bike.precio_alquiler || 0}/día
        </Card.Text>

        <div className="d-flex gap-2">
          {isAdmin ? (
            <>
              <Button
                variant="warning"
                size="sm"
                onClick={() => onEdit?.(bike)}
                className="flex-grow-1"
              >
                Editar
              </Button>
              <Button
                variant="danger"
                size="sm"
                onClick={() => onDelete?.(bike.id)}
              >
                Eliminar
              </Button>
            </>
          ) : (
            onRent && isAvailable && (
              <Button
                variant="primary"
                onClick={() => onRent(bike)}
                className="w-100"
              >
                Alquilar
              </Button>
            )
          )}
        </div>
      </Card.Body>
    </Card>
  );
};
