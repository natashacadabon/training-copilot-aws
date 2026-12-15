# training-copilot-aws

Training Copilot AWS es una aplicación multiusuario para registrar entrenamientos, consultar el historial y recibir recomendaciones de rendimiento. Los atletas consultan sus métricas y los entrenadores autorizados revisan las propuestas antes de activar una rutina.

## Stack

- **Disponible hoy.** Next.js con React y App Router, Node.js 22 y TypeScript, npm workspaces, Vitest y AWS SAM. La plantilla local define `GET /health` y el bucket privado de CSV.
- **Dirección V2.** Monolito modular con PostgreSQL como base principal y Prisma para persistencia y migraciones. Docker y Docker Compose están aprobados para el entorno local de desarrollo y pruebas, cuya implementación sigue pendiente. El frontend y el backend podrán ejecutarse nativamente o en contenedores locales.

## Estructura

| Ruta             | Responsabilidad                                         |
| ---------------- | ------------------------------------------------------- |
| `apps/frontend`  | Frontend con Next.js App Router y TypeScript.           |
| `apps/backend`   | Backend con Node.js y TypeScript para AWS Lambda.       |
| `packages/types` | Contratos TypeScript compartidos.                       |
| `infrastructure` | Plantilla AWS SAM para API HTTP, Lambda y el bucket S3. |

Los workspaces comparten un `package-lock.json` en la raíz. El backend importa `HealthResponse` como tipo desde `@training-copilot/types`. El paquete de tipos se consume durante la compilación y no genera JavaScript.

## Desarrollo local

Usa Node.js 22 (desde 22.13) y npm 10 o posterior. Desde la raíz del repositorio:

```sh
npm ci
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000). Para ejecutar las comprobaciones de calidad, la prueba del backend y la compilación:

```sh
npm run check
npm test
npm run build
```

`npm run format` aplica Prettier. `npm run start --workspace=@training-copilot/frontend` sirve la compilación de producción de Next.js.

## Backend y AWS SAM

Con AWS SAM CLI disponible, ejecuta desde la raíz:

```sh
npm run build --workspace=@training-copilot/backend
sam validate --lint --template-file infrastructure/template.yaml --region us-east-2
sam build --template-file infrastructure/template.yaml --region us-east-2
```

La plantilla empaqueta el JavaScript compilado en `apps/backend/dist`. El handler solo devuelve el estado de salud y no llama a servicios de AWS. Puedes invocarlo localmente con Node.js:

```sh
node --input-type=module -e "import { handler } from './apps/backend/dist/health.mjs'; console.log(await handler());"
```

Con Docker en ejecución en modo de contenedores Linux, inicia la API emulada con `sam local start-api --template-file .aws-sam/build/template.yaml --region us-east-2`. Luego consulta [http://127.0.0.1:3000/health](http://127.0.0.1:3000/health). La ruta devuelve HTTP `200` y `{"status":"ok"}`. Si el frontend está usando el puerto `3000`, agrega `--port 3001` al comando de SAM y consulta `/health` en ese puerto.

## Seguimiento

Consulta la [arquitectura V2](docs/ARCHITECTURE.md), el [modelo relacional propuesto](docs/DATA_MODEL.md), el [backlog](docs/BACKLOG.md) y el [estado del proyecto](docs/PROJECT_STATUS.md).
