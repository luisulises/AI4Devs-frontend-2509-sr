import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Container, Card, Row, Col, Button, Spinner, Alert } from 'react-bootstrap';
import { ArrowLeft } from 'react-bootstrap-icons';

interface InterviewStep {
  id: number;
  name: string;
  orderIndex: number;
}

interface Candidate {
  fullName: string;
  currentInterviewStep: string;
  averageScore: number;
  applicationId: number;
  id: number;
}

interface InterviewFlowResponse {
  interviewFlow: {
    positionName: string;
    interviewFlow: {
      interviewSteps: InterviewStep[];
    };
  };
}

/**
 * Componente PositionKanban - Kanban de seguimiento de candidatos por posición
 * 
 * CORRECCIONES APLICADAS (según POSITION_KANBAN_REVIEW.md):
 * 1. ✅ Validación de applicationId antes de enviar PUT
 * 2. ✅ Rollback y prevención de inconsistencias visuales en caso de error del PUT
 * 3. ✅ Validación de averageScore antes de usar toFixed
 * 4. ✅ Manejo de errores mejorado con recuperación no bloqueante
 * 5. ✅ Feedback visual durante operaciones de drag & drop
 * 6. ✅ Validación de interviewSteps vacío
 * 7. ✅ Validación de candidateId antes del PUT
 */
const PositionKanban: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dragError, setDragError] = useState<string | null>(null);
  const [positionName, setPositionName] = useState<string>('');
  const [interviewSteps, setInterviewSteps] = useState<InterviewStep[]>([]);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [draggedCandidate, setDraggedCandidate] = useState<Candidate | null>(null);
  const [draggingOverStepId, setDraggingOverStepId] = useState<number | null>(null);
  const [updatingCandidateId, setUpdatingCandidateId] = useState<number | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      if (!id) return;
      
      setLoading(true);
      setError(null);

      try {
        const [flowRes, candidatesRes] = await Promise.all([
          fetch(`http://localhost:3010/position/${id}/interviewflow`).catch(err => {
            console.error('Error de red al cargar interviewflow:', err);
            throw new Error(`No se pudo conectar con el servidor. Verifica que el backend esté corriendo en http://localhost:3010. Error: ${err.message}`);
          }),
          fetch(`http://localhost:3010/position/${id}/candidates`).catch(err => {
            console.error('Error de red al cargar candidatos:', err);
            throw new Error(`No se pudo conectar con el servidor. Verifica que el backend esté corriendo en http://localhost:3010. Error: ${err.message}`);
          })
        ]);

        if (!flowRes.ok) {
          let errorMessage = `Error al cargar el flujo de entrevistas (${flowRes.status})`;
          try {
            const errorData = await flowRes.json();
            errorMessage = errorData.message || errorData.error || errorMessage;
          } catch {
            try {
              const errorText = await flowRes.text();
              errorMessage = errorText || errorMessage;
            } catch {
              errorMessage = `Error HTTP ${flowRes.status}: ${flowRes.statusText}`;
            }
          }
          throw new Error(errorMessage);
        }

        if (!candidatesRes.ok) {
          let errorMessage = `Error al cargar los candidatos (${candidatesRes.status})`;
          try {
            const errorData = await candidatesRes.json();
            errorMessage = errorData.message || errorData.error || errorMessage;
          } catch {
            try {
              const errorText = await candidatesRes.text();
              errorMessage = errorText || errorMessage;
            } catch {
              errorMessage = `Error HTTP ${candidatesRes.status}: ${candidatesRes.statusText}`;
            }
          }
          throw new Error(errorMessage);
        }

        const flowResponse: InterviewFlowResponse = await flowRes.json();
        const candidatesData: Candidate[] = await candidatesRes.json();

        // Debug: Log de la respuesta para diagnóstico
        console.log('Flow Response:', flowResponse);
        console.log('Candidates Data:', candidatesData);

        // Validar estructura de respuesta
        if (!flowResponse || !flowResponse.interviewFlow) {
          console.error('Estructura inválida - flowResponse:', flowResponse);
          throw new Error('Estructura de respuesta del flujo de entrevistas inválida. La respuesta no contiene interviewFlow.');
        }

        if (!flowResponse.interviewFlow.positionName) {
          console.error('Falta positionName - flowResponse.interviewFlow:', flowResponse.interviewFlow);
          throw new Error('No se encontró el nombre de la posición en la respuesta');
        }

        if (!flowResponse.interviewFlow.interviewFlow) {
          console.error('Falta interviewFlow anidado - flowResponse.interviewFlow:', flowResponse.interviewFlow);
          throw new Error('No se encontró el objeto interviewFlow en la respuesta');
        }

        if (!Array.isArray(flowResponse.interviewFlow.interviewFlow.interviewSteps)) {
          console.error('interviewSteps no es array - interviewSteps:', flowResponse.interviewFlow.interviewFlow.interviewSteps);
          throw new Error('No se encontraron etapas de entrevista en la respuesta o no es un array válido');
        }

        setPositionName(flowResponse.interviewFlow.positionName);
        const sortedSteps = flowResponse.interviewFlow.interviewFlow.interviewSteps.sort((a, b) => a.orderIndex - b.orderIndex);
        setInterviewSteps(sortedSteps);
        setCandidates(candidatesData || []);
      } catch (err) {
        console.error('Error en fetchData:', err);
        setError(err instanceof Error ? err.message : 'Error desconocido al cargar los datos');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id]);

  const handleDragStart = (e: React.DragEvent, candidate: Candidate) => {
    setDraggedCandidate(candidate);
    setDragError(null);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent, stepId: number) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDraggingOverStepId(stepId);
  };

  const handleDragLeave = () => {
    setDraggingOverStepId(null);
  };

  const handleDrop = async (e: React.DragEvent, targetStepId: number) => {
    e.preventDefault();
    e.stopPropagation();
    setDraggingOverStepId(null);
    
    // Validación 7: Validar que el candidato tenga ID válido
    if (!draggedCandidate || !draggedCandidate.id) {
      setDraggedCandidate(null);
      return;
    }

    // Validación 1: Validar applicationId antes de enviar PUT
    if (!draggedCandidate.applicationId) {
      setDragError('Error: applicationId no disponible para este candidato');
      setDraggedCandidate(null);
      return;
    }

    const targetStep = interviewSteps.find(step => step.id === targetStepId);
    if (!targetStep || draggedCandidate.currentInterviewStep === targetStep.name) {
      setDraggedCandidate(null);
      return;
    }

    // Guardar el estado original para rollback en caso de error
    const originalStepName = draggedCandidate.currentInterviewStep;
    const candidateId = draggedCandidate.id;

    // Optimistic update: actualizar UI inmediatamente
    setCandidates(prevCandidates =>
      prevCandidates.map(candidate =>
        candidate.id === candidateId
          ? { ...candidate, currentInterviewStep: targetStep.name }
          : candidate
      )
    );

    setUpdatingCandidateId(candidateId);
    setDragError(null);

    try {
      const res = await fetch(`http://localhost:3010/candidates/${candidateId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          applicationId: draggedCandidate.applicationId,
          currentInterviewStep: targetStepId
        })
      });

      if (!res.ok) {
        throw new Error('Error al actualizar la etapa del candidato');
      }

      // Si el PUT fue exitoso, el estado ya está actualizado (optimistic update)
    } catch (err) {
      // Rollback: revertir el cambio visual si el PUT falla
      setCandidates(prevCandidates =>
        prevCandidates.map(candidate =>
          candidate.id === candidateId
            ? { ...candidate, currentInterviewStep: originalStepName }
            : candidate
        )
      );
      setDragError(err instanceof Error ? err.message : 'Error al actualizar candidato');
    } finally {
      setDraggedCandidate(null);
      setUpdatingCandidateId(null);
    }
  };

  const getCandidatesForStep = (stepId: number): Candidate[] => {
    const step = interviewSteps.find(s => s.id === stepId);
    if (!step) return [];
    return candidates.filter(candidate => candidate.currentInterviewStep === step.name);
  };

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
        <Alert variant="danger" dismissible onClose={() => setError(null)}>
          {error}
        </Alert>
        <Button variant="secondary" onClick={() => navigate('/positions')} className="mt-3">
          Volver
        </Button>
      </Container>
    );
  }

  // Validación 6: Validar que interviewSteps no esté vacío
  if (interviewSteps.length === 0) {
    return (
      <Container className="mt-4">
        <Alert variant="info">No hay etapas de entrevista configuradas para esta posición.</Alert>
        <Button variant="secondary" onClick={() => navigate('/positions')} className="mt-3">
          Volver
        </Button>
      </Container>
    );
  }

  return (
    <Container className="mt-4">
      <div className="d-flex align-items-center mb-4">
        <Button
          variant="link"
          onClick={() => navigate('/positions')}
          className="p-0 me-3"
          style={{ border: 'none', background: 'none' }}
        >
          <ArrowLeft size={24} />
        </Button>
        <h2 className="mb-0">{positionName}</h2>
      </div>

      {/* Manejo de errores no bloqueante para drag & drop */}
      {dragError && (
        <Alert variant="warning" dismissible onClose={() => setDragError(null)} className="mb-3">
          {dragError}
        </Alert>
      )}

      <Row className="g-3">
        {interviewSteps.map((step) => {
          const stepCandidates = getCandidatesForStep(step.id);
          return (
            <Col
              key={step.id}
              xs={12}
              md={6}
              lg={3}
              className="mb-4"
            >
              <Card
                className={`h-100 ${draggingOverStepId === step.id ? 'border-primary border-3' : ''}`}
                onDragOver={(e) => handleDragOver(e, step.id)}
                onDragLeave={handleDragLeave}
                onDrop={(e) => handleDrop(e, step.id)}
              >
                <Card.Header className="bg-primary text-white">
                  <h5 className="mb-0">{step.name}</h5>
                  <small className="text-white-50">
                    {stepCandidates.length} candidato{stepCandidates.length !== 1 ? 's' : ''}
                  </small>
                </Card.Header>
                <Card.Body
                  style={{
                    minHeight: '200px',
                    backgroundColor: '#f8f9fa'
                  }}
                >
                  {stepCandidates.map((candidate) => (
                    <Card
                      key={candidate.id}
                      className={`mb-2 shadow-sm ${draggedCandidate?.id === candidate.id ? 'opacity-50' : ''} ${updatingCandidateId === candidate.id ? 'border-warning' : ''}`}
                      draggable={updatingCandidateId !== candidate.id}
                      onDragStart={(e) => handleDragStart(e, candidate)}
                      style={{ cursor: updatingCandidateId === candidate.id ? 'wait' : 'move' }}
                    >
                      <Card.Body className="p-3">
                        <div className="d-flex justify-content-between align-items-start">
                          <div className="flex-grow-1">
                            <Card.Title className="h6 mb-2">
                              {candidate.fullName}
                            </Card.Title>
                            <Card.Text className="mb-0">
                              {/* Validación 3: Validar averageScore antes de usar toFixed */}
                              <strong>Puntuación:</strong>{' '}
                              {candidate.averageScore != null && !isNaN(candidate.averageScore)
                                ? candidate.averageScore.toFixed(1)
                                : 'N/A'}
                            </Card.Text>
                          </div>
                          {updatingCandidateId === candidate.id && (
                            <Spinner animation="border" size="sm" className="ms-2" />
                          )}
                        </div>
                      </Card.Body>
                    </Card>
                  ))}
                  {stepCandidates.length === 0 && (
                    <div className="text-center text-muted py-4">
                      Sin candidatos
                    </div>
                  )}
                </Card.Body>
              </Card>
            </Col>
          );
        })}
      </Row>
    </Container>
  );
};

export default PositionKanban;

