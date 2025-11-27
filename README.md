# !!! ACHTUNG. Изменения в admin-panel переписывают пути картинок ПЕРМАНЕНТНО !!!

## Работа с admin-panel.json

Изменения в `admin-panel.json` применяются к HTML файлам автоматически:
- При запуске `npm start` (dev-сервер) — изменения применяются перед запуском
- При работающем dev-сервере — изменения применяются автоматически при сохранении файла (через watch)
- При запуске `npm run build` (prod-сборка) — изменения применяются перед сборкой
- Можно применить изменения отдельно без полной сборки: `gulp copyAdminPanel`

Исходники путей можно найти по ссылке:

```shell
https://github.com/devBazylev/contest/blob/main/admin-panel.json
```

## Дополнительные команды

- `npm run preview` - позволяет посмотреть результат работы prod-версии сборки
- `npm run lint` - запускает все проверки (занимает длительное время):
  - `npm run lint:spaces` - проверяет отступы с помощью editorConfig
  - `npm run lint:markup` - проверяет HTML-разметку через W3C-валидатор
  - `npm run lint:html` - проверяет разметку по правилам linthtml
  - `npm run lint:bem` - проверяет правильное использование БЭМ в разметке
  - `npm run lint:styles` - проверяет проект на совместимость с stylelint
  - `npm run lint:scripts` - проверяет скрипты по правилам eslint
- `npm run optimize` - запускает все оптимизации изображений (занимает длительное время):
  - `npm run optimize:raster` - оптимизирует растровые изображения из `raw/images/` в `source/images/`
  - `npm run optimize:vector` - оптимизирует векторные изображения из `raw/images/` в `source/images/`

### Фавиконки

Варианты фавиконок форматов PNG и SVG следует размещать в `source/favicons/`.

Файлы `favicon.ico` и `manifest.webmanifest` — в `source/`:

```shell
└── source/
    ├── favicons/
    │   ├── 180.png
    │   ├── 192.png
    │   ├── 512.png
    │   └── icon.svg
    ├── favicon.ico
    └── manifest.webmanifest
```
