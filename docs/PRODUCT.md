# Training Copilot AWS — Producto y análisis funcional

- **Versión** 2.0
- **Estado** Dirección de producto aprobada. Funcionalidades planificadas salvo la evidencia registrada en el estado del proyecto.
- **Fuente funcional** `Planificación y Análisis del Sistema — Copiloto de Entrenamientos AWS.pdf` y actualización arquitectónica del propietario.

## 1. Descripción del producto

Training Copilot AWS es una aplicación multiusuario para registrar entrenamientos completos, consultar la evolución histórica y recibir recomendaciones de rendimiento. Sirve a atletas y entrenadores autorizados, con una posible evolución hacia gimnasios y clubes.

En estos entornos, los entrenadores gestionan muchos alumnos y necesitan revisar registros semanales para identificar progreso, estancamientos, desequilibrios de volumen y posibles señales de sobrecarga. La revisión manual de planillas dificulta escalar el seguimiento individual.

La plataforma centraliza los registros de entrenamiento, calcula métricas objetivas, identifica alertas y genera propuestas de actualización de rutinas mediante inteligencia artificial generativa.

## 2. Propuesta de valor y principio de diseño

El sistema aumenta la capacidad operativa del entrenador sin reemplazar su criterio profesional.

**Human-in-the-Loop:** el sistema analiza, diagnostica y redacta una propuesta estructurada. El entrenador debe revisarla y aprobarla explícitamente antes de actualizar la rutina vigente.

La IA no debe activar rutinas por su cuenta ni emitir diagnósticos médicos. Las alertas son indicadores de entrenamiento y deben interpretarse profesionalmente.

## 3. Usuarios y experiencia del MVP

### 3.1 Vista Alumno

El alumno podrá:

- Gestionar su perfil deportivo.
- Crear sesiones, elegir ejercicios de un catálogo y registrar series, repeticiones, peso y otras métricas aprobadas.
- Consultar su historial de sesiones completas y sus estadísticas.
- Cargar un CSV de entrenamientos.
- Cargar un conjunto de datos ficticio de demostración.
- Visualizar evolución semanal.
- Consultar volumen de entrenamiento.
- Consultar fuerza estimada.
- Consultar carga total y variaciones.
- Leer el diagnóstico actual.
- Consultar la rutina vigente.

### 3.2 Vista Entrenador

El entrenador podrá:

- Consultar un panel de los atletas para los que tenga autorización.
- Identificar estados mediante un indicador tipo semáforo.
- Seleccionar un alumno y revisar sus métricas.
- Consultar diagnóstico, hallazgos y alertas.
- Revisar una propuesta de ajuste de rutina.
- Aprobar o rechazar la propuesta.
- Consultar la rutina vigente.

### 3.3 Acceso multiusuario y demostración

Cada persona real tendrá una identidad vinculada a un usuario persistido. El backend autorizará las consultas, los cambios y las aprobaciones para el atleta solicitado. La relación entrenador-atleta y quién puede aprobar cada propuesta quedan por definir.

**Histórico de V1.** El selector de rol con alumnos precargados se conserva como opción de demostración con datos ficticios. La estrategia para usuarios reales está en la [arquitectura V2](ARCHITECTURE.md#8-seguridad-y-autorización-multiusuario).

Gimnasios y clubes son un caso de evolución. Se evaluarán organizaciones y membresías cuando haya requisitos concretos de delegación, roles y aislamiento. El alcance inicial se centra en usuarios y atletas autorizados.

## 4. Requerimientos funcionales

| ID | Módulo | Requerimiento |
|---|---|---|
| RF-01 | Ingesta de datos | Permitir subir un CSV de entrenamientos mediante URL prefirmada de S3 o cargar un dataset de demostración. |
| RF-02 | Procesamiento ETL | Al almacenarse un CSV, validar el formato, normalizar fechas y calcular métricas semanales: volumen total, 1RM estimado y variación porcentual de carga. |
| RF-03 | Motor de reglas | Clasificar el estado del alumno como Progresando, Estancado o Sobrecarga. |
| RF-04 | Diagnóstico y rutina IA | Enviar un resumen estadístico a Amazon Bedrock y obtener JSON estructurado con hallazgos, alertas y una propuesta de actualización de rutina. |
| RF-05 | Notificación proactiva | Ante Estancamiento o Sobrecarga, enviar una notificación por correo al entrenador mediante Amazon SNS. |
| RF-06 | Aprobación de rutina | Permitir que el entrenador revise y apruebe la propuesta, actualizando la rutina vigente en la base de datos. |
| RF-07 | Visualización | Mostrar gráficos, evolución semanal y rutina activa en las vistas Alumno y Entrenador. |
| RF-08 | Usuarios y perfiles | Vincular identidad y usuario. Mantener perfiles deportivos y acceso autorizado por atleta. |
| RF-09 | Registro directo | Registrar sesiones, ejercicios ordenados y series con repeticiones y peso cuando correspondan. |
| RF-10 | Historial | Consultar sesiones previas y tendencias de rendimiento sin perder el historial al cambiar una rutina o el catálogo. |

## 5. Estados de entrenamiento

- `PROGRESANDO`: el alumno muestra progreso según criterios acordados.
- `ESTANCADO`: no se observa mejora en ejercicios clave durante semanas consecutivas, según umbrales acordados.
- `SOBRECARGA`: se observa un salto brusco de volumen semanal, según umbrales acordados.

La especificación funcional describe los estados, pero no define umbrales numéricos. Esos valores deben ser acordados y documentados antes de implementar el motor de reglas. No deben ser inventados por el agente.

## 6. Métricas previstas

### Volumen semanal
Agregación semanal del volumen de entrenamiento. La definición exacta por tipo de ejercicio, unidad y tratamiento de cardio debe precisarse en el contrato del CSV.

### 1RM estimado
La especificación propone la fórmula de Epley:

`1RM estimado = peso × (1 + repeticiones / 30)`

Debe validarse el rango de repeticiones y los casos donde la fórmula no resulte apropiada.

### Variación porcentual de carga
Comparación de carga entre períodos. Deben definirse período base, unidades y comportamiento cuando falten semanas o datos.

## 7. Requerimientos no funcionales

- **Costos.** Empezar con PostgreSQL local. Evaluar los costos fijos y variables antes de autorizar servicios administrados.
- **Seguridad.** Aplicar mínimo privilegio, autorización de backend y pruebas de aislamiento entre usuarios. Usar datos ficticios hasta verificar estos controles.
- **Consumo de IA:** limitar tokens y persistir diagnósticos para evitar invocaciones repetidas.
- **Disponibilidad:** verificar disponibilidad regional de cada servicio y modelo.
- **Despliegue reproducible:** definir infraestructura como código.
- **CORS:** configurar explícitamente los orígenes y métodos necesarios en API y S3.
- **Calidad de datos:** validar archivos, registros y respuestas externas.
- **Observabilidad:** registrar fallos y eventos relevantes con retención controlada.

## 8. Criterios de aceptación del MVP

El núcleo local debe registrar sesiones, ejercicios y series, preservar el historial y permitir consultas y métricas por atleta. Antes de incorporar usuarios reales se debe verificar autenticación y autorización, incluidas solicitudes con identificadores de otro usuario.

El flujo de importación y recomendaciones conserva estos criterios:

1. El alumno puede cargar un CSV de prueba.
2. El archivo llega a S3 mediante URL prefirmada.
3. La carga inicia automáticamente el procesamiento.
4. El ETL valida el CSV y calcula métricas.
5. El motor de reglas determina un estado con umbrales aprobados.
6. El sistema solicita a Bedrock un diagnóstico estructurado cuando la integración esté disponible.
7. La respuesta de IA se valida antes de persistirse o mostrarse.
8. Se guarda la propuesta en estado `PENDIENTE_APROBACION`.
9. SNS notifica al entrenador ante los estados configurados, si la integración está habilitada.
10. El entrenador puede aprobar la propuesta.
11. La rutina vigente se actualiza conservando el historial.
12. El frontend muestra gráficos, estado, diagnóstico y rutina.
13. Se validan casos de error principales.
14. El proceso de infraestructura es reproducible mediante AWS SAM.

## 9. Fuera de alcance inicial

- Implementar Cognito y manejar datos reales durante la fase de diseño y demostración local.
- Implementar un SaaS multi-tenant completo antes de justificar organizaciones, membresías y sus reglas de acceso.
- Diagnóstico médico o recomendaciones clínicas.
- Activación autónoma de rutinas por IA.
- Integraciones con wearables, pagos o plataformas externas.
- Entrenamiento de modelos propios.
- Desplegar Kubernetes, EKS o contenedores de producción en esta etapa. Docker Compose para PostgreSQL local forma parte de la evolución aprobada.
- Funcionalidades no necesarias para demostrar el flujo principal.

## 10. Trazabilidad de fuente y decisiones

La especificación original describe Lambda ETL en Python y menciona `us-east-1` para Bedrock. Decisiones posteriores del propietario establecen:
- Backend de la aplicación en Node.js + TypeScript, no Python.
- Región principal de cuenta `us-east-2` (Ohio), debido a restricciones regionales informadas por AWS.

La V2 mantiene el CSV, las métricas, la clasificación, Bedrock, SNS y la aprobación humana. Agrega el registro directo de entrenamientos y la evolución multiusuario. Las decisiones técnicas y sus reemplazos están en [DECISIONS.md](DECISIONS.md).
