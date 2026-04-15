# Mecenate Feed

Тестовое мобильное приложение на `React Native + Expo`.

## Переменные окружения

Создай локальный `.env` из примера:

```bash
cp .env.example .env
```

Поддерживаются переменные:

- `EXPO_PUBLIC_API_BASE_URL`
- `EXPO_PUBLIC_API_TOKEN`

Если `.env` не задан, приложение использует тестовый endpoint и тестовый UUID из Swagger.

## Запуск

```bash
npm install
npm start
```

## Expo Go

После запуска открой проект в `Expo Go` по QR-коду из терминала.

Если Expo показывает старый bundle, перезапусти dev server с очисткой кэша:

```bash
npx expo start -c
```
