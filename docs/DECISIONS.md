# Training Copilot AWS — Registro de decisiones

Este archivo registra decisiones técnicas y de producto. Las decisiones nuevas deben agregarse al principio o al final sin borrar el historial.

Estados posibles: `PROPUESTA`, `ACEPTADA`, `RECHAZADA`, `REEMPLAZADA`.

## ADR-001 — Backend Node.js + TypeScript

- **Estado:** ACEPTADA
- **Contexto:** La especificación inicial proponía Python para el procesamiento ETL en Lambda. El propietario indicó que prefiere Next.js o Node.js y no desea desarrollar el backend en Python.
- **Decisión:** Implementar el backend y ETL de la aplicación en Node.js + TypeScript.
- **Consecuencias:** Usar AWS SDK for JavaScript v3, librerías compatibles con Node.js y TypeScript. No usar Boto3 ni pandas.
- **Validación:** Confirmar runtime Lambda compatible al momento del despliegue.

## ADR-002 — Frontend Next.js + TypeScript

- **Estado:** ACEPTADA
- **Contexto:** Se requiere una aplicación web nueva con vistas de alumno y entrenador.
- **Decisión:** Utilizar Next.js con App Router y TypeScript.
- **Consecuencias:** Definir modalidad de hosting compatible con las funciones concretas utilizadas. Tailwind CSS y Recharts son opciones previstas.

## ADR-003 — Arquitectura serverless para el MVP

- **Estado:** ACEPTADA
- **Contexto:** El proyecto prioriza aprendizaje AWS, optimización de costos y un MVP acotado.
- **Decisión:** Usar API Gateway, Lambda, S3, DynamoDB, Bedrock y SNS, sujeto a disponibilidad y costos en la cuenta real.
- **Consecuencias:** Evitar administrar servidores y recursos permanentemente encendidos.

## ADR-004 — No utilizar contenedores en producción para el MVP

- **Estado:** ACEPTADA
- **Contexto:** Se consultó si el proyecto utilizaría contenedores.
- **Decisión:** No utilizar Docker/ECS/EKS/Fargate en producción para el MVP. Docker queda como herramienta opcional de desarrollo local.
- **Consecuencias:** Lambda será el entorno de ejecución del backend. SAM se usará para IaC y puede utilizar Docker opcionalmente para pruebas locales.

## ADR-005 — AWS SAM como herramienta de infraestructura

- **Estado:** ACEPTADA
- **Contexto:** Se necesita infraestructura reproducible como código y se eligió mantener un stack serverless.
- **Decisión:** Utilizar AWS SAM para definir y desplegar recursos del backend.
- **Consecuencias:** Templates bajo `infrastructure/`; validar con `sam validate` y `sam build`. El despliegue real requiere aprobación.

## ADR-006 — Región objetivo us-east-2

- **Estado:** ACEPTADA
- **Contexto:** AWS informó que la región principal de la cuenta es `us-east-2` y que los servicios regionales fuera de la región principal están denegados. La especificación original mencionaba `us-east-1`.
- **Decisión:** Utilizar `us-east-2` (Ohio) para los recursos regionales del proyecto.
- **Consecuencias:** Verificar disponibilidad de Bedrock, modelo, Amplify y demás servicios en esa región. No intentar eludir la restricción con otra región.
- **Validación pendiente:** Confirmar región efectiva del perfil CLI y disponibilidad de servicios antes del despliegue.

## ADR-007 — No crear IAM Users ni grupos IAM para acceso interactivo

- **Estado:** ACEPTADA
- **Contexto:** La cuenta usa la experiencia de proyectos/Free Plan y el propietario informó que la creación de grupos no estaba disponible sin activar características avanzadas. Se decidió continuar sin crear un usuario IAM.
- **Decisión:** No crear IAM Users ni grupos IAM para el acceso interactivo del proyecto. Usar la identidad de proyecto existente y mecanismos temporales compatibles. Las funciones AWS tendrán roles de ejecución.
- **Consecuencias:** Validar CLI y permisos reales antes de automatizar. No crear Access Keys permanentes innecesarias.
- **Restricción:** No activar características avanzadas ni cambiar el plan sin autorización.

## ADR-008 — Mantener Free Plan y controlar costos

- **Estado:** ACEPTADA
- **Contexto:** El propietario identificó el plan como Free Plan y busca evitar costos innecesarios.
- **Decisión:** No cambiar a Paid Plan ni activar funcionalidades avanzadas. Mantener objetivo de presupuesto de USD 10/mes para el MVP, con alertas propuestas en USD 5 y USD 10.
- **Consecuencias:** La configuración real de Budgets debe verificarse. Las alertas no son límites duros. Revisar costos y elegibilidad de cada servicio.

## ADR-009 — Human-in-the-Loop para rutinas

- **Estado:** ACEPTADA
- **Contexto:** La propuesta original indica que el sistema no debe reemplazar el criterio profesional del entrenador.
- **Decisión:** La IA genera propuestas en `PENDIENTE_APROBACION`; solo el entrenador puede aprobar y activar la rutina como `VIGENTE`.
- **Consecuencias:** Mantener historial y validar la operación de aprobación. La IA no modifica directamente la rutina activa.

## ADR-010 — Monorepo con npm workspaces

- **Estado:** ACEPTADA
- **Contexto:** El proyecto separa frontend, backend, infraestructura y tipos compartidos, pero se gestiona en un solo repositorio.
- **Decisión:** Organizar el repositorio como monorepo mediante npm workspaces.
- **Consecuencias:** La estructura se implementará progresivamente. No crear directorios o paquetes sin una necesidad concreta.

## ADR-011 — Autonomía colaborativa del agente

- **Estado:** ACEPTADA
- **Contexto:** Se decidió crear un agente de proyecto compatible con ChatGPT y Claude.
- **Decisión:** El agente puede inspeccionar, editar código local, crear pruebas, ejecutar validaciones y actualizar documentación dentro de una tarea asignada. Requiere aprobación para despliegues, operaciones AWS reales, costos, cambios IAM, push/merge y acciones destructivas.
- **Consecuencias:** `AGENTS.md` es la fuente central; `CLAUDE.md` referencia esas instrucciones para Claude Code.

## ADR-012 — MVP de demostración sin autenticación completa

- **Estado:** ACEPTADA CON ALCANCE LIMITADO
- **Contexto:** La especificación original simplifica el acceso con un selector de rol y alumnos precargados para cumplir el alcance de 72 horas.
- **Decisión:** Se permite esa simplificación únicamente con datos ficticios en la demo.
- **Consecuencias:** No usar información real ni presentar la demo como lista para producción. Antes de producción, implementar autenticación, autorización y protección de datos.

## Decisiones pendientes

- Contrato de CSV.
- Umbrales de estancamiento y sobrecarga.
- Modelo Bedrock habilitado en `us-east-2`.
- Modalidad exacta de hosting de Next.js.
- Patrones de acceso definitivos de DynamoDB.
- Mecanismo de CI/CD compatible con la cuenta.
- Retención y eliminación de datos.
