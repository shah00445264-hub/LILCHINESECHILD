# Дизайн-система Vet

Источник экранов и токенов: [драфт «проектирование клиентского опыта» в Figma](https://www.figma.com/design/bspRNIJPUbAC75O7XlhNmN/%D0%BF%D1%80%D0%BE%D0%B5%D0%BA%D1%82%D0%B8%D1%80%D0%BE%D0%B2%D0%B0%D0%BD%D0%B8%D0%B5-%D0%BA%D0%BB%D0%B8%D0%B5%D0%BD%D1%82%D1%81%D0%BA%D0%BE%D0%B3%D0%BE-%D0%BE%D0%BF%D1%8B%D1%82%D0%B0?node-id=0-1). Использована коллекция `Vet • UI Kit` (87 variables).

## Цвета

| Переменная | Значение | Использование |
| --- | --- | --- |
| `palette/blue` | `#4067D3` | Основной акцент |
| `palette/blueDark` | `#3156BE` | Hover |
| `palette/bluePressed` | `#2749A9` | Pressed |
| `palette/blueSoft` | `#E9EFFF` | Выбранные элементы |
| `palette/bg` | `#F5F7FB` | Фон приложения |
| `palette/white` | `#FFFFFF` | Поверхности |
| `palette/ink` | `#20293A` | Основной текст |
| `palette/muted` | `#69758A` | Вторичный текст |
| `palette/border` | `#E2E7F0` | Границы |
| `palette/disabled` | `#A0AEC5` | Неактивные элементы |
| `palette/nav` | `#536279` | Иконки навигации |
| `palette/warm` | `#F9D8B9` | Фон аватара |
| `palette/status-success` / `-bg` | `#20764F` / `#E6F4ED` | Успешный статус и фон |
| `palette/status-warning` / `-bg` | `#805015` / `#FFF2D9` | Предупреждение и фон |
| `palette/status-danger` / `-bg` | `#B34146` / `#FDEDEF` | Ошибка и фон |
| `palette/map-background` | `#EBF0E9` | Подложка карты |
| `palette/map-park` | `#D8E9D9` | Парки на карте |
| `palette/map-road` | `#FFFFFF` | Дороги на карте |
| `palette/map-water` | `#D8E8F7` | Вода на карте |
| `palette/document-preview` | `#E7EBF3` | Превью документа |

В `app/globals.css` имена Tailwind `primary`, `primary-hover`, `primary-pressed`, `primary-soft`, `canvas`, `muted`, `ink`, `secondary`, `line` и `on-primary` сопоставлены этим Figma-переменным. `muted` в теме Tailwind означает нейтральную подложку `palette/bg`; `secondary` — цвет текста `palette/muted`.

## Отступы и радиусы

| Переменная | Значение |
| --- | --- |
| `spacing/0`, `spacing/2`, `spacing/4`, `spacing/6`, `spacing/10`, `spacing/12` | `0`, `2`, `4`, `6`, `10`, `12px` |
| `spacing/xs`, `spacing/sm`, `spacing/md`, `spacing/lg`, `spacing/xl` | `4`, `8`, `16`, `24`, `32px` |
| `spacing/20`, `spacing/36` | `20`, `36px` |
| `radius/md`, `radius/lg`, `radius/xl`, `radius/pill` | `12`, `16`, `24`, `999px` |

## Типографика

Размер / высота строки в px:

| Стиль | Значения |
| --- | --- |
| `heading` | `32 / 40` |
| `headline` | `28 / 36` |
| `title` | `24 / 32` |
| `section` | `20 / 28` |
| `body`, `button` | `16 / 24` |
| `label` | `14 / 20` |
| `caption` | `12 / 16` |
| `small`, `small-medium`, `small-bold` | `13 / 18` |
| `micro` | `11 / 15` |

В Figma также есть `size/button/label-fixed = 160px`; ширина главной кнопки в приложении адаптивная, поэтому фиксированное значение здесь не применяется.

## Правила реализации

- Цветовые переменные и типографические размеры заданы в `app/globals.css` для Tailwind 4. Для отступов использовать значения шкалы Figma из таблицы выше.
- В CSS также есть композиционные радиусы карточек и круглых аватаров, соответствующие макетам; базовые значения токенов — `12`, `16`, `24` и `999px`.
- UI-kit не задаёт переменную для тени. `shadow-card` сохранён как визуальное решение экранных макетов; остальные тени не добавлять.
- Дополнительные состояния интерфейса должны использовать status-палитру из таблицы, а не стандартные цвета Tailwind.
- В компонентах использовать типографические и радиусные токены вместо стандартных `text-sm`, `rounded-lg` и произвольных значений.
- Не добавлять цвета, типографику, радиусы и тени напрямую в классы или inline-стили; сначала завести или сопоставить токен и зафиксировать источник в этом файле.
- Не изображать симптом-чекер как медицинский диагноз и не показывать назначение лечения.
- Интерактивность делать через `button`, `a`/`Link` и семантические элементы формы, не через `div` с `onClick`.
