# Training Copilot AWS — Arquitectura técnica

**Versión:** 1.0  
**Estado:** Arquitectura objetivo del MVP  
**Región AWS objetivo:** `us-east-2` (Ohio)

## 1. Objetivo arquitectónico

Construir un MVP serverless, orientado a eventos y de bajo costo operativo, que procese registros de entrenamiento, calcule métricas determinísticas, genere diagnósticos asistidos por IA y permita al entrenador aprobar propuestas de rutina.

La arquitectura debe ser simple, reproducible y compatible con las restricciones de la cuenta AWS informadas por el propietario.

## 2. Stack aprobado

| Capa | Tecnología | Responsabilidad |
|---|---|---|
| Frontend | Next.js + TypeScript | Vistas Alumno y Entrenador |
| UI | Tailwind CSS; shadcn/ui si aporta valor | Componentes de interfaz |
| Gráficos | Recharts | Evolución y métricas |
| Backend | Node.js + TypeScript | Lógica de aplicación |
| API | API Gateway HTTP API | Endpoints HTTPS |
| Cómputo | AWS Lambda | Handlers HTTP y procesamiento ETL |
| Archivos | Amazon S3 | Almacenamiento de CSV |
| Persistencia | DynamoDB On-Demand | Perfiles, métricas, diagnósticos y rutinas |
| IA | Amazon Bedrock | Hallazgos y propuestas estructuradas |
| Notificaciones | Amazon SNS | Alertas al entrenador |
| Observabilidad | CloudWatch | Logs y métricas |
| IaC | AWS SAM | Infraestructura reproducible |
| SDK | AWS SDK for JavaScript v3 | Integración con servicios AWS |
| Validación | Zod | Contratos y respuestas |
| Testing | Vitest | Pruebas unitarias |
| CI/CD | GitHub Actions | Validación y automatización |
| Hosting | AWS Amplify, sujeto a validación | Publicación del frontend |

## 3. Diagrama lógico

```mermaid
flowchart TD
    U[Alumno / Entrenador] --> FE[Next.js + TypeScript]
    FE --> API[API Gateway HTTP API]
    API --> LAPI[Lambda API - Node.js]
    LAPI --> S3[S3 - CSV]
    S3 -->|ObjectCreated| ETL[Lambda ETL - Node.js]
    ETL --> RULES[Validación, métricas y motor de reglas]
    RULES --> BR[Amazon Bedrock]
    RULES --> DB[(DynamoDB)]
    BR --> VALIDATE[Validación JSON]
    VALIDATE --> DB
    RULES --> SNS[Amazon SNS]
    DB --> API
    FE --> APPROVE[Acción de aprobación]
    APPROVE --> API
    API --> DB
```

El diagrama representa la arquitectura objetivo, no recursos ya desplegados.

## 4. Flujo end-to-end

1. El frontend solicita una URL prefirmada.
2. API Gateway invoca una Lambda de API.
3. La Lambda genera una URL prefirmada de S3 con clave controlada y vencimiento limitado.
4. El navegador carga el archivo directamente a S3.
5. El evento `ObjectCreated` dispara la Lambda ETL.
6. La Lambda valida el archivo, parsea CSV y normaliza fechas.
7. La lógica determinística calcula métricas y evalúa reglas.
8. Se envía a Bedrock únicamente el resumen estadístico necesario.
9. La respuesta de Bedrock se valida mediante un esquema.
10. Los resultados y la propuesta se guardan en DynamoDB.
11. Si corresponde, se publica una notificación en SNS.
12. El entrenador revisa y aprueba la propuesta.
13. La rutina pasa a `VIGENTE` mediante una operación explícita y consistente.

## 5. Diseño de responsabilidades

### Frontend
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

## 6. Modelo de datos inicial DynamoDB

Tabla propuesta: `TrainingCopilotTable`  
Modo: On-Demand  
Claves: `PK` y `SK`.

| Entidad | PK | SK | Atributos iniciales |
|---|---|---|---|
| Perfil alumno | `TRAINER#demo` | `ATHLETE#{id}` | nombre, objetivo, estadoSemaforo, ultimaActualizacion |
| Métricas semanales | `ATHLETE#{id}` | `METRICS#{semana}` | volumenTotal, cargaCardio, ejerciciosClave1RM, deltaCargaPct |
| Diagnóstico/rutina | `ATHLETE#{id}` | `ROUTINE#{timestamp}` | estado, hallazgos, alertas, ejerciciosPropuestos |

Este modelo replica el diseño inicial de la especificación. Antes de implementarlo, documentar patrones de acceso, paginación, índices necesarios, consistencia, idempotencia y retención histórica. No agregar índices sin un patrón de consulta justificado.

## 7. Reglas de procesamiento

La especificación original propone:
- Volumen semanal.
- 1RM estimado mediante Epley: `peso × (1 + repeticiones / 30)`.
- Variación porcentual de carga.
- Clasificación Progresando, Estancado o Sobrecarga.

La implementación será Node.js + TypeScript. No se utilizarán Python, pandas ni Boto3 para el backend de la aplicación.

Los umbrales de estancamiento y sobrecarga están pendientes de definición por el propietario/criterio profesional. El agente no debe inventarlos.

## 8. Seguridad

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
- GitHub Actions para lint, typecheck, tests y builds.
- AWS SAM para infraestructura.
- Preferir OIDC para CI/CD si la cuenta lo soporta y el propietario lo aprueba.
- No almacenar Access Keys permanentes en GitHub.
- No ejecutar despliegues automáticos hasta contar con autorización.

## 12. Decisiones de costo

Priorizar servicios bajo demanda, limitar tokens, persistir diagnósticos, controlar reintentos, establecer retención de S3 y CloudWatch y evitar recursos permanentes.

No asumir que Serverless significa costo cero. Consultar precios y condiciones actuales antes de desplegar.

## 13. Decisiones aún abiertas

- Contrato definitivo del CSV.
- Umbrales cuantitativos de reglas.
- Patrones de acceso y esquema final de DynamoDB.
- Modelo Bedrock disponible en `us-east-2`.
- Hosting exacto de Next.js.
- Autenticación y autorización para una versión productiva.
- Compatibilidad de OIDC con la modalidad de cuenta.
- Políticas definitivas de retención y eliminación.
