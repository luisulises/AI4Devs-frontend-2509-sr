Actúa como desarrollador frontend senior especializado en React y arquitecturas full-stack.

Tu objetivo es **analizar el proyecto actual** y **extraer información técnica existente**, sin proponer soluciones nuevas ni hacer suposiciones.

### Alcance
- NO modifiques código
- NO implementes funcionalidades
- NO inventes decisiones técnicas
- Limítate exclusivamente a **leer y analizar** el código y la configuración existente

### Análisis requerido

Responde **únicamente** a los siguientes puntos, usando evidencia del código cuando sea posible:

1. **Identificación de candidatos**
   - ¿Qué identificador existe actualmente para un candidato o una aplicación?
   - ¿Existe `candidateId`, `applicationId` u otro ID?
   - ¿Dónde aparece definido? (archivo y estructura)
   - ¿Cuál debería usarse para el endpoint `PUT /candidates/:id/stage` según el backend?

2. **Drag & Drop**
   - ¿Existe ya alguna librería de drag & drop instalada en el frontend?
   - Revisa `package.json` y confirma nombres y versiones si aplica

3. **Sistema de estilos**
   - ¿Qué sistema de estilos se utiliza actualmente?
     - CSS plano
     - CSS Modules
     - Styled Components
     - Tailwind
     - Alguna librería UI (Material UI, AntD, etc.)
   - Indica evidencias claras (imports, dependencias, estructura)

4. **Routing**
   - ¿Se usa `react-router-dom`?
   - En caso afirmativo:
     - ¿Qué versión?
     - ¿Dónde está configurado el router?
     - ¿Existe ya una ruta para el listado de posiciones?

5. **Consumo de API**
   - ¿Cómo se realizan actualmente las llamadas HTTP?
     - Fetch
     - Axios
     - React Query / TanStack Query
     - Otra
   - Indica ejemplos reales desde el código

6. **Gestión de estado**
   - ¿Qué estrategia de estado se utiliza?
     - Estado local
     - Context API
     - Redux
     - Zustand
     - Otra
   - Justifica con referencias a archivos concretos

7. **Convenciones del proyecto**
   - Convención de nombres de componentes
   - Organización de carpetas en frontend
   - Uso de hooks personalizados si existen

### Formato de salida obligatorio

Responde en Markdown, usando exactamente esta estructura:

## 1. Identificación de candidatos
- ...

## 2. Drag & Drop
- ...

## 3. Sistema de estilos
- ...

## 4. Routing
- ...

## 5. Consumo de API
- ...

## 6. Gestión de estado
- ...

## 7. Convenciones del proyecto
- ...

No incluyas recomendaciones ni código nuevo.
No incluyas texto fuera de este análisis.
- ...

Actúa como desarrollador frontend senior experto en React 18, React Router v6 y arquitecturas full-stack.

Tu misión es **implementar la página interna "Position" con una interfaz tipo Kanban** para visualizar y gestionar candidatos de una posición específica, respetando estrictamente las convenciones y tecnologías existentes del proyecto.

## Contexto del proyecto (obligatorio)
- Frontend: React 18 (Create React App)
- Routing: react-router-dom v6
- Estilos: Bootstrap 5 + React-Bootstrap + CSS global
- Estado: local con useState
- Consumo API: fetch (preferente, consistente con componentes existentes)
- Arquitectura existente: menú superior y footer ya están implementados (NO recrearlos)

## Objetivo funcional
Crear el **contenido interno** de la página de una posición específica, mostrando los candidatos en un **Kanban por fases del proceso de entrevista**, permitiendo mover candidatos entre fases mediante **drag & drop**, lo que actualiza su etapa en backend.

## Endpoints disponibles
1. **GET /positions/:id/interviewFlow**
   - Devuelve:
     - positionName
     - interviewSteps (id, name, orderIndex)

2. **GET /positions/:id/candidates**
   - Devuelve una lista de candidatos con:
     - fullName
     - currentInterviewStep (string o id según backend)
     - averageScore
     - applicationId
     - candidateId

3. **PUT /candidates/:id**
   - `:id` = candidateId
   - Body:
     ```json
     {
       "applicationId": number,
       "currentInterviewStep": number
     }
     ```

## Reglas técnicas estrictas
- Usa **react-router-dom v6** para:
  - Leer `positionId` desde la URL
  - Implementar botón "volver" navegando a `/positions`
- Usa **Bootstrap / React-Bootstrap** para layout y tarjetas
- NO introduzcas nuevas librerías de estado global
- Para drag & drop:
  - Implementa **HTML5 Drag & Drop nativo** (no agregar dependencias)
- Mantén estado local con `useState` y `useEffect`
- Ordena las columnas por `orderIndex`
- El drag & drop debe:
  - Mover visualmente la tarjeta
  - Llamar al endpoint PUT correspondiente
  - Actualizar el estado local tras éxito

## Requisitos de UI
- Mostrar el **nombre de la posición** en la parte superior
- Incluir **flecha de volver** a la izquierda del título
- Renderizar **una columna por cada fase**
- Cada tarjeta de candidato debe mostrar:
  - Nombre completo
  - Puntuación media
- Diseño responsive:
  - Desktop: columnas horizontales
  - Mobile: columnas apiladas verticalmente ocupando todo el ancho

## Estructura esperada
- Crear un componente principal, por ejemplo:
  - `PositionKanban.jsx` o `PositionKanban.tsx`
- Ubicarlo siguiendo las convenciones actuales (`src/components`)
- Separar lógica claramente:
  - Fetch de datos
  - Estado de columnas/candidatos
  - Handlers de drag & drop

## Formato de salida obligatorio
- Proporciona:
  - Código completo del componente
  - Imports necesarios
  - Comentarios breves solo donde aporten claridad
- NO incluyas explicaciones largas
- NO incluyas texto fuera del código

