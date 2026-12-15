# Training Copilot AWS — Arquitectura técnica

- **Versión** 2.0
- **Estado** Arquitectura objetivo aprobada. El estado implementado figura en [PROJECT_STATUS.md](PROJECT_STATUS.md).
- **Región AWS objetivo** `us-east-2` (Ohio)

## 1. Objetivo arquitectónico

Construir un monolito modular que registre y procese entrenamientos, calcule métricas determinísticas y permita revisar propuestas asistidas por IA. PostgreSQL será la fuente de verdad del producto. AWS conserva la entrada HTTP, el almacenamiento de CSV y las integraciones asíncronas. El núcleo de negocio podrá ejecutarse mediante adaptadores de Lambda o desde un proceso Node.js en contenedor.

La arquitectura debe ser simple, reproducible y compatible con las restricciones de la cuenta AWS informadas por el propietario.

## 2. Stack aprobado

| Capa | Tecnología | Responsabilidad |
|---|---|---|
| Frontend | Next.js, React, App Router y TypeScript | Vistas Alumno y Entrenador |
| UI | Tailwind CSS; shadcn/ui si aporta valor | Componentes de interfaz |
| Gráficos | Recharts | Evolución y métricas |
| Backend | Node.js 22 y TypeScript | Monolito modular con casos de uso independientes del runtime |
| API | API Gateway HTTP API | Endpoints HTTPS |
| Cómputo inicial en AWS | AWS Lambda | Adaptadores HTTP y de eventos para el mismo backend |
| Archivos | Amazon S3 | Almacenamiento de CSV |
| Persistencia principal | PostgreSQL y Prisma ORM | Datos relacionales, Prisma Schema, Prisma Client y migraciones versionadas |
| IA | Amazon Bedrock | Hallazgos y propuestas estructuradas |
| Notificaciones | Amazon SNS | Alertas al entrenador |
| Observabilidad | CloudWatch | Logs y métricas |
| Identidad AWS | IAM | Roles y permisos de mínimo privilegio |
| Identidad de usuarios | Cognito, candidato a evaluar | Autenticación externa vinculada a `User` |
| Entorno local | Docker y Docker Compose, aprobados | PostgreSQL persistente, migraciones Prisma y base separada para pruebas. Implementación pendiente. |
| IaC | AWS SAM | Infraestructura reproducible |
| SDK | AWS SDK for JavaScript v3 | Integración con servicios AWS |
| Validación | Zod | Contratos y respuestas |
| Testing | Vitest | Pruebas unitarias |
| CI/CD | GitHub Actions | Validación y automatización |
| Hosting | AWS Amplify, sujeto a validación | Publicación del frontend |

## 3. Diagrama lógico

```mermaid
flowchart LR
    FE["Next.js"] --> API["API Gateway HTTP API"]
    API --> HTTP["Entrega HTTP en Lambda"]
    FE -->|CSV por URL prefirmada| S3["S3 privado"]
    S3 -->|ObjectCreated| ETL["Entrega de eventos en Lambda"]
    HTTP --> APP["Casos de uso del monolito modular"]
    ETL --> APP
    NODE["Proceso Node.js en contenedor futuro"] -.-> APP
    APP --> DOM["Dominio y reglas determinísticas"]
    APP --> REPO["Adaptador de persistencia Prisma"]
    REPO --> DB[("PostgreSQL")]
    APP --> AI["Adaptador Bedrock"]
    APP --> SNS["Adaptador SNS"]
    HTTP -.-> CW["CloudWatch"]
    ETL -.-> CW
```

El diagrama muestra el objetivo, con PostgreSQL primero en local. La conectividad administrada para que Lambda llegue a PostgreSQL en AWS sigue en evaluación.

## 4. Flujo end-to-end

El registro directo carga una sesión, sus ejercicios y series desde el frontend mediante un caso de uso autenticado. El backend valida el actor y el atleta y persiste el conjunto en una transacción. El historial y las métricas consultan los datos del atleta autorizado.

El flujo de importación mantiene los siguientes pasos.

1. El frontend solicita una URL prefirmada.
2. API Gateway invoca una Lambda de API.
3. La Lambda genera una URL prefirmada de S3 con clave controlada y vencimiento limitado.
4. El navegador carga el archivo directamente a S3.
5. El evento `ObjectCreated` dispara la Lambda ETL.
6. La Lambda delega en un caso de uso que valida el CSV, lo normaliza y persiste las sesiones de forma idempotente. El evento identifica un objeto cuya asociación con un atleta ya fue autorizada al emitir la URL.
7. La lógica determinística calcula métricas y evalúa reglas.
8. Se envía a Bedrock únicamente el resumen estadístico necesario.
9. La respuesta de Bedrock se valida mediante un esquema.
10. PostgreSQL conserva las métricas, el análisis validado y la propuesta con su procedencia y estado.
11. Si corresponde, se publica una notificación en SNS.
12. El entrenador revisa y aprueba la propuesta.
13. Una transacción registra la decisión humana y, si se aprueba, cambia el plan vigente y preserva el anterior.

## 5. Diseño de responsabilidades

Organizar el backend por `users`, `athletes`, `exercises`, `workouts`, `progress`, `routines` y `ai-analysis`. `organizations` se incorpora si se valida ese modelo. Mantener módulos dentro de un monolito con contratos claros.

| Capa | Responsabilidad |
| --- | --- |
| Domain | Entidades, invariantes y reglas deportivas puras. |
| Application | Casos de uso, autorización por recurso, coordinación y contratos de persistencia donde aporten valor. |
| Infrastructure | Prisma, configuración de conexiones, repositorios y adaptadores para S3, Bedrock y SNS. |
| Delivery | Convierte HTTP o eventos de Lambda en entradas de aplicación. Un proceso Node.js futuro puede usar los mismos casos de uso. |

Los casos de uso reciben dependencias mediante contratos de aplicación. Los tipos de Prisma, Lambda y AWS SDK quedan en sus adaptadores.

### Frontend
- Registro directo de entrenamientos, catálogo y consultas del historial.
- Formularios y validaciones de experiencia de usuario.
- Solicitud de URL prefirmada.
- Carga directa a S3.
- Visualización de métricas y diagnósticos.
- Interfaz de aprobación.

El frontend no debe contener secretos ni credenciales AWS. Las variables `NEXT_PUBLIC_*` se consideran públicas.

### Lambda de API
- Generar URL prefirmada.
- Consultar métricas, diagnósticos y rutinas.
- Validar solicitudes.
- Ejecutar la operación de aprobación.
- Aplicar controles de autorización que correspondan al nivel de autenticación implementado.

### Lambda ETL
- Leer el objeto desde S3.
- Validar tamaño, estructura y contenido.
- Parsear y normalizar registros.
- Calcular métricas.
- Aplicar reglas determinísticas.
- Invocar Bedrock cuando esté habilitado.
- Validar y persistir resultados.
- Publicar notificaciones si corresponde.

Separar internamente la lógica de dominio de los handlers AWS para facilitar pruebas.

## 6. Persistencia relacional

PostgreSQL guarda el registro operativo y su historial. Prisma define el esquema, genera Prisma Client y aplica migraciones versionadas. Los casos de uso consultan mediante repositorios cuando ese contrato aporta desacoplamiento o capacidad de prueba. El diseño de claves, restricciones, cardinalidades e índices está en [DATA_MODEL.md](DATA_MODEL.md).

### Diseño V1 supersedido

El siguiente diseño Single-Table de DynamoDB se conserva como antecedente de [ADR-013](DECISIONS.md#adr-013--postgresql-y-prisma-como-persistencia-principal).

Tabla propuesta: `TrainingCopilotTable`  
Modo: On-Demand  
Claves: `PK` y `SK`.

| Entidad | PK | SK | Atributos iniciales |
|---|---|---|---|
| Perfil alumno | `TRAINER#demo` | `ATHLETE#{id}` | nombre, objetivo, estadoSemaforo, ultimaActualizacion |
| Métricas semanales | `ATHLETE#{id}` | `METRICS#{semana}` | volumenTotal, cargaCardio, ejerciciosClave1RM, deltaCargaPct |
| Diagnóstico/rutina | `ATHLETE#{id}` | `ROUTINE#{timestamp}` | estado, hallazgos, alertas, ejerciciosPropuestos |

Esta tabla registra el diseño inicial sin implementación. La V2 traslada las entidades centrales al modelo relacional y conserva la revisión de patrones de acceso, paginación, consistencia, idempotencia y retención histórica.

## 7. Reglas de procesamiento

La especificación original propone:
- Volumen semanal.
- 1RM estimado mediante Epley: `peso × (1 + repeticiones / 30)`.
- Variación porcentual de carga.
- Clasificación Progresando, Estancado o Sobrecarga.

La implementación será Node.js + TypeScript. No se utilizarán Python, pandas ni Boto3 para el backend de la aplicación.

Los umbrales de estancamiento y sobrecarga están pendientes de definición por el propietario/criterio profesional. El agente no debe inventarlos.

## 8. Seguridad y autorización multiusuario

Evaluar Cognito User Pools como proveedor de identidad. El adaptador de entrada validaría firma, emisor, vigencia, tipo de token y audiencia o cliente según corresponda. El identificador externo estable se vincularía por emisor y sujeto a un `User` interno. La selección del proveedor, el alta y la recuperación de cuentas requieren una decisión posterior. [Validación de tokens de Cognito](https://docs.aws.amazon.com/cognito/latest/developerguide/amazon-cognito-user-pools-using-tokens-verifying-a-jwt.html)

Los casos de uso autorizan cada lectura, escritura y aprobación usando el actor autenticado y el recurso solicitado. Las consultas aplican el alcance autorizado en la base de datos. Un `athleteId` u `organizationId` del frontend es un selector, y sus permisos se verifican del lado del servidor. Para una importación asíncrona, conservar la asociación confiable entre objeto y atleta. Los entrenadores requieren una relación autorizada explícita que se diseñará antes de habilitar ese acceso. Si se incorporan organizaciones, validar membresía y alcance en cada operación.

- Bucket S3 privado.
- URLs prefirmadas de duración limitada.
- Claves de objeto controladas por el backend.
- Validación del contenido real del CSV, no solo extensión o MIME type.
- Límites de tamaño y registros.
- Roles IAM separados y de mínimo privilegio.
- Variables de entorno sin secretos en frontend.
- Validación de solicitudes y respuestas externas.
- CORS explícito; CORS no es autenticación.
- No utilizar datos reales en el MVP sin autenticación y autorización adecuadas.
- No registrar información personal innecesaria.
- Human-in-the-Loop para activar rutinas.

## 9. Región y disponibilidad

La región objetivo es `us-east-2` (Ohio). AWS informó que la región principal de la cuenta es `us-east-2` y que los servicios regionales fuera de la región principal están denegados.

La especificación original mencionaba `us-east-1` para Bedrock. Esa indicación queda reemplazada por la restricción de cuenta posterior. Antes de diseñar la integración, verificar:
- Disponibilidad de Bedrock en `us-east-2`.
- Modelo accesible y habilitado.
- Permisos de invocación.
- Límites y precios.
- Disponibilidad de Amplify y los demás servicios en esa región/cuenta.

No cambiar a otra región como workaround sin autorización y verificación de restricciones.

## 10. Hosting del frontend

AWS Amplify es la opción preferida inicialmente, pero debe validarse el soporte de la modalidad concreta de Next.js y sus costos.

Si el MVP puede funcionar como frontend estático, evaluar exportación estática. Si requiere SSR u otras funciones de servidor, validar el modelo de hosting de Amplify antes de comprometer la arquitectura.

No asumir que cualquier función de Next.js está disponible en cualquier modo de hosting.

## 11. DevOps

- Monorepo con npm workspaces.
- GitHub como repositorio.
- Incorporar Prisma Client y Prisma Migrate por etapas. Ejecutar migraciones como operación explícita con un usuario distinto del runtime cuando corresponda.
- ECR, ECS/Fargate y EKS quedan fuera de esta etapa. Kubernetes sigue como objetivo de aprendizaje. Cualquier despliegue de contenedores en AWS requiere una aprobación separada.
- GitHub Actions para lint, typecheck, tests y builds.
- AWS SAM para infraestructura.
- Preferir OIDC para CI/CD si la cuenta lo soporta y el propietario lo aprueba.
- No almacenar Access Keys permanentes en GitHub.
- No ejecutar despliegues automáticos hasta contar con autorización.

### Desarrollo y pruebas locales

Docker Compose levantará PostgreSQL con un volumen nombrado para los datos de desarrollo. Reiniciar o recrear el servicio con el mismo volumen debe mantener los registros. La futura configuración documentará el arranque reproducible, cómo verificar que PostgreSQL esté listo y cómo ejecutar las migraciones versionadas de Prisma. Las pruebas de integración usarán una base separada de la de desarrollo. [Volúmenes de Docker](https://docs.docker.com/engine/storage/volumes/) · [Flujo de migraciones de Prisma](https://www.prisma.io/docs/orm/prisma-migrate/workflows/development-and-production)

El backend y el frontend pueden ejecutarse nativamente o en contenedores locales. El backend recibe la conexión de PostgreSQL por configuración de entorno y encapsula Prisma en infraestructura. El frontend prueba el flujo a través de la API del backend. El dominio y los casos de uso son los mismos para ambos modos de ejecución.

## 12. Decisiones de costo

Priorizar servicios bajo demanda, limitar tokens, persistir diagnósticos, controlar reintentos, establecer retención de S3 y CloudWatch y evitar recursos permanentes.

No asumir que Serverless significa costo cero. Consultar precios y condiciones actuales antes de desplegar.

### PostgreSQL desde Lambda

La etapa actual se concentra en PostgreSQL local. Para AWS, evaluar RDS PostgreSQL con conexión directa y pool acotado, o RDS Proxy si la carga lo justifica. Un contenedor Node.js de vida larga sigue siendo una opción para el mismo backend si el patrón de carga lo favorece.

En Lambda, reutilizar Prisma Client fuera del handler cuando el entorno siga disponible. Cada entorno puede abrir su propio pool. Aproximar el máximo sumando `entornos concurrentes × conexiones por pool` por función y reservar margen para migraciones y administración. Definir límites de concurrencia y timeouts según mediciones. Revisar VPC, subredes, grupos de seguridad, TLS, secretos y una ruta aprobada para las migraciones. Si se evalúa RDS Proxy, medir reutilización efectiva y *session pinning* con el driver y las transacciones reales. [Conexiones de Prisma](https://www.prisma.io/docs/orm/prisma-client/setup-and-configuration/databases-connections) · [Pinning de RDS Proxy](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/rds-proxy-pinning.html)

Estimar instancia, almacenamiento, I/O según configuración, copias, transferencia, red y secretos. Un proxy suma su propio costo. Verificar elegibilidad en Free Plan y `us-east-2` antes de decidir. [Precios de RDS PostgreSQL](https://aws.amazon.com/rds/postgresql/pricing/) · [Precios de RDS Proxy](https://aws.amazon.com/rds/proxy/pricing/)

## 13. Decisiones aún abiertas

- Contrato definitivo del CSV.
- Umbrales cuantitativos de reglas.
- Cardinalidades, restricciones, unidades, política de borrado e índices del modelo PostgreSQL.
- Relación entrenador-atleta, necesidad de organizaciones y membresías, y autorización por recurso.
- Modalidad de PostgreSQL administrado, presupuesto de conexiones y necesidad de un proxy.
- Modelo Bedrock disponible en `us-east-2`.
- Hosting exacto de Next.js.
- Autenticación y autorización para una versión productiva.
- Compatibilidad de OIDC con la modalidad de cuenta.
- Políticas definitivas de retención y eliminación.
