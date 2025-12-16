import React, { useState, useEffect } from 'react';
import { Card, Container, Row, Col, Form, Button, Spinner, Alert } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';

type Position = {
    id: number;
    title: string;
    description: string;
    status: string;
    location: string;
    applicationDeadline: string | null;
    companyName: string;
};

const Positions: React.FC = () => {
    const navigate = useNavigate();
    const [positions, setPositions] = useState<Position[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchPositions = async () => {
            try {
                const res = await fetch('http://localhost:3010/position').catch(err => {
                    console.error('Error de red al cargar posiciones:', err);
                    throw new Error(`No se pudo conectar con el servidor. Verifica que el backend esté corriendo en http://localhost:3010. Error: ${err.message}`);
                });

                if (!res.ok) {
                    let errorMessage = `Error al cargar las posiciones (${res.status})`;
                    try {
                        const errorData = await res.json();
                        errorMessage = errorData.message || errorData.error || errorMessage;
                    } catch {
                        try {
                            const errorText = await res.text();
                            errorMessage = errorText || errorMessage;
                        } catch {
                            errorMessage = `Error HTTP ${res.status}: ${res.statusText}`;
                        }
                    }
                    throw new Error(errorMessage);
                }

                const data = await res.json();
                
                // Validar que la respuesta sea un array
                if (!Array.isArray(data)) {
                    console.error('Respuesta inválida - no es un array:', data);
                    throw new Error('La respuesta del servidor no tiene el formato esperado');
                }

                setPositions(data);
            } catch (err) {
                console.error('Error en fetchPositions:', err);
                setError(err instanceof Error ? err.message : 'Error desconocido al cargar las posiciones');
            } finally {
                setLoading(false);
            }
        };

        fetchPositions();
    }, []);

    if (loading) {
        return (
            <Container className="mt-5 text-center">
                <Spinner animation="border" role="status">
                    <span className="visually-hidden">Cargando...</span>
                </Spinner>
            </Container>
        );
    }

    if (error) {
        return (
            <Container className="mt-5">
                <Alert variant="danger">{error}</Alert>
            </Container>
        );
    }

    const getStatusBadgeClass = (status: string) => {
        const statusLower = status.toLowerCase();
        if (statusLower === 'open' || statusLower === 'abierto') return 'bg-warning';
        if (statusLower === 'filled' || statusLower === 'contratado') return 'bg-success';
        if (statusLower === 'closed' || statusLower === 'cerrado') return 'bg-danger';
        return 'bg-secondary';
    };

    const formatDate = (dateString: string | null) => {
        if (!dateString) return 'No especificada';
        const date = new Date(dateString);
        return date.toLocaleDateString('es-ES');
    };

    return (
        <Container className="mt-5">
            <h2 className="text-center mb-4">Posiciones</h2>
            <Row className="mb-4">
                <Col md={3}>
                    <Form.Control type="text" placeholder="Buscar por título" />
                </Col>
                <Col md={3}>
                    <Form.Control type="date" placeholder="Buscar por fecha" />
                </Col>
                <Col md={3}>
                    <Form.Control as="select">
                        <option value="">Estado</option>
                        <option value="open">Abierto</option>
                        <option value="filled">Contratado</option>
                        <option value="closed">Cerrado</option>
                        <option value="draft">Borrador</option>
                    </Form.Control>
                </Col>
                <Col md={3}>
                    <Form.Control as="select">
                        <option value="">Compañía</option>
                        {Array.from(new Set(positions.map(p => p.companyName))).map(company => (
                            <option key={company} value={company}>{company}</option>
                        ))}
                    </Form.Control>
                </Col>
            </Row>
            <Row>
                {positions.map((position) => (
                    <Col md={4} key={position.id} className="mb-4">
                        <Card className="shadow-sm">
                            <Card.Body>
                                <Card.Title>{position.title}</Card.Title>
                                <Card.Text>
                                    <strong>Compañía:</strong> {position.companyName}<br />
                                    <strong>Ubicación:</strong> {position.location}<br />
                                    <strong>Deadline:</strong> {formatDate(position.applicationDeadline)}
                                </Card.Text>
                                <span className={`badge ${getStatusBadgeClass(position.status)} text-white`}>
                                    {position.status}
                                </span>
                                <div className="d-flex justify-content-between mt-3">
                                    <Button variant="primary" onClick={() => navigate(`/positions/${position.id}`)}>Ver proceso</Button>
                                    <Button variant="secondary">Editar</Button>
                                </div>
                            </Card.Body>
                        </Card>
                    </Col>
                ))}
            </Row>
        </Container>
    );
};

export default Positions;