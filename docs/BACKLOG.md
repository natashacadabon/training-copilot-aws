# Training Copilot AWS — Backlog

**Estados:** `PENDING`, `IN_PROGRESS`, `BLOCKED`, `IN_REVIEW`, `DONE`  
**Región objetivo:** `us-east-2`  
**Presupuesto objetivo propuesto:** USD 10/mes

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
| T07 | Diseño e implementación de infraestructura base SAM | PENDING |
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

## T07 — Infraestructura base AWS SAM

**Estado:** PENDING  
**Dependencias:** T03, T06, T02 recomendado

Definir template SAM para S3, DynamoDB, Lambdas, API Gateway, SNS y roles de mínimo privilegio, sujeto a disponibilidad y revisión de costos. Validar localmente. El despliegue requiere autorización explícita.

## T08 — Backend API y carga prefirmada S3

**Estado:** PENDING  
**Dependencias:** T07

Implementar endpoints y generación de URL prefirmada con validaciones, límites y claves de objeto controladas.

## T09 — ETL CSV, métricas y motor de reglas

**Estado:** PENDING  
**Dependencias:** T07, T08

Implementar parser CSV en Node.js/TypeScript, normalización, métricas y reglas determinísticas. Definir contrato CSV y umbrales antes de cerrar la tarea.

## T10 — Bedrock y persistencia de diagnóstico

**Estado:** PENDING  
**Dependencias:** T09 y validación de disponibilidad en `us-east-2`

Verificar modelo, permisos, precios y límites. Enviar solo resumen estadístico. Validar JSON con Zod y guardar propuesta como `PENDIENTE_APROBACION`. La invocación live requiere aprobación.

## T11 — Notificaciones SNS

**Estado:** PENDING  
**Dependencias:** T09, T10

Enviar notificación al entrenador ante estados configurados. Validar suscripción y costos antes de usar SNS real.

## T12 — Frontend Next.js

**Estado:** PENDING  
**Dependencias:** T06, T08, T09, T10

Implementar vistas Alumno y Entrenador, carga CSV, gráficos, estado, diagnóstico y rutina.

## T13 — Aprobación e integración end-to-end

**Estado:** PENDING  
**Dependencias:** T08–T12

Implementar aprobación explícita, persistencia consistente e historial. Validar el flujo completo con datos ficticios.

## T14 — CI/CD, seguridad y entrega

**Estado:** PENDING  
**Dependencias:** tareas anteriores

Configurar GitHub Actions, pruebas, validación SAM, revisión de seguridad, documentación, datasets demo y video de demostración. OIDC y despliegue requieren compatibilidad y autorización.

## Reglas de actualización

- Al iniciar una tarea, cambiar a `IN_PROGRESS`.
- Si falta una decisión o permiso, usar `BLOCKED` y explicar el motivo.
- Marcar `DONE` solo con evidencia o confirmación explícita.
- Registrar fecha, archivos, pruebas y resultado en `PROJECT_STATUS.md`.
