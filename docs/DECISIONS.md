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

- **Estado:** REEMPLAZADA por [ADR-013](#adr-013--postgresql-y-prisma-como-persistencia-principal) y [ADR-014](#adr-014--monolito-modular-con-adaptadores-de-entrega). Se conserva el uso de API Gateway, Lambda, S3, Bedrock y SNS en la plataforma objetivo.
- **Contexto:** El proyecto prioriza aprendizaje AWS, optimización de costos y un MVP acotado.
- **Decisión:** Usar API Gateway, Lambda, S3, DynamoDB, Bedrock y SNS, sujeto a disponibilidad y costos en la cuenta real.
- **Consecuencias:** Evitar administrar servidores y recursos permanentemente encendidos.

## ADR-004 — No utilizar contenedores en producción para el MVP

- **Estado:** REEMPLAZADA como restricción permanente por [ADR-016](#adr-016--evolución-progresiva-hacia-contenedores-y-kubernetes). El despliegue de contenedores de producción sigue fuera de la etapa actual.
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

- **Estado:** ACEPTADA SOLO PARA DEMOSTRACIÓN. [ADR-015](#adr-015--identidad-y-autorización-multiusuario) define la dirección para usuarios reales.
- **Contexto:** La especificación original simplifica el acceso con un selector de rol y alumnos precargados para cumplir el alcance de 72 horas.
- **Decisión:** Se permite esa simplificación únicamente con datos ficticios en la demo.
- **Consecuencias:** No usar información real ni presentar la demo como lista para producción. Antes de producción, implementar autenticación, autorización y protección de datos.

## Decisiones pendientes

- Contrato de CSV.
- Umbrales de estancamiento y sobrecarga.
- Modelo Bedrock habilitado en `us-east-2`.
- Modalidad exacta de hosting de Next.js.
- Cardinalidades, consultas, unidades y restricciones pendientes del modelo PostgreSQL.
- Estrategia de conexión a PostgreSQL en AWS y elección de servicio administrado.
- Proveedor de identidad, relación entrenador-atleta y justificación de organizaciones y membresías.
- Mecanismo de CI/CD compatible con la cuenta.
- Retención y eliminación de datos reales. La expiración de 30 días para objetos `demo/` ya está definida y validada en el template local.

## ADR-013 — PostgreSQL y Prisma como persistencia principal

- **Estado** ACEPTADA. Implementación pendiente.
- **Contexto.** El diseño inicial Single-Table de DynamoDB agrupaba perfiles, métricas y rutinas. El producto V2 registra sesiones con ejercicios y series, mantiene historial y necesita relaciones verificables entre métricas, análisis, propuestas y decisiones.
- **Alternativas consideradas.** Mantener DynamoDB, usar PostgreSQL con SQL directo o adoptar PostgreSQL con Prisma. PostgreSQL aporta claves foráneas, consultas sobre relaciones y transacciones útiles para aprobar rutinas. Prisma aporta un esquema versionable, un cliente tipado y un flujo de migraciones. SQL directo reduciría dependencia del ORM a cambio de gestionar más partes del acceso a datos.
- **Decisión.** PostgreSQL reemplaza a DynamoDB como fuente principal. Empezar localmente y encapsular Prisma Schema, Prisma Client y Prisma Migrate en la infraestructura de persistencia. Cualquier persistencia dual o sincronización requiere otro ADR.
- **Consecuencias.** Diseñar antes las cardinalidades y el alcance de las consultas, versionar migraciones y usar una base PostgreSQL separada para pruebas. DynamoDB Single-Table queda como antecedente supersedido.
- **Costos y riesgos.** El entorno local usa recursos del equipo. Una base administrada puede sumar instancia, almacenamiento, I/O, copias y red. En Lambda los pools por entorno pueden agotar conexiones. Evaluar reutilización de cliente, concurrencia y alternativas de pooling con mediciones. Un proxy añade costos y su efectividad depende del patrón de conexiones.
- **Pendientes.** Versión de PostgreSQL y Prisma, modelo final, unidades, política de borrado, proveedor administrado, presupuesto de conexiones y compatibilidad con Free Plan en `us-east-2`. RDS PostgreSQL y RDS Proxy son opciones de evaluación. [Modelo propuesto](DATA_MODEL.md) · [Consideraciones de conexión](ARCHITECTURE.md#postgresql-desde-lambda)

## ADR-014 — Monolito modular con adaptadores de entrega

- **Estado** ACEPTADA. Implementación incremental pendiente.
- **Decisión.** Organizar los dominios de usuarios, atletas, ejercicios, entrenamientos, progreso, rutinas y análisis. Separar dominio, aplicación, infraestructura y entrega. Lambda, un futuro proceso Node.js, Prisma y los servicios AWS quedan detrás de límites explícitos.
- **Motivo y consecuencia.** Los mismos casos de uso se prueban y reutilizan entre runtimes. API Gateway y Lambda siguen siendo la entrada AWS inicial. Se conserva el procesamiento por eventos de S3 y la autorización y aprobación en los casos de uso. La división en servicios requeriría una necesidad demostrada.

## ADR-015 — Identidad y autorización multiusuario

- **Estado** ACEPTADA para aislamiento y autorización en el backend. Proveedor externo pendiente.
- **Decisión.** Relacionar una identidad externa verificada con un `User` interno y autorizar operaciones por recurso y actor. Evaluar Cognito. Usar datos ficticios hasta verificar los controles para datos reales.
- **Pendientes.** Alta y vinculación de cuentas, vínculo entrenador-atleta, roles de aprobación y necesidad de organizaciones y membresías. Antes de incorporar esta última capa, validar sus casos de uso y su impacto en el aislamiento.

## ADR-016 — Evolución progresiva hacia contenedores y Kubernetes

- **Estado** ACEPTADA como trayectoria. Despliegues pendientes de una decisión específica.
- **Decisión.** Docker y Docker Compose están aprobados para desarrollo y pruebas locales. El entorno deberá levantar PostgreSQL con volumen persistente y base de pruebas separada, ejecutar migraciones Prisma y permitir probar el backend y el frontend contra la base local. Se admiten procesos nativos y contenedores locales, con la configuración de conexión fuera del dominio. Kubernetes queda como objetivo de aprendizaje.
- **Motivo y costo.** Separar el runtime del núcleo de negocio permite comparar despliegues con el mismo backend. Antes de elegir un destino, comparar capacidad, costo fijo y variable, red, permisos y operación.
- **Límites.** ECR, ECS, Fargate y EKS quedan fuera de esta etapa. El despliegue de contenedores en AWS y la creación de otros recursos reales requieren aprobación específica. La implementación local se aborda por incrementos del backlog.

## ADR-017 — Modelo de dominio de T07.06

- **Fecha** 2026-12-16.
- **Estado** ACEPTADA. Esquema Prisma implementado y validado sin base conectada.
- **Contexto.** ADR-015 dejaba pendientes la relación entrenador-atleta y la necesidad de organizaciones. El propietario definió el dominio para completar el modelo relacional.
- **Decisión.**
  - Usuarios independientes que pueden pertenecer a varias organizaciones sin duplicar su identidad (modelo C).
  - Como máximo un perfil deportivo por usuario, con un historial único.
  - Las organizaciones administran membresías. Los roles se asignan por membresía, y una persona puede tener varios a la vez.
  - Los entrenadores acceden a deportistas solo mediante asignaciones explícitas, revocables y con permisos propios.
  - Edición con trazabilidad (política B) mediante `AuditEvent`.
  - Catálogo común de ejercicios con modalidades STRENGTH, CARDIO y MOBILITY.
  - Rutinas versionadas.
  - Entidades de análisis y propuestas de IA con una decisión humana final.
- **Alternativas consideradas.**
  - Un rol único por membresía: no admite a una persona que sea COACH y ATHLETE.
  - Tablas separadas para cardio y movilidad: duplican estructura sin un beneficio claro.
  - Permisos en una tabla genérica: complejidad innecesaria para cuatro permisos.
  - Varias revisiones por propuesta: no hay un caso de revisión en etapas.
- **Consecuencias.** Las reglas que Prisma no expresa se agregarán como CHECK e índices parciales en la primera migración. El aislamiento se aplica en cada consulta, sin depender de la pertenencia a una organización. Detalle en [DATA_MODEL.md](DATA_MODEL.md).
- **Validación pendiente.** Pruebas de integración contra PostgreSQL local con base de pruebas separada.
