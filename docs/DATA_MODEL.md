# Training Copilot AWS — Modelo relacional V3.0

## Alcance y estado

El esquema de `apps/backend/prisma/schema.prisma` implementa el modelo completo de T07.06: **18 modelos y 14 enums** para PostgreSQL con Prisma 7.10.1. Se validó en local con `prisma format`, `prisma validate`, `prisma migrate diff --from-empty`, `prisma generate` y `tsc`, siempre con una `DATABASE_URL` ficticia. **No se ejecutaron migraciones ni hay una base conectada**: ninguna restricción se probó todavía contra PostgreSQL real.

Este documento reemplaza la propuesta V2, que dejaba organizaciones y auditoría como condicionales. Las decisiones de dominio que habilitan el modelo están en [ADR-017](DECISIONS.md#adr-017--modelo-de-dominio-de-t0706). `docs/der.png` es un boceto anterior y no refleja el esquema implementado: el diagrama de este documento es la referencia.

## Convenciones

- Claves primarias UUID (`@db.Uuid`), salvo `MembershipRole`, que usa la clave compuesta `(membershipId, role)`.
- Fechas y horas en `Timestamptz(3)`. Los períodos de análisis usan `Date`.
- Peso en kilogramos y distancia en metros, con `Decimal(6, 2)` y `Decimal(9, 2)`. No se usa `Float`. La interfaz convierte unidades.
- Todas las relaciones usan `onDelete: Restrict`. La política de borrado se resuelve con estados (`DEPRECATED`, `REVOKED`, `SUPERSEDED`) y borrado lógico (`WorkoutSession.deletedAt`).
- Identificadores y enums en inglés. `PENDING_APPROVAL` corresponde a `PENDIENTE_APROBACION` de la documentación de producto.

## Diagrama

```mermaid
erDiagram
    User ||--o| AthleteProfile : "tiene 0..1"
    User ||--o{ OrganizationMembership : "pertenece"
    Organization ||--o{ OrganizationMembership : "administra"
    OrganizationMembership ||--o{ MembershipRole : "tiene roles"
    Organization ||--o{ CoachAthleteAssignment : "contiene"
    OrganizationMembership ||--o{ CoachAthleteAssignment : "como coach"
    OrganizationMembership ||--o{ CoachAthleteAssignment : "como atleta"
    AthleteProfile ||--o{ WorkoutSession : "realiza"
    User ||--o{ WorkoutSession : "registra"
    WorkoutSession ||--o{ WorkoutExercise : "contiene"
    Exercise ||--o{ WorkoutExercise : "identifica"
    WorkoutExercise ||--o{ WorkoutSet : "contiene"
    AthleteProfile ||--o{ TrainingPlan : "sigue"
    TrainingPlan ||--o{ TrainingPlanVersion : "versiona"
    TrainingPlanVersion |o--o{ TrainingPlanVersion : "basada en"
    TrainingPlanVersion ||--o{ PlanDay : "contiene"
    PlanDay ||--o{ PlanExercise : "prescribe"
    Exercise ||--o{ PlanExercise : "identifica"
    PlanDay |o--o{ WorkoutSession : "origen opcional"
    AthleteProfile ||--o{ AIAnalysis : "analizado en"
    AIAnalysis ||--o{ RoutineProposal : "genera"
    TrainingPlanVersion ||--o| RoutineProposal : "candidata"
    TrainingPlanVersion |o--o{ RoutineProposal : "base"
    RoutineProposal ||--o| RoutineReview : "decisión"
    User ||--o{ RoutineReview : "decide"
    CoachAthleteAssignment |o--o{ RoutineReview : "autoriza"
    User |o--o{ AuditEvent : "actúa"
```

`AuditEvent` referencia cualquier registro por `entityType` y `entityId`, sin clave foránea.

## Entidades por dominio

| Dominio | Modelo | Propósito | Restricciones en la base |
| --- | --- | --- | --- |
| Identidad | `User` | Identidad interna. `identityIssuer?` e `identitySubject?` para el proveedor futuro, `displayName`. Sin email. | UNIQUE `(identityIssuer, identitySubject)` |
| Identidad | `AthleteProfile` | Perfil e historial deportivo personal. `timezone` IANA para calcular semanas. | `userId` UNIQUE + FK: 1 — 0..1 |
| Organizaciones | `Organization` | Gimnasio, club o equipo. `status` ACTIVE o ARCHIVED. | — |
| Organizaciones | `OrganizationMembership` | Tabla N:M entre `User` y `Organization`, con `status` y `endedAt?`. | UNIQUE `(organizationId, userId)`, UNIQUE `(id, organizationId)`, índice `(userId)` |
| Organizaciones | `MembershipRole` | Roles OWNER, ADMIN, COACH o ATHLETE dentro de una membresía. | PK `(membershipId, role)` |
| Asignaciones | `CoachAthleteAssignment` | Vínculo explícito y revocable con 4 permisos booleanos propios. | FK compuestas a `OrganizationMembership(id, organizationId)` para coach y atleta; índices `(coachMembershipId, status)` y `(athleteMembershipId, status)` |
| Catálogo | `Exercise` | Catálogo común: `slug`, `name`, `description?`, `modality`, `status` ACTIVE o DEPRECATED. | `slug` UNIQUE, UNIQUE `(id, modality)` |
| Entrenamientos | `WorkoutSession` | Sesión: `startedAt`, `durationSeconds?`, `status`, `source`, `notes?`, `version`, `deletedAt?`, `planDayId?`. | Índices `(athleteProfileId, startedAt, id)` y `(planDayId)` |
| Entrenamientos | `WorkoutExercise` | Ejercicio realizado, en orden, con su modalidad copiada. | UNIQUE `(workoutSessionId, position)`, UNIQUE `(id, modality)`, FK `(exerciseId, modality)` con `ON UPDATE RESTRICT` |
| Entrenamientos | `WorkoutSet` | Serie, tramo o bloque: `repetitions?`, `weightKg?`, `durationSeconds?`, `distanceMeters?`, `restSeconds?`, `notes?`. | UNIQUE `(workoutExerciseId, position)`, FK `(workoutExerciseId, modality)` |
| Planes | `TrainingPlan` | Plan de un atleta. | Índice `(athleteProfileId)` |
| Planes | `TrainingPlanVersion` | Versión inmutable una vez propuesta: `versionNumber`, `status`, `basedOnVersionId?`, `activatedAt?`, `supersededAt?`. | UNIQUE `(trainingPlanId, versionNumber)` |
| Planes | `PlanDay` | Día ordenado de una versión. | UNIQUE `(trainingPlanVersionId, position)` |
| Planes | `PlanExercise` | Prescripción: series, rango de repeticiones, peso, duración, distancia y descanso objetivo. | UNIQUE `(planDayId, position)`, FK `(exerciseId, modality)` |
| IA | `AIAnalysis` | Atleta, período, `inputSnapshot`, `modelId?`, `promptVersion?`, `result?`, `status`. | Índice `(athleteProfileId, createdAt)` |
| IA | `RoutineProposal` | Propuesta con su versión candidata y una versión base opcional. | `candidateVersionId` UNIQUE |
| IA | `RoutineReview` | Decisión humana final, con revisor y asignación que lo autoriza. | `routineProposalId` UNIQUE |
| Auditoría | `AuditEvent` | Actor, entidad, acción, motivo y cambios antes/después en JSONB. | Índices `(entityType, entityId, occurredAt)` y `(actorUserId, occurredAt)` |

### Métricas por modalidad

Cardio y movilidad no tienen tablas propias. La modalidad se copia de `Exercise` a `WorkoutExercise` y a `WorkoutSet` (y a `PlanExercise`) mediante FK compuestas, así que la copia siempre coincide con el catálogo y un CHECK sobre la fila puede validar las columnas.

| Modalidad | Obligatorio | Opcional | Debe ser nulo |
| --- | --- | --- | --- |
| STRENGTH | `repetitions` | `weightKg`, `restSeconds` | `distanceMeters` |
| CARDIO | `durationSeconds` | `distanceMeters`, `restSeconds` | `repetitions`, `weightKg` |
| MOBILITY | `durationSeconds` o `repetitions` | `restSeconds` | `weightKg`, `distanceMeters` |

## Reglas fuera de Prisma

Prisma no expresa CHECK, índices únicos parciales ni triggers. Se agregan editando el SQL de la primera migración (`prisma migrate dev --create-only`), que requiere aprobación explícita.

| Regla | Mecanismo previsto |
| --- | --- |
| `identityIssuer` e `identitySubject` van juntos | CHECK |
| Membresía REVOKED con `endedAt` | CHECK |
| Coach distinto de atleta | CHECK |
| `(status = ACTIVE) = (endedAt IS NULL)` en asignaciones | CHECK |
| Una asignación ACTIVE por par coach–atleta | Índice único parcial |
| Métricas coherentes con la modalidad en series y prescripciones | CHECK |
| `position >= 1`, repeticiones y duraciones > 0, peso y distancia >= 0 | CHECK |
| Una versión ACTIVE por plan | Índice único parcial |
| Evento de auditoría con `actorType = USER` exige `actorUserId` | CHECK |
| `AuditEvent` solo admite INSERT | Permisos del rol de runtime |
| Al menos un rol por membresía y un OWNER por organización | Aplicación |
| Coach con rol COACH; atleta con `AthleteProfile` | Aplicación |
| Solo se editan versiones DRAFT | Aplicación; trigger opcional |
| Sesión, plan, análisis y propuesta del mismo atleta | Aplicación + prueba de integración |

## Aislamiento multiusuario

1. El historial pertenece a `AthleteProfile`. Ser miembro de una organización no da acceso a historiales ajenos.
2. Un coach accede solo mediante una `CoachAthleteAssignment` ACTIVE con el permiso pedido, con ambas membresías y la organización ACTIVE. La condición se evalúa dentro de la consulta, en cada pedido, sin guardar permisos en el token.
3. Revocar cambia `status` a REVOKED y fija `endedAt` en la misma transacción que su `AuditEvent`. El siguiente pedido ya no encuentra la asignación.
4. Row-Level Security de PostgreSQL queda como capa adicional a evaluar.

## Auditoría y concurrencia

Cada cambio y su `AuditEvent` se escriben en la misma transacción interactiva de Prisma (`prisma.$transaction`). `WorkoutSession.version` permite bloqueo optimista: la actualización exige la versión leída y falla si otro usuario editó antes.

## Índices omitidos a propósito

No tienen índice propio, hasta medir consultas reales: `WorkoutSession.recordedByUserId`, `CoachAthleteAssignment.organizationId`, `RoutineReview.assignmentId`, `TrainingPlanVersion.basedOnVersionId`, `AuditEvent.organizationId` y `WorkoutSet.workoutExerciseId` (cubierto por su clave única compuesta, que empieza por esa columna).

## Pruebas de integración pendientes

Requieren PostgreSQL local (T07.06.b) y una base de pruebas separada:

- Rechazo de una asignación entre organizaciones distintas.
- Rechazo de métricas incoherentes con la modalidad y de valores fuera de rango, una vez agregados los CHECK.
- Una sola versión ACTIVE por plan bajo aprobaciones simultáneas.
- Acceso denegado tras revocar una asignación o una membresía.
- Transacción de aprobación: revisión, activación de la candidata y paso a SUPERSEDED de la anterior.
- Auditoría escrita o descartada junto con su cambio.

## Pendientes de producto

Contrato CSV y clave de idempotencia de importaciones, umbrales de las reglas, `WeeklyMetric` (T09), retención y eliminación de datos reales, email y alta de cuentas con el proveedor de identidad.
