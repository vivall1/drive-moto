# PROJECT_AUDIT — DRIVE MOTO (0710)

Дата аудита: 2026-12-27  
Рабочая директория проекта: `0710/`  
Стек: чистый HTML5 + SCSS + CSS + Vanilla JS (БЭМ, компонентная архитектура)

## 1. Структура проекта

| Путь | Назначение | Статус |
|---|---|---|
| `index.html` | Главная страница (hero-слайдер, промо-карточка, поиск, категории, популярные товары, баннер, сопутствующие товары) | Проверено, ошибок консоли нет |
| `catalog.html` | Каталог гидроциклов (хлебные крошки, тулбар, фильтры, сетка 12 карточек, пагинация) | Проверено, ошибок консоли нет |
| `product.html` | Карточка товара (фото, цена, характеристики, табы, таблица самовывоза, сопутствующие товары) | Проверено, ошибок консоли нет |
| `contacts.html` | Контакты (вне исходного Figma-макета, выполнена в стиле проекта) | Проверено |
| `404.html` | Страница 404 (для невыполненных разделов макета) | Проверено |
| `scss/_variables.scss` | Цвета, шрифты, `$container-width: 1200px` | Источник стилей |
| `scss/_base.scss` | `@font-face` для локального `SF Pro Display` (400/500/600/700), сброс, `.container` | Источник стилей |
| `scss/style.scss` | Точка входа SCSS, `.hero`, `.hero-slider`, `.popular-products`, `.promo-banner`, `.breadcrumbs` | Источник стилей |
| `scss/components/_buttons.scss` | `.btn`, `.btn--cart`, `.btn--more`, `.btn-favorite` | Источник стилей |
| `scss/components/_header.scss` | `.header`, `.menu-categories`, `.mobile-menu`, `.mobile-overlay` | Источник стилей |
| `scss/components/_forms.scss` | `.search-block`, `.subscribe-form` | Источник стилей |
| `scss/components/_cards.scss` | `.promo-card`, `.product-card` (с container query) | Источник стилей |
| `scss/components/_category.scss` | `.categories`, `.category-card` (включая `scaleX(-1)`) | Источник стилей |
| `scss/components/_footer.scss` | `.footer` (рассылка, колонки, аккордеон, соцсети, копирайт) | Источник стилей |
| `scss/components/_pages.scss` | Стили каталога, карточки товара, контактов, 404, модальных окон | Источник стилей |
| `css/style.css` | Скомпилированный CSS (`?v=17`) | Компилируется через `npx sass` |
| `js/main.js` | Слайдер, табы, фильтры, сортировка, корзина, избранное, модалки, мобильное меню, аккордеоны, точки мобильных каруселей, раскрытие магазинов (`?v=3`) | Проверено |
| `fonts/` | Локальный `SF Pro Display` (`.woff2` + `.woff`: Regular, Medium, Semibold, Bold) | Загружается корректно |
| `images/` | `icons/` (SVG/PNG) и `product/` (оригинальные изображения из макета) | 0 битых изображений |
| `references/` | 7 эталонных скриншотов Figma (3 desktop + 4 mobile) | Проанализированы полностью |

## 2. Проверка потенциальных проблем из ТЗ

1. **Контейнер сайта (`$container-width: 1200px`, `padding: 0 15px`)**  
   - **Подтверждение:** внутреннее пространство равно `1170 px` (`x = 375..1545` при `1920 px`). Это **точно совпадает** с Figma (`DEV_MODE_SPEC.md`: `x=375..1545`). Систематического горизонтального сдвига на desktop нет.
2. **Несколько систем брейкпоинтов**  
   - В SCSS встречаются: `1260px`, `1200px`, `1120px`, `992px`, `960px`, `768px`, `640px`, `600px`, `576px`.
   - Основной переход header desktop → mobile: `992px`. Категории и футер переключаются на `600px`/`640px`, каталог — на `960px`, карточки — на `768px`, логотип header — на `576px`. Это действительно создаёт рассинхрон на промежуточных ширинах (например, `600–768px` и `960–992px`).
3. **Фиксированные размеры компонентов**  
   - `.hero__slider`: `max-width: 870px; height: 400px;` — **точно совпадает** с `desktop-home-1920x3064.png`.
   - `.promo-card`: `265 × 397px` — **точно совпадает**.
   - `.product-detail__media-col`: `flex: 0 0 500px; max-width: 500px;` — совпадает на desktop, сбрасывается на `<= 960px`.
4. **Шрифтовые семейства (`SF Pro Display` + `Barlow`)**  
   - CDP подтвердил, что на всех 7 прогонах загрузились: `SF Pro Display` (`400, 500, 600, 700`) локально и `Barlow` (`400, 600, 700`) из Google Fonts.
   - Кириллические заголовки используют `$font-primary` (`SF Pro Display`), цены и числа — `$font-heading` (`Barlow, 'SF Pro Display', Arial, sans-serif`).
5. **Автоматизированная система визуальной проверки**  
   - Ранее отсутствовала как воспроизводимый процесс для всех 7 референсов (особенно `320px` mobile).
   - **Создано:** CDP-скрипт (`capture.mjs`) на Chrome Headless с `Emulation.setDeviceMetricsOverride` (без ограничения 500px на Windows!) + `compare.py` (`PIL/numpy`: 50% overlay, x3 difference map, MAE, `<8px` / `<16px` match, 5-band анализ).

## 3. Инструменты

- Node.js: `v24.19.0` (встроенный `WebSocket` для CDP)
- Python: `3.14.8` (`PIL`, `numpy`)
- Sass: `npx sass` (`2.3.0` dart2js)
- Браузер: `C:\Program Files\Google\Chrome\Application\chrome.exe` (headless CDP)
