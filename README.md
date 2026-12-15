# training-copilot-aws

Training Copilot AWS es una aplicación para gimnasios, clubes y entrenadores que centraliza el historial de entrenamiento de alumnos, calcula métricas objetivas, identifica posibles estancamientos o saltos bruscos de carga y propone ajustes de rutina mediante inteligencia artificial generativa.

## Estructura

| Ruta             | Responsabilidad                                         |
| ---------------- | ------------------------------------------------------- |
| `apps/frontend`  | Frontend con Next.js App Router y TypeScript.           |
| `apps/backend`   | Backend con Node.js y TypeScript para AWS Lambda.       |
| `packages/types` | Contratos TypeScript compartidos.                       |
| `infrastructure` | Plantilla AWS SAM para la API HTTP y su función Lambda. |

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

Consulta el [backlog](docs/BACKLOG.md) y el [estado del proyecto](docs/PROJECT_STATUS.md).
