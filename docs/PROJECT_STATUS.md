# Training Copilot AWS — Estado del proyecto

**Versión del registro:** 1.0  
**Fecha de referencia:** 15 de diciembre de 2026  
**Estado general:** Monorepo inicial validado localmente.

## 1. Resumen

El propietario creó y clonó el repositorio GitHub (T05) y declaró completado el entorno local (T04). El monorepo reúne el frontend Next.js, el backend Node.js y los tipos compartidos mediante npm workspaces.

No se debe interpretar este estado como evidencia de infraestructura desplegada en AWS. No se ha confirmado en este registro ningún despliegue de recursos productivos.

## 2. Decisiones y contexto confirmados

| Área | Estado |
|---|---|
| Nombre | Training Copilot AWS |
| Cuenta | AWS Free Plan, según identificación del propietario |
| Región principal | `us-east-2` (Ohio), informada por AWS |
| Perfil CLI | `training-copilot` |
| Frontend | Next.js + TypeScript |
| Backend | Node.js + TypeScript; no Python |
| Infraestructura | AWS SAM |
| Arquitectura | Serverless |
| Contenedores | No en producción para el MVP; Docker opcional local |
| Persistencia | DynamoDB On-Demand como diseño inicial |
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

Consultar `BACKLOG.md` para el alcance completo.

## 4. Seguridad y cuenta

- No cambiar el Free Plan.
- No activar características avanzadas sin autorización.
- No crear IAM Users ni grupos IAM para el acceso interactivo.
- No crear Access Keys permanentes innecesarias.
- Usar `us-east-2` para recursos regionales.
- Verificar perfil, identidad y región antes de cualquier operación AWS.
- Despliegues y cambios IAM reales requieren aprobación.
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
8. **Producción:** el selector de rol del MVP no es autenticación real.

## 7. Próximo paso

### T07 — Infraestructura base AWS SAM

El diseño de infraestructura base sigue pendiente. Sus dependencias y alcance están registrados en el [backlog](BACKLOG.md).

## 8. Registro de actualizaciones

| Fecha | Actualización |
|---|---|
| 2026-12-15 | Se consolida la documentación inicial del agente y del proyecto. |
| 2026-12-15 | T04 declarada completada por el propietario. |
| 2026-12-15 | Repositorio GitHub creado y clonado, confirmado por el propietario. |
| 2026-12-15 | Región objetivo establecida en `us-east-2` por restricción de Home Region informada por AWS. |
| 2026-12-15 | T06 incorpora npm workspaces (`package.json`, `package-lock.json`), las aplicaciones en `apps/`, el contrato de salud en `packages/types`, la plantilla `infrastructure/template.yaml`, las reglas de ESLint y Prettier y las instrucciones del `README.md`. |
| 2026-12-15 | T06 pasa `npm ci`, `npm run check`, `npm test` y `npm run build`. El frontend responde HTTP `200`. Pasan la validación y el empaquetado de SAM. `GET /health` devuelve HTTP `200` y `{"status":"ok"}` en el emulador local. |

Actualizá este archivo cuando haya evidencia nueva. No agregues resultados hipotéticos.
