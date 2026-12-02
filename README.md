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
npm run check      # validate-db + typecheck + lint + test
npm run validate-db  # проверка базы: seed/, data/cars/, data/templates/
npm run import-seed  # seed/*.json → data/cars/<make>_<model>_<year>.json + индекс
npm run build-index  # пересобрать data/index.generated.ts (запускается автоматически перед start/test)
```

## База авто (кратко)

- Один файл = одно авто: `data/cars/<make>_<model>_<year>.json` (имя файла = slug, проверяется валидатором).
- `data/templates/<bodyStyle>_<class>.json` — generic-шаблоны для «нет в базе» (расчёт помечается как приблизительный).
- Кузов (`bodyStyle`) берётся только из записи. Валидатор проверяет: число дверей = числу дверей в списке элементов,
  у купе/кабриолета нет задних дверей и есть `quarter_panel_left/right`, у пикапа есть `tailgate` и `bed_side_left/right`
  и нет `trunk_lid`, у SUV/универсала/минивэна есть `liftgate`, coef и area_m2 > 0, id уникальны и в snake_case.
- Стартовые данные (Camry 2020, Challenger 1970, F-150 2022, Mercedes C124 1995) — **оценочные**, помечены в `note`
  и требуют проверки мастером.

## Структура

- `src/app/` — экраны (Expo Router)
- `src/domain/` — чистая логика расчёта (без React)
- `src/data/` — репозиторий базы авто и хранилище
- `src/store/` — Zustand-сторы
- `src/i18n/` — переводы
- `src/ui/` — тема и базовые компоненты
- `data/cars/` — база авто (один файл = одна запись)
- `seed/` — исходные данные для импорта
