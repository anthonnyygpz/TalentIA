# TalentIA 🧠

Aplicación web para la predicción y análisis de talento, construida con **React 19**, **TypeScript** y **Vite**.

---

## 📋 Prerrequisitos

Antes de instalar el proyecto, asegúrate de tener instalado lo siguiente:

- **Node.js** `>= 18.x` — [Descargar](https://nodejs.org/)
- **pnpm** `>= 8.x` (gestor de paquetes recomendado) — [Instalar pnpm](https://pnpm.io/installation)

> También puedes usar `npm` o `yarn`, pero este proyecto usa `pnpm-lock.yaml`, por lo que se recomienda `pnpm` para garantizar versiones exactas de dependencias.

---

## 🚀 Instalación

### 1. Clonar el repositorio

```bash
git clone https://github.com/anthonnyygpz/TalentIA.git
cd TalentIA
```

### 2. Instalar dependencias

```bash
pnpm install
```

Si prefieres usar `npm`:

```bash
npm install
```

### 3. Iniciar el servidor de desarrollo

```bash
pnpm dev
```

O con `npm`:

```bash
npm run dev
```

La aplicación estará disponible en [http://localhost:5173](http://localhost:5173)

---

## 🛠️ Scripts disponibles

| Comando         | Descripción                                       |
|-----------------|---------------------------------------------------|
| `pnpm dev`      | Inicia el servidor de desarrollo con HMR          |
| `pnpm build`    | Compila TypeScript y genera el bundle de producción |
| `pnpm preview`  | Sirve el build de producción localmente           |
| `pnpm lint`     | Ejecuta ESLint para analizar el código            |

---

## 🏗️ Stack tecnológico

- **[React 19](https://react.dev/)** — Biblioteca de UI con React Compiler habilitado
- **[TypeScript](https://www.typescriptlang.org/)** — Tipado estático
- **[Vite 8](https://vite.dev/)** — Build tool y servidor de desarrollo ultrarrápido
- **[Tailwind CSS v4](https://tailwindcss.com/)** — Framework de estilos utilitario
- **[Lucide React](https://lucide.dev/)** — Iconos
- **[XLSX](https://www.npmjs.com/package/xlsx)** — Lectura y escritura de archivos Excel
- **[React Hot Toast](https://react-hot-toast.com/)** — Notificaciones

---

## 📁 Estructura del proyecto

```
prediction_screen/
├── public/              # Archivos estáticos
├── src/                 # Código fuente de la aplicación
│   ├── components/      # Componentes reutilizables
│   ├── pages/           # Páginas / vistas
│   └── main.tsx         # Punto de entrada
├── index.html           # HTML principal
├── vite.config.ts       # Configuración de Vite
├── tsconfig.json        # Configuración de TypeScript
└── package.json         # Dependencias y scripts
```

---

## 📄 Licencia

Este proyecto es privado. Todos los derechos reservados.
