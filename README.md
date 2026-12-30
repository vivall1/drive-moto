# DRIVE MOTO — интернет-магазин водного транспорта и мототехники

Курсовой проект по дисциплине «Компьютерные языки разметки» (БГТУ, факультет ИТ, кафедра информатики и веб-дизайна).

- **Автор:** Басов С. С. (2 курс, 5 группа)
- **Руководитель:** Обухова Е. В., ассистент кафедры информатики и веб-дизайна

## Страницы сайта

- `index.html` — главная страница (слайдер, поиск по категориям, популярные товары, акции)
- `catalog.html` — каталог гидроциклов (фильтрация, сортировка, переключение вида)
- `product.html` — карточка товара (характеристики, наличие в магазинах, отзывы)
- `contacts.html` — контакты и магазины
- `404.html` — страница ошибки 404

## Технологии

- HTML5 (семантическая разметка, методология БЭМ)
- SASS (SCSS) / CSS3 (Flexbox, CSS Grid, адаптивность)
- JavaScript (ES6) — слайдер, фильтры, сортировка, корзина и избранное (`localStorage`), модальные окна, поиск и валидация форм

## Структура проекта

```text
├── index.html
├── catalog.html
├── product.html
├── contacts.html
├── 404.html
├── css/         # Скомпилированные стили
├── scss/        # Исходные файлы SCSS
├── js/          # Клиентская логика
├── images/      # Изображения и иконки
├── fonts/       # Шрифты
└── references/  # Референсные макеты из Figma (Desktop и Mobile)
```

## Референсы (макеты Figma)

Исходный макет: [gidrotsikly (Copy)](https://www.figma.com/design/neXADcKd2wGiqBefwNazWV/gidrotsikly----Copy-?node-id=0-1&t=jLjfAkuDhfwg7x60-1)

### Desktop (1920 px)

| Главная | Каталог | Карточка товара |
| :---: | :---: | :---: |
| ![Desktop Главная](references/desktop-home-1920x3064.jpg) | ![Desktop Каталог](references/desktop-catalog-1920x2554.png) | ![Desktop Карточка товара](references/desktop-product-1920x2494.png) |

### Mobile (320 px)

| Главная | Каталог | Карточка товара | Мобильное меню |
| :---: | :---: | :---: | :---: |
| ![Mobile Главная](references/mobile-home-320x4100.png) | ![Mobile Каталог](references/mobile-catalog-320x3024.png) | ![Mobile Карточка товара](references/mobile-product-320x3816.png) | ![Mobile Меню](references/mobile-menu-320x1170.png) |

## Запуск локально

Откройте `index.html` в браузере (или через Live Server в VS Code).
