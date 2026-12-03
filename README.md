# EventPlanner — Каталог подій та керування заходами

Підсумковий SPA-проєкт (Лабораторна робота №12, Варіант №16 / Тема №6 — **Event Planner**).

## Посилання
- **GitHub Repository:** https://github.com/rotaralex/event-planner
- **Live Demo (Deployed):** https://event-planner-rotaralex.vercel.app *(оновіть посилання після деплою на Vercel)*

## Технологічний стек
- **React 19** + **TypeScript** + **Vite**
- **React Router** (Declarative routing, route params `/events/:eventId`, query params `?q=&category=&sort=&page=`, lazy routes)
- **TanStack Query** (кешування, пагінація, dependent queries для організатора, optimistic updates для мутацій)
- **Zustand** + `persist` middleware (збереження обраного, власних подій, реєстрацій та теми у `localStorage`)
- **React Hook Form** + **Zod** (валідація форм створення/редагування подій та реєстрації квитків)

## Архітектура та розподіл стану
- **Feature-First структура:** код організовано за бізнес-функціональністю (`src/features/events/`), спільні модулі винесено в `src/shared/` та `src/app/`.
- **Repository Pattern:** `eventRepository.ts` ізолює UI від контрактів REST API (DummyJSON `/posts` та `/users`) і виконує мапінг DTO у доменні моделі `EventItem` та `Organizer`.
- **Server State vs Client/UI State:** серверні дані подій та організаторів керуються через **TanStack Query**; локальні стани користувача (обрані події, створені власноруч заходи, квитки, світла/темна тема) зберігаються в **Zustand** з персистентністю.

## Інструкція запуску
```bash
git clone [https://github.com/rotaralex/event-planner.git](https://github.com/rotaralex/event-planner.git)
cd event-planner
cp .env.example .env
npm install
npm run dev