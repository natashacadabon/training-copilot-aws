# Training Copilot AWS — Estado del proyecto

- **Versión del registro** 2.0
- **Fecha de referencia** 15 de diciembre de 2026
- **Estado general** Monorepo e infraestructura inicial verificados en local. Arquitectura V2 documentada y modelo relacional candidato pendiente de revisión.

## 1. Resumen

El propietario creó y clonó el repositorio GitHub (T05) y declaró completado el entorno local (T04). El monorepo reúne el frontend Next.js, el backend Node.js y los tipos compartidos mediante npm workspaces.

El repositorio tiene la ruta `GET /health` y una definición SAM de S3 con bloqueo público, ACL deshabilitadas, SSE-S3, CORS para `PUT` y expiración a 30 días para `demo/`. El backend tiene el esquema inicial de Prisma 7, con proveedor PostgreSQL y seis enums validados localmente. PostgreSQL en ejecución, los modelos, las migraciones, Docker Compose y la autenticación corresponden a incrementos posteriores.

## 2. Decisiones y contexto confirmados

| Área | Estado |
|---|---|
| Nombre | Training Copilot AWS |
| Cuenta | AWS Free Plan, según identificación del propietario |
| Región principal | `us-east-2` (Ohio), informada por AWS |
| Perfil CLI | `training-copilot` |
| Frontend | Next.js, React, App Router y TypeScript. Página inicial existente. |
| Backend | Node.js 22 y TypeScript. Handler de salud existente y monolito modular aprobado como objetivo. |
| Infraestructura | AWS SAM y CloudFormation. API HTTP, Lambda y bucket definidos en la plantilla local. |
| Arquitectura | Núcleo modular independiente del runtime, con Lambda como entrega inicial en AWS. |
| Contenedores | Docker utilizado para emulación SAM. Docker y Compose aprobados para desarrollo y pruebas locales, con PostgreSQL persistente y ejecución nativa o en contenedores de las aplicaciones. Implementación pendiente. ECR, ECS, Fargate y EKS quedan fuera de esta etapa. |
| Persistencia | PostgreSQL y Prisma aprobados, inicialmente en local. El diseño Single-Table de DynamoDB está supersedido. |
| Identidad de usuarios | Aislamiento y autorización de backend aprobados como requisito. Cognito es candidato, sin selección ni recursos creados. |
| Archivos | S3 |
| API | API Gateway HTTP API + Lambda |
| IA | Bedrock, sujeto a disponibilidad/modelo en `us-east-2` |
| Notificaciones | SNS |
| Hosting frontend | Amplify como preferencia, pendiente de validar modalidad y costos |
| Gestión de código | GitHub |
| CI/CD | GitHub Actions, sujeto a validación de acceso |

## 3. Avance del backlog

| ID | Tarea | Estado | Nota |
|---|---|---|---|
| T01 | Cuenta AWS y seguridad inicial | IN_PROGRESS | Cuenta activa, plan, consola y MFA root reportados; verificaciones restantes pendientes. |
| T02 | Control de costos | PENDING | Presupuesto USD 10 y alertas USD 5/10 propuestos, no confirmados. |
| T03 | Identidad, IAM y CLI | IN_PROGRESS | No crear IAM Users/grupos; validar CLI, STS y roles de servicio. |
| T04 | Entorno local | DONE | Declarado completado por el propietario. |
| T05 | Repositorio GitHub | DONE | Creado y clonado por el propietario. |
| T06 | Estructura monorepo | DONE | Instalación, compilación, calidad y emulación verificadas en local. |
| T07 | Infraestructura base y fundación relacional | IN_PROGRESS | T07.01–T07.05 revisadas o validadas en local. |
| T07.06 (V1) | Diseño DynamoDB Single-Table | SUPERSEDED | Reemplazado por ADR-013. |
| T07.06 (V2) | Diseño relacional con PostgreSQL y Prisma | IN_REVIEW | Esquema completo (18 modelos, 14 enums) validado en local sin base conectada. Falta la revisión del propietario. |

Consultar `BACKLOG.md` para el alcance completo.

## 4. Seguridad y cuenta

- No cambiar el Free Plan.
- No activar características avanzadas sin autorización.
- No crear IAM Users ni grupos IAM para el acceso interactivo.
- No crear Access Keys permanentes innecesarias.
- Usar `us-east-2` para recursos regionales.
- Verificar perfil, identidad y región antes de cualquier operación AWS.
- Despliegues, RDS, EKS, Cognito y cambios IAM reales requieren aprobación.
- Autorizar cada acceso por actor y atleta. Si se adoptan organizaciones, validar la membresía y el alcance en servidor.
- Mantener datasets ficticios hasta contar con controles productivos de identidad y privacidad.

## 5. Costos

Objetivo presupuestario propuesto: USD 10/mes.

Alertas propuestas:
- USD 5.
- USD 10.

La creación real de AWS Budgets y alertas no está confirmada. Las alertas no constituyen un límite duro de gasto. Verificar precios, beneficios y elegibilidad actuales antes de desplegar.

## 6. Riesgos y bloqueos abiertos

1. **Restricción regional:** AWS indicó que los servicios regionales fuera de `us-east-2` están denegados. Verificar disponibilidad de cada servicio en Ohio.
2. **Bedrock:** confirmar modelos habilitados, permisos, límites y costos en `us-east-2`.
3. **Identidad CLI:** validar que el perfil `training-copilot` funcione con credenciales temporales y la modalidad actual de cuenta.
4. **SAM:** CLI 1.175.0 verificada para la compilación y emulación local.
5. **Amplify:** validar la modalidad de hosting compatible con las funciones de Next.js elegidas.
6. **Reglas de negocio:** definir umbrales de estancamiento y sobrecarga.
7. **Datos:** definir el contrato CSV y unidades.
8. **Autorización multiusuario.** Evaluar Cognito y definir alta, vínculo entrenador-atleta y roles de aprobación. El selector histórico queda limitado a datos ficticios.
9. **Conexiones y costos de PostgreSQL.** Evaluar tamaño del pool, concurrencia, topología de red, RDS PostgreSQL y costo y eficacia de RDS Proxy antes de elegir despliegue.
10. **Modelo relacional.** Revisar cardinalidades, unidades, retención, concurrencia de aprobaciones, índices y necesidad de organizaciones.

## 7. Próximo paso

### T07.06 — Diseño relacional con PostgreSQL y Prisma

El esquema completo está implementado y validado sin base conectada ([modelo](DATA_MODEL.md)). Falta que el propietario lo revise para cerrar T07.06. Después siguen PostgreSQL local con Docker Compose (T07.06.b), la primera migración con sus CHECK e índices parciales y las pruebas de integración, cada paso con su propia aprobación en el [backlog](BACKLOG.md).

## 8. Registro de actualizaciones

| Fecha | Actualización |
|---|---|
| 2026-12-15 | Se consolida la documentación inicial del agente y del proyecto. |
| 2026-12-15 | T04 declarada completada por el propietario. |
| 2026-12-15 | Repositorio GitHub creado y clonado, confirmado por el propietario. |
| 2026-12-15 | Región objetivo establecida en `us-east-2` por restricción de Home Region informada por AWS. |
| 2026-12-15 | T06 incorpora npm workspaces (`package.json`, `package-lock.json`), las aplicaciones en `apps/`, el contrato de salud en `packages/types`, la plantilla `infrastructure/template.yaml`, las reglas de ESLint y Prettier y las instrucciones del `README.md`. |
| 2026-12-15 | T06 pasa `npm ci`, `npm run check`, `npm test` y `npm run build`. El frontend responde HTTP `200`. Pasan la validación y el empaquetado de SAM. `GET /health` devuelve HTTP `200` y `{"status":"ok"}` en el emulador local. |
| 2026-12-15 | T07.01 revisa IaC y SAM. T07.02–T07.05 pasan validación y empaquetado local de la definición del bucket, los controles de seguridad, CORS y la expiración para `demo/`. La comprobación del diff de T07.05 pasó para la plantilla. La ejecución de la expiración en S3 no se probó. |
| 2026-12-15 | V2 documenta PostgreSQL y Prisma, monolito modular, aislamiento de usuarios y la evolución hacia contenedores. Se registra la sustitución de DynamoDB y se reformula T07.06 como revisión del diseño relacional. |
| 2026-12-15 | Se aprueba Docker Compose para el entorno local, con persistencia tras reinicios, migraciones Prisma y pruebas del flujo frontend → backend → PostgreSQL. La configuración queda pendiente de los incrementos de T07.06. |
| 2026-12-15 | T07.06.06 incorpora Prisma y Prisma Client 7.10.1 al backend. `prisma format` y `prisma validate` pasan para el esquema de seis enums y su configuración, con una URL ficticia y sin conexión a una base. |
| 2026-12-16 | T07.06 bloque 1 agrega `User` y `AthleteProfile` al esquema e ignora `apps/backend/generated/`. Pasan `prisma format`, `prisma validate`, `prisma migrate diff --from-empty`, typecheck, lint, test y `git diff --check`. `npm run check` sigue fallando por el formato previo de `AGENTS.md`. Sin migraciones ni base conectada. |
| 2026-12-16 | T07.06 bloque 2 agrega `Organization`, `OrganizationMembership`, `MembershipRole` y el enum `OrganizationStatus`. Pasan `prisma format`, `prisma validate`, `prisma migrate diff --from-empty`, `prisma generate` con `tsc`, typecheck, lint, test y `git diff --check`. Sin migraciones ni base conectada. |
| 2026-12-16 | T07.06 bloque 3 agrega `CoachAthleteAssignment` con FK compuestas a `OrganizationMembership(id, organizationId)`. Pasan `prisma format`, `prisma validate`, `prisma migrate diff --from-empty` (con las dos FK compuestas), `prisma generate` con `tsc`, typecheck, lint, test y `git diff --check`. Sin migraciones ni base conectada. |
| 2026-12-16 | T07.06 bloque 4 agrega `Exercise`, `WorkoutSession`, `WorkoutExercise`, `WorkoutSet` y los enums `ExerciseStatus` y `WorkoutSource`, con FK compuestas por modalidad y `Decimal` para peso y distancia. Pasan `prisma format`, `prisma validate`, `prisma migrate diff --from-empty`, `prisma generate` con `tsc`, typecheck, lint, test y `git diff --check`. Sin migraciones ni base conectada. |
| 2026-12-16 | T07.06 bloque 5 agrega `TrainingPlan`, `TrainingPlanVersion`, `PlanDay`, `PlanExercise`, el enum `PlanVersionStatus` y la FK opcional `WorkoutSession.planDayId`. Pasan `prisma format`, `prisma validate`, `prisma migrate diff --from-empty`, `prisma generate` con `tsc`, typecheck, lint, test y `git diff --check`. Sin migraciones ni base conectada. |
| 2026-12-16 | T07.06 bloque 6 agrega `AuditEvent` y el enum `AuditAction`. Pasan `prisma format`, `prisma validate`, `prisma migrate diff --from-empty`, `prisma generate` con `tsc`, typecheck, lint, test y `git diff --check`. Sin migraciones ni base conectada. |
| 2026-12-16 | T07.06 bloque 7 agrega `AIAnalysis`, `RoutineProposal`, `RoutineReview` y los enums `AnalysisStatus`, `ProposalStatus` y `ReviewDecision`. Pasan `prisma format`, `prisma validate`, `prisma migrate diff --from-empty`, `prisma generate` con `tsc`, typecheck, lint, test y `git diff --check`. Sin migraciones ni base conectada. |
| 2026-12-16 | T07.06 bloque 8 revisa el esquema completo, agrega el índice `OrganizationMembership(userId)`, actualiza `DATA_MODEL.md` a V3 y registra ADR-017. Pasan `prisma format`, `prisma validate`, `prisma migrate diff --from-empty` (18 tablas), `prisma generate` con `tsc`, typecheck, lint, test y `git diff --check`. T07.06 queda en revisión. |

Actualizá este archivo cuando haya evidencia nueva. No agregues resultados hipotéticos.
