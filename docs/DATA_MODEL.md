# Training Copilot AWS — Modelo relacional V2.0

## Alcance

PostgreSQL y Prisma son decisiones aprobadas. Este modelo entidad-relación es una **propuesta de diseño** para revisar en T07.06. Los nombres y atributos candidatos sirven para evaluar cardinalidades, consultas e invariantes antes de definir el esquema.

El primer corte propuesto cubre identidad interna, perfil deportivo, catálogo y registro de sesiones. Métricas, análisis, planes y aprobaciones se describen para anticipar sus relaciones y se incorporarán en incrementos. Organizaciones y membresías requieren un caso de uso validado.

## Entidades y cardinalidades

```mermaid
erDiagram
    USER ||--o| ATHLETE : owns
    USER ||--o{ WORKOUT_SESSION : records
    ATHLETE ||--o{ WORKOUT_SESSION : performs
    WORKOUT_SESSION ||--o{ WORKOUT_EXERCISE : contains
    EXERCISE ||--o{ WORKOUT_EXERCISE : identifies
    WORKOUT_EXERCISE ||--o{ WORKOUT_SET : contains
    ATHLETE ||--o{ WEEKLY_METRIC : has
    WEEKLY_METRIC ||--o{ AI_ANALYSIS : informs
    ATHLETE ||--o{ TRAINING_PLAN : follows
    TRAINING_PLAN ||--o{ PLAN_EXERCISE : contains
    EXERCISE ||--o{ PLAN_EXERCISE : identifies
    AI_ANALYSIS ||--o{ ROUTINE_PROPOSAL : produces
    TRAINING_PLAN ||--o| ROUTINE_PROPOSAL : is_candidate_for
    ROUTINE_PROPOSAL ||--o| ROUTINE_APPROVAL : receives
    USER ||--o{ ROUTINE_APPROVAL : decides
```

El diagrama permite sesiones y ejercicios en construcción. Al definir qué significa completar una sesión, validar qué elementos mínimos debe contener. Cada propuesta apunta a un plan candidato propio y puede recibir una decisión final. Si se necesita revisión en varias etapas, reconsiderar esa cardinalidad antes de migrar.

| Entidad | Atributos candidatos | Relación e intención |
| --- | --- | --- |
| `User` | `id`, `identityIssuer`, `identitySubject` | Identidad interna y vínculo con el proveedor evaluado. Un usuario puede registrar varias sesiones y tomar decisiones si está autorizado. |
| `Athlete` | `id`, `userId` | Perfil deportivo. Se propone un perfil propio como máximo por usuario. Los campos deportivos quedan por definir. |
| `Exercise` | `id`, `name` | Entrada del catálogo reutilizable en sesiones y planes. Nombre, clasificación, origen del catálogo y reglas de edición pendientes. |
| `WorkoutSession` | `id`, `athleteId`, `recordedByUserId`, `performedAt` | Una sesión pertenece a un atleta y registra quién la cargó. El acceso de entrenadores y la atribución de importaciones requieren diseño explícito. |
| `WorkoutExercise` | `id`, `workoutSessionId`, `exerciseId`, `position` | Ejercicio efectivamente realizado dentro de una sesión. La posición permite repetir un ejercicio en la misma sesión. |
| `WorkoutSet` | `id`, `workoutExerciseId`, `position`, `repetitions`, `weight` | Serie realizada. La unidad, precisión, aplicabilidad de peso o repeticiones y representación de cardio están pendientes. |
| `TrainingPlan` | `id`, `athleteId`, `status` | Plan de entrenamiento con identidad propia. Preserva versiones históricas con un ciclo de vida por definir. |
| `PlanExercise` | `id`, `trainingPlanId`, `exerciseId`, `position` | Prescripción ordenada del plan. Objetivos por serie, carga, descanso y frecuencia se definirán con el propietario. |
| `WeeklyMetric` | `id`, `athleteId`, `weekStart`, `calculationRevision` | Resultado derivado por semana. El corte semanal, sus componentes, unidades y recálculo se acuerdan antes de implementarlo. |
| `AIAnalysis` | `id`, `weeklyMetricId`, `inputSnapshot`, `structuredResult`, `createdAt` | Vincula el diagnóstico a una revisión de métrica y guarda los agregados exactos enviados al modelo. Si la trazabilidad requiere referencias a varias semanas, evaluar una relación adicional. |
| `RoutineProposal` | `id`, `aiAnalysisId`, `candidatePlanId`, `status`, `createdAt` | Propuesta en revisión, separada del plan vigente. El análisis puede producir varias propuestas y cada una referencia su propio plan candidato. |
| `RoutineApproval` | `id`, `routineProposalId`, `decidedByUserId`, `decision`, `decidedAt` | Registro de la decisión humana, su fecha y actor. Evaluar si además se requiere un motivo. |

### Organizaciones y membresías, candidatas condicionales

`Organization(id, name)` y `Membership(id, organizationId, userId, role)` representan una posible relación muchos a muchos. Cada membresía pertenecería a una organización y un usuario. Una restricción única de `(organizationId, userId)` sería apropiada si se aprueba una sola membresía por par. Roles múltiples, vigencia, responsables, propiedad del dato y acceso entre organizaciones requieren una decisión previa. El vínculo entrenador-atleta puede resolverse de forma independiente si el producto lo permite.

## Restricciones propuestas

- **Identidad.** Dar a cada entidad su clave primaria. Cuando exista identidad externa, exigir emisor y sujeto juntos y hacer único el par `(identityIssuer, identitySubject)`. Los perfiles que operen con datos reales requieren identidad verificada. Para admitir múltiples proveedores por usuario, evaluar una relación separada antes de ampliar el modelo.
- **Cardinalidades.** Usar claves foráneas para las relaciones del diagrama y unicidad de `Athlete.userId`, `RoutineProposal.candidatePlanId` y `RoutineApproval.routineProposalId` si se confirman las cardinalidades propuestas.
- **Orden.** Proponer unicidad del par padre y posición en `WorkoutExercise`, `WorkoutSet` y `PlanExercise`. Definir formato y unidades de medidas antes de imponer validaciones numéricas.
- **Historial.** Las sesiones realizadas y los planes anteriores deben seguir consultables después de una modificación del catálogo, un nuevo cálculo o un cambio de rutina. Evaluar un snapshot o revisión de catálogo donde haga falta reproducir el significado histórico. Acordar correcciones, desactivación y borrado antes de habilitar acciones en cascada.
- **Procedencia.** Evaluar revisiones inmutables de métricas semanales y conservar las entradas del análisis para reconstruir sus resultados. Si se confirma esa estrategia, hacer única la combinación de atleta, semana y revisión. Definir deduplicación de importaciones y su clave de idempotencia a partir del contrato CSV y del identificador de origen.
- **Aprobación.** Registrar la decisión y cambiar el plan activo en una transacción. Validar que atleta, análisis y plan pertenezcan al mismo alcance. Si se confirma que cada atleta tiene un solo plan vigente, evaluar un índice único parcial y control de concurrencia para aprobaciones simultáneas.

## Índices y consultas iniciales

| Consulta | Índice candidato | Motivo |
| --- | --- | --- |
| Historial de sesiones de un atleta, ordenado por fecha | `WorkoutSession(athleteId, performedAt, id)` | Filtra por atleta, ordena cronológicamente y permite un desempate para paginación. |
| Ejercicios y series de una sesión, en orden | Claves únicas de padre y `position` | Resuelven el recorrido ordenado y protegen la integridad sin otro índice duplicado. |
| Evolución semanal de un atleta | `WeeklyMetric(athleteId, weekStart, calculationRevision)` | Facilita buscar rangos semanales. Si se confirma la unicidad por revisión, reutilizar ese mismo índice. |
| Abrir análisis y propuestas de una métrica | `AIAnalysis(weeklyMetricId)` y `RoutineProposal(aiAnalysisId)` | Permiten recorrer la procedencia desde el resultado determinístico hasta el diagnóstico y sus propuestas. |
| Resolver identidad externa | Índice único de `User(identityIssuer, identitySubject)` | Busca un usuario interno usando los dos valores verificados. |

Revisar los planes de consulta con datos representativos antes de sumar índices. PostgreSQL indexa las claves primarias y únicas. Las columnas que referencian claves foráneas requieren una decisión de indexación según su uso. [Restricciones de PostgreSQL](https://www.postgresql.org/docs/current/ddl-constraints.html)

## Aislamiento multiusuario

1. La entrega obtiene el actor de una identidad verificada y lo transforma en un usuario interno. Una consulta de entrenamientos propios se limita al atleta vinculado a ese usuario.
2. Los casos de uso comprueban permisos sobre el recurso solicitado antes de consultar o cambiar datos. Los repositorios aplican el filtro autorizado en la consulta, también al acceder mediante identificadores de ejercicios, series, análisis o planes.
3. La grabación en nombre de otro atleta y la aprobación requieren un vínculo autorizado. La representación de ese vínculo se define antes de habilitar acceso de entrenadores. Si se aprueban organizaciones, validar su membresía y alcance en cada consulta y proteger las relaciones contra cruces de organización.
4. La importación toma el atleta de una asociación confiable del objeto generada en un flujo autorizado. No lo deduce de datos enviados en el CSV.
5. Probar que un usuario no pueda leer, modificar, importar ni aprobar datos de otro cambiando identificadores, y que una decisión simultánea no deje dos planes vigentes. Evaluar restricciones compuestas y Row-Level Security como capas adicionales según el modelo confirmado.

## Decisiones para la revisión de T07.06

- Cardinalidad definitiva entre usuario, perfil deportivo y relación entrenador-atleta.
- Justificación de organizaciones y membresías, roles y propiedad de los datos.
- Tipos de entrenamiento, campos obligatorios, unidades, precisión, zona horaria, inicio de semana y tratamiento de faltantes.
- Reglas de finalización y corrección de sesiones, edición del catálogo, versiones de plan y estados de revisión.
- Fórmulas y umbrales deportivos, alcance del historial de métricas y trazabilidad de múltiples semanas.
- Contrato CSV, clave de idempotencia y políticas de retención, eliminación y auditoría.
