# Maze Catalog

Каталог серіалів на основі відкритого API [TVMaze](https://www.tvmaze.com/api): картки з постерами, пошук за назвою, фільтр за жанром, сторінка з деталями та епізодами, світла й темна теми.

Стек: Vite, React, TypeScript, React Router, TanStack Query, CSS Modules. Інструменти: oxlint, Prettier, Vitest, Testing Library.

## Запуск

Потрібен Node.js 20 або новіший.

```sh
npm install
npm run dev        # dev-сервер на http://localhost:5173
```

## Команди

| Команда                | Що робить                                   |
| ---------------------- | ------------------------------------------- |
| `npm run dev`          | dev-сервер з гарячим перезавантаженням      |
| `npm run build`        | перевірка типів і продакшн-збірка в `dist/` |
| `npm run preview`      | локальний перегляд зібраної версії          |
| `npm run lint`         | oxlint                                      |
| `npm test`             | тести Vitest один раз                       |
| `npm run test:watch`   | тести в режимі спостереження                |
| `npm run format`       | форматування Prettier                       |
| `npm run format:check` | перевірка форматування                      |
