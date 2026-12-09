# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.


## AI 분석 API 연결

AI 서버를 실행한 뒤 프런트 프로젝트에서 `npm.cmd run dev`를 실행합니다.
Vite는 `/api` 요청을 기본적으로 `http://127.0.0.1:8770`으로 전달합니다.
AI 서버가 다른 주소에서 실행되면 프로젝트 루트의 `.env.local`에
`AI_API_UPSTREAM=http://서버주소:8770`을 설정하고 Vite를 다시 실행합니다.

프런트 주소의 `/api/health`를 열어 연결을 확인한 다음 JPG 또는 PNG를 올려 분석합니다.

## Docker 배포

Docker Desktop과 AI 서버가 같은 PC에 있는 경우 다음 명령을 사용합니다.

```sh
docker build -t road-analysis-fe .
docker run -d --name road-analysis-fe --restart unless-stopped -p 8080:80 road-analysis-fe
```

Nginx는 기본적으로 `http://host.docker.internal:8770`에 연결합니다.
AI 서버는 프런트 컨테이너에서 접근 가능해야 합니다. 별도 서버나 같은 Docker
네트워크의 AI 컨테이너를 사용한다면 `docker run`에
`-e AI_API_UPSTREAM=http://ai:8770`을 추가하고 `ai`를 실제 주소로 바꿉니다.
AI가 Linux 호스트에서 실행되는 경우 호스트 이름을 쓰려면
`--add-host=host.docker.internal:host-gateway`를 추가합니다.

배포 후 `http://localhost:8080/api/health`에서 AI 연결을 확인할 수 있습니다.
