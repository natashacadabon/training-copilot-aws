# Training Copilot AWS — Backlog

- **Estados** `PENDING`, `IN_PROGRESS`, `BLOCKED`, `IN_REVIEW`, `DONE`, `SUPERSEDED`
- **Región objetivo** `us-east-2`
- **Presupuesto objetivo propuesto** USD 10/mes

Este backlog conserva el avance informado por el propietario. No se debe marcar una tarea como completada sin confirmación o evidencia.

## Resumen

| ID | Tarea | Estado |
|---|---|---|
| T01 | Cuenta AWS y seguridad inicial | IN_PROGRESS |
| T02 | Control de costos y AWS Budgets | PENDING |
| T03 | Estrategia de identidad, IAM y CLI | IN_PROGRESS |
| T04 | Preparación del entorno local | DONE |
| T05 | Crear y clonar repositorio GitHub | DONE |
| T06 | Estructura inicial del monorepo | DONE |
| T07 | Infraestructura base SAM y fundación relacional | IN_PROGRESS |
| T08 | Backend API y carga prefirmada S3 | PENDING |
| T09 | ETL CSV, métricas y motor de reglas | PENDING |
| T10 | Integración Bedrock y persistencia de diagnóstico | PENDING |
| T11 | Notificaciones SNS | PENDING |
| T12 | Frontend Next.js y paneles | PENDING |
| T13 | Aprobación de rutinas e integración end-to-end | PENDING |
| T14 | CI/CD, seguridad, pruebas y documentación final | PENDING |

## T01 — Cuenta AWS y seguridad inicial

**Estado:** IN_PROGRESS

### Confirmado por el propietario
- Cuenta AWS creada y activa.
- Plan identificado como Free Plan.
- Acceso a AWS Management Console verificado.
- MFA habilitado en usuario root, según confirmación anterior.
- AWS informó que la región principal es `us-east-2`.

### Pendiente de verificar
- Confirmar que root no tenga Access Keys activas.
- Verificar correo y datos de recuperación.
- Revisar contactos de cuenta y seguridad.
- Confirmar controles de seguridad compatibles con la identidad de proyecto.

### Criterio de aceptación
La cuenta y la identidad de proyecto están verificadas, MFA está habilitado, no hay claves root innecesarias y se conoce el procedimiento seguro de acceso.

## T02 — Control de costos

**Estado:** PENDING

### Alcance
- Revisar créditos/beneficios y condiciones actuales del Free Plan.
- Crear presupuesto mensual propuesto de USD 10 si está disponible y autorizado.
- Configurar alertas propuestas de USD 5 y USD 10.
- Revisar alertas de Free Tier.
- Documentar que las alertas no bloquean el gasto.

### Criterio de aceptación
Configuración de presupuesto y alertas verificada en consola, con captura o evidencia documentada.

## T03 — Estrategia de identidad, IAM y CLI

**Estado:** IN_PROGRESS

### Decisiones
- No crear IAM Users para iniciar sesión.
- No crear grupos IAM.
- No crear Access Keys permanentes innecesarias.
- Usar la identidad de proyecto existente y credenciales temporales compatibles.
- Los servicios tendrán roles de ejecución de mínimo privilegio.

### Pendiente
- Verificar perfil `training-copilot`.
- Verificar región `us-east-2`.
- Verificar identidad con STS.
- Confirmar mecanismo CLI compatible con la cuenta.
- Validar cómo se crearán/administrarán roles de ejecución sin activar características avanzadas.

### Criterio de aceptación
El acceso CLI es reproducible, corresponde a la cuenta/proyecto correcto y no requiere credenciales permanentes inseguras.

## T04 — Preparación del entorno local

**Estado:** DONE

El propietario declaró la tarea completada. No repetirla. El entorno previamente observado incluía Windows 11, Node.js, npm, Git, VS Code y AWS CLI. AWS SAM debe verificarse solo si una tarea posterior lo requiere.

## T05 — Repositorio GitHub

**Estado:** DONE

El propietario confirmó que creó el repositorio y lo clonó localmente. No crear otro repositorio ni repetir el clonado.

## T06 — Estructura inicial del monorepo

**Estado:** DONE  
**Prioridad:** Alta  
**Dependencias:** T04 y T05

### Alcance
- Inspeccionar estructura actual y `git status`.
- Configurar npm workspaces.
- Preparar frontend Next.js + TypeScript.
- Preparar backend Node.js + TypeScript.
- Crear paquete compartido solo si se justifica.
- Preparar `infrastructure/` para AWS SAM.
- Configurar `.gitignore`, scripts, lint y typecheck iniciales.
- Actualizar README y documentación.

### Criterios de aceptación
- `npm install` funciona desde la raíz.
- Los workspaces están correctamente declarados.
- Frontend compila localmente.
- Backend compila y tiene una prueba inicial.
- TypeScript y lint pasan.
- No se despliegan recursos AWS.
- No se realiza push sin aprobación.

### Evidencia local

`npm install`, `npm ci`, `npm run check`, `npm test` y `npm run build` pasaron. El frontend sirvió `/` con HTTP `200` y una prueba de Vitest verificó el contrato de salud del backend. `sam validate --lint` y `sam build` pasaron, y `GET /health` devolvió HTTP `200` con `{"status":"ok"}` en el emulador.

## T07 — Infraestructura base SAM y fundación relacional

**Estado general** `IN_PROGRESS`. T06 es la base local. T03 y la revisión de costos de T02 condicionan cualquier operación real de AWS.

| ID | Alcance | Estado y evidencia |
| --- | --- | --- |
| T07.01 | Revisión de IaC y del template existente | `DONE`. Revisión de solo lectura y confirmación del propietario. |
| T07.02 | Declarar bucket S3 con retención del recurso | `DONE`. SAM validó y compiló localmente. |
| T07.03 | Bloquear acceso público, deshabilitar ACL y declarar SSE-S3 | `DONE`. Controles comprobados en la plantilla compilada. |
| T07.04 | CORS para cargas `PUT` desde el frontend | `DONE`. Patrón de origen, validación y empaquetado locales. |
| T07.05 | Expiración a 30 días para claves `demo/` | `DONE` en local. Pasaron SAM y la comprobación del diff de la plantilla. |
| T07.06 (V1) | Tabla DynamoDB On-Demand con `PK` y `SK` | `SUPERSEDED`. Conservada como antecedente de [ADR-013](DECISIONS.md#adr-013--postgresql-y-prisma-como-persistencia-principal). |
| T07.06 (V2) | Diseñar el modelo relacional con PostgreSQL y Prisma | `IN_REVIEW`. Esquema completo (18 modelos, 14 enums) implementado en 7 bloques y validado en local sin base conectada. Falta la revisión del propietario. |
| T07.07 | Adaptador Lambda ETL inicial | `PENDING`. Revisar después de T07.06. El handler delgado puede probarse con dobles antes de integrar la base. |
| T07.08 | Permisos IAM de mínimo privilegio | `PENDING`. Depende del comportamiento aprobado de T07.07. Los cambios reales requieren T03 y autorización. |
| T07.09 | Conectar eventos de S3 a Lambda | `PENDING`. Depende de T07.07 y T07.08. Definir filtro, reintentos y estrategia de idempotencia antes de habilitar la ingesta. |
| T07.10 | Definir tópico SNS | `PENDING`. Revisar eventos y permisos aplicables. Suscripciones reales requieren aprobación. |
| T07.11 | Definir retención de logs de funciones | `PENDING`. Depende de identificar las funciones y revisar costo y retención. |
| T07.12 | Validar la infraestructura base y actualizar evidencia | `PENDING`. Depende de los cambios de SAM aprobados y sus pruebas locales. |

### T07.06 — Diseño relacional con PostgreSQL y Prisma

**Prioridad** Alta. **Entrada** Dirección V2 aprobada y [modelo candidato](DATA_MODEL.md).

La aceptación de T07.06 es un modelo entidad-relación revisado que delimite el primer incremento, sus relaciones, invariantes, accesos autorizados, consultas e índices. Debe registrar preguntas pendientes sobre unidades, roles y reglas deportivas. Las tareas de implementación y conectividad se proponen como pasos posteriores con aprobación individual.

| Paso propuesto | Dependencia | Entregable |
| --- | --- | --- |
| T07.06.a · Diseño entidad-relación | Confirmación del propietario | Revisar entidades, cardinalidades, restricciones, alcance multiusuario y consultas. |
| T07.06.b · PostgreSQL local | T07.06.a | Configurar PostgreSQL con Docker Compose, volumen nombrado y base de pruebas separada. Documentar el arranque reproducible y verificar que los datos sigan disponibles tras reiniciar o recrear el servicio con el mismo volumen. |
| T07.06.c · Integración de Prisma | T07.06.b | Elegir versiones y preparar Prisma Client, la configuración de conexión y el esquema del primer incremento. |
| T07.06.d · Primeras migraciones | T07.06.c | Versionar y ejecutar las migraciones localmente. Validarlas en una base de pruebas aislada. |
| T07.06.e · Repositorios y acceso a datos | T07.06.d | Implementar los accesos aprobados y probar el backend y el flujo frontend → API → PostgreSQL en local, con procesos nativos o contenedores. Incluir pruebas de autorización. |
| T07.06.f · Estrategia de conexión para AWS | T07.06.c y evidencia de T07.06.e | Comparar conexión directa, pooling y proxy con concurrencia, red, costos y restricciones de cuenta. Esta evaluación no autoriza aprovisionar. |

La integración completa de estos pasos sigue pendiente. El modelo histórico de DynamoDB queda fuera de las dependencias vigentes.

**T07.06.06 — Base de Prisma 7.** Esquema PostgreSQL con los seis enums aprobados y configuración de la CLI en el workspace del backend. `prisma format` y `prisma validate` pasaron en local con Prisma 7.10.1, sin conexión a una base de datos. El esquema inicial se pudo validar antes de disponer del entorno PostgreSQL local. Las entidades, el cliente generado, la integración y las migraciones siguen pendientes.

**T07.06 · Bloque 1 — User y AthleteProfile.** Aprobado por el propietario el 2026-12-16. `User` (UUID, `identityIssuer?`, `identitySubject?`, `displayName`, sin email) y `AthleteProfile` (`userId` único, `timezone`) con relación 1 — 0..1 y `onDelete: Restrict`. `apps/backend/generated/` queda ignorado por Git. `prisma format`, `prisma validate`, `prisma migrate diff --from-empty` (SQL sin conexión), typecheck, lint, test y `git diff --check` pasaron con una URL ficticia. Pendiente para la migración: CHECK que exige `identityIssuer` e `identitySubject` juntos. No se ejecutaron migraciones ni hay base conectada.

**T07.06 · Bloque 2 — Organizaciones y membresías.** Aprobado por el propietario el 2026-12-16. `Organization` (`status` con el enum nuevo `OrganizationStatus`), `OrganizationMembership` como tabla intermedia N:M entre `User` y `Organization` (UNIQUE `(organizationId, userId)`, `status`, `endedAt?`) y `MembershipRole` con PK compuesta `(membershipId, role)`, porque una persona puede ser COACH y ATHLETE en la misma organización. Ser miembro no da acceso a historiales; eso depende de las asignaciones del bloque 3. Pasaron las mismas validaciones del bloque 1. Pendiente para la migración: CHECK de `endedAt` cuando el estado es REVOKED. En la aplicación: al menos un rol por membresía y al menos un OWNER por organización.

**T07.06 · Bloque 3 — Asignaciones entrenador–deportista.** Aprobado por el propietario el 2026-12-16. `CoachAthleteAssignment` con `status` (`AssignmentStatus`), cuatro permisos booleanos propios (`canViewHistory`, `canRecordWorkouts`, `canEditWorkouts`, `canReviewProposals`) y `endedAt?`. Las FK compuestas `(coachMembershipId, organizationId)` y `(athleteMembershipId, organizationId)` apuntan a la nueva clave única `OrganizationMembership(id, organizationId)` e impiden asignaciones entre organizaciones distintas. Índices `(coachMembershipId, status)` y `(athleteMembershipId, status)`. Pasaron las mismas validaciones; el SQL generado muestra las dos FK compuestas. No se probó el rechazo contra una base real. Pendiente para la migración: CHECK coach distinto de atleta, CHECK `(status = ACTIVE) = (endedAt IS NULL)` e índice único parcial de una asignación ACTIVE por par. En la aplicación: rol COACH del coach, `AthleteProfile` del atleta y filtro de asignación ACTIVE + permiso + membresías ACTIVE en cada acceso.

**T07.06 · Bloque 4 — Catálogo y entrenamientos.** Aprobado por el propietario el 2026-12-16. `Exercise` (catálogo común con `slug` único, `description?`, `modality` y `status` ACTIVE o DEPRECATED), `WorkoutSession` (`startedAt`, `durationSeconds?`, `status`, `source` MANUAL o CSV_IMPORT, `notes?`, `version` para bloqueo optimista y `deletedAt?` para borrado lógico), `WorkoutExercise` (orden por `position`) y `WorkoutSet` (`repetitions?`, `weightKg?` Decimal(6,2), `durationSeconds?`, `distanceMeters?` Decimal(9,2), `restSeconds?`, `notes?`). La modalidad se copia de `Exercise` a `WorkoutExercise` y a `WorkoutSet` con FK compuestas `(id, modality)` y `ON UPDATE RESTRICT`, para que un CHECK por fila pueda exigir métricas coherentes. Cardio y movilidad usan la misma tabla de series, sin entidades adicionales. Pasaron las mismas validaciones. Pendiente para la migración: CHECK de métricas por modalidad, valores positivos y `position >= 1`.

**T07.06 · Bloque 5 — Planes versionados.** Aprobado por el propietario el 2026-12-16. `TrainingPlan` pertenece a un `AthleteProfile`. `TrainingPlanVersion` tiene `versionNumber` único por plan, `status` (`PlanVersionStatus`: DRAFT, PROPOSED, ACTIVE, SUPERSEDED, REJECTED), `activatedAt?`, `supersededAt?` y `basedOnVersionId?` (autorrelación que registra de qué versión deriva). `PlanDay` y `PlanExercise` (objetivos de series, rango de repeticiones, peso, duración, distancia y descanso) describen la prescripción ordenada. `PlanExercise` usa la misma FK compuesta por modalidad que los entrenamientos. `WorkoutSession.planDayId?` registra qué día de qué versión se siguió. Pasaron las mismas validaciones. Pendiente para la migración: índice único parcial de una versión ACTIVE por plan y CHECK de objetivos por modalidad. En la aplicación: solo se editan versiones DRAFT y la sesión, el plan y el atleta deben coincidir.

**T07.06 · Bloque 6 — Auditoría.** Aprobado por el propietario el 2026-12-16. `AuditEvent` registra `occurredAt`, `actorType` (USER, SYSTEM o AI), `actorUserId?` (FK a `User`), `organizationId?` como contexto sin FK, `entityType` y `entityId` del registro afectado (sin FK, porque puede apuntar a cualquier tabla), `action` (enum nuevo `AuditAction`), `reason?`, `changes` (JSONB con los valores antes y después) y `correlationId?`. Índices `(entityType, entityId, occurredAt)` para reconstruir el historial de un registro y `(actorUserId, occurredAt)` para ver qué hizo un actor. Cada cambio y su evento se escriben en la misma transacción de Prisma. Pasaron las mismas validaciones. Pendiente para la migración: CHECK que exige `actorUserId` cuando `actorType = USER`, y un rol de runtime sin UPDATE ni DELETE sobre la tabla.

**T07.06 · Bloque 7 — Análisis de IA, propuestas y revisión humana.** Aprobado por el propietario el 2026-12-16. Sin integración con Bedrock. `AIAnalysis` registra el atleta analizado, `periodStart` y `periodEnd` (Date), `inputSnapshot` (JSONB con las métricas exactas enviadas al modelo), `modelId?`, `promptVersion?`, `result?` (JSONB validado), `errorMessage?` y `status` (`AnalysisStatus`). `RoutineProposal` vincula el análisis con una versión candidata propia (`candidateVersionId` único) y con la versión base opcional, y tiene `status` (`ProposalStatus`; `PENDING_APPROVAL` equivale a `PENDIENTE_APROBACION`). `RoutineReview` guarda una decisión humana final por propuesta (`routineProposalId` único), con revisor, `assignmentId?` que justifica la autoridad del coach, `decision` (`ReviewDecision`), `comment?` y `decidedAt`. La IA no tiene relaciones de escritura con sesiones ni series. `WeeklyMetric` queda para T09. Pasaron las mismas validaciones. En la aplicación: la aprobación crea la revisión, activa la candidata y pasa la anterior a SUPERSEDED en una transacción; el análisis, la candidata y la base deben pertenecer al mismo atleta.

**T07.06 · Bloque 8 — Revisión completa.** El esquema final tiene 18 modelos y 14 enums: 17 claves primarias UUID y una compuesta, 27 claves foráneas (todas `Restrict`), 14 índices únicos y 13 índices. No usa `Float` ni `Cascade`. La revisión agregó el índice `OrganizationMembership(userId)` para listar las organizaciones de un usuario. `docs/DATA_MODEL.md` pasa a V3 y describe el modelo implementado. ADR-017 registra las decisiones de dominio. `docs/der.png` queda como boceto previo. T07.06 no se marca `DONE` hasta la revisión del propietario. Las reglas fuera de Prisma y las pruebas de integración están listadas en DATA_MODEL.md.

## T08 — Backend API y carga prefirmada S3

**Estado:** PENDING  
**Dependencias:** T07.06.a para el contrato, T07.06.e para persistencia y T07.02–T07.04 para la ruta de carga. Cualquier uso real en AWS depende de las aprobaciones de infraestructura e identidad.

Implementar API modular para usuarios, atletas, catálogo, registro directo e historial. Mantener la carga prefirmada con validaciones, límites y claves controladas. Evaluar Cognito y definir el vínculo de identidad y los permisos por recurso. Verificar el aislamiento antes de usar datos reales.

## T09 — ETL CSV, métricas y motor de reglas

**Estado:** PENDING  
**Dependencias:** T08, T07.06.e y el contrato CSV. La ingesta por eventos depende también de T07.07–T07.09.

Implementar parser CSV en Node.js y TypeScript, normalización, importación idempotente a PostgreSQL, métricas y reglas determinísticas. Compartir reglas entre registro directo e importación. Acordar unidades y umbrales antes de implementar sus cálculos.

## T10 — Bedrock y persistencia de diagnóstico

**Estado:** PENDING  
**Dependencias:** T09, persistencia y trazabilidad en PostgreSQL, y disponibilidad autorizada en `us-east-2`

Verificar modelo, permisos, precios y límites. Enviar solo resumen estadístico. Validar JSON con Zod y guardar propuesta como `PENDIENTE_APROBACION`. La invocación live requiere aprobación.

## T11 — Notificaciones SNS

**Estado:** PENDING  
**Dependencias:** T09, T10 y tópico definido en T07.10.

Enviar notificación al entrenador ante estados configurados. Validar suscripción y costos antes de usar SNS real.

## T12 — Frontend Next.js

**Estado:** PENDING  
**Dependencias:** T06 y los contratos de T08. Las vistas de métricas y recomendaciones dependen de T09 y T10.

Implementar vistas Alumno y Entrenador, registro directo, catálogo, historial, carga CSV, gráficos, estado, diagnóstico y rutina.

## T13 — Aprobación e integración end-to-end

**Estado:** PENDING  
**Dependencias:** T08–T12, repositorios de PostgreSQL y política de autorización aprobada.

Implementar aprobación explícita, activación transaccional, trazabilidad e historial. Validar el flujo completo con datos ficticios y probar accesos entre usuarios antes de admitir datos reales.

## T14 — CI/CD, seguridad y entrega

**Estado:** PENDING  
**Dependencias:** T07.12, T08–T13 y T07.06.f si se evalúa un despliegue con base administrada. T02 y T03 condicionan las operaciones AWS reales.

Configurar GitHub Actions, pruebas con PostgreSQL aislado, validación SAM, revisión de seguridad, documentación, datos ficticios y video de demostración. OIDC, despliegue y destinos de contenedores requieren compatibilidad y autorización.

## Reglas de actualización

- Al iniciar una tarea, cambiar a `IN_PROGRESS`.
- Si falta una decisión o permiso, usar `BLOCKED` y explicar el motivo.
- Marcar `DONE` solo con evidencia o confirmación explícita.
- Marcar `SUPERSEDED` cuando una decisión reemplaza una tarea y conservar su referencia histórica.
- Registrar fecha, archivos, pruebas y resultado en `PROJECT_STATUS.md`.
