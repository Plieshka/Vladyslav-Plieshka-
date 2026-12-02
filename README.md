# Paint Calculator

Калькулятор покраски автомобилей для маляров и автосервисов (ShineForge Auto Works).
React Native + Expo (SDK 58), TypeScript strict, Expo Router, Zustand, i18next (uk / ru / en).

> Работа идёт поэтапно; полный README (структура данных, «как добавить авто», EAS) появится на шаге 7.

## Команды

```bash
npm install
npm start          # Expo dev server (сканируйте QR в Expo Go)
npm test           # Jest
npm run typecheck  # tsc --noEmit
npm run lint       # expo lint
npm run check      # всё вместе
```

## Структура

- `src/app/` — экраны (Expo Router)
- `src/domain/` — чистая логика расчёта (без React)
- `src/data/` — репозиторий базы авто и хранилище
- `src/store/` — Zustand-сторы
- `src/i18n/` — переводы
- `src/ui/` — тема и базовые компоненты
- `data/cars/` — база авто (один файл = одна запись)
- `seed/` — исходные данные для импорта
