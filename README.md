# trpo-deploy-is

Учебный проект-болванка для лабораторной работы **«Развёртывание ИС»**.
Информационная система «Заметки»: сервер на Spring Boot и клиент на Angular.

## Что уже есть в проекте

- `server/` — Maven-проект Spring Boot 3.4.5 с Lombok:
  - сущность `Note`, репозиторий и REST-контроллер `/api/notes`;
  - `application.properties`, `application-dev.properties` (H2), `application-prod.properties` (PostgreSQL);
  - Maven-профили `dev` (по умолчанию) и `prod`.
- `client/` — Angular-приложение со страницей заметок, которое обращается к `/api/notes`.
- `docker-compose.yaml` — PostgreSQL (`tim_npm`, `tim`/`tim`) и nginx для prod-клиента.
- `client/nginx.conf` — раздача собранного клиента и прокси `/api/` на сервер.

## Что нужно сделать (задание)

### 1. Сервер в режиме dev

1. Собрать серверную часть:
   ```bash
   cd server
   mvn package
   ```
2. Исправить ошибку компиляции Lombok, возникающую на современной JDK (Java 18+).
   Найдите в интернете, почему старые версии Lombok не работают с новыми JDK, и обновите версию в `pom.xml`.
3. Снова собрать проект `mvn package` и запустить сервер:
   ```bash
   java -jar target/tim-npm-server-1.0.0.jar
   ```
4. Если порт `8080` занят другим приложением — добавить в
   `application-dev.properties` и `application-prod.properties`:
   ```properties
   server.port=8081
   ```
   и перезапустить сервер.

### 2. Клиент в режиме dev

1. Установить пакеты:
   ```bash
   cd client
   npm i
   ```
2. Настроить прокси, чтобы запросы `/api` уходили на `http://localhost:8081`
   (файл `proxy.conf.json`, подключить его в `angular.json` в секции `serve`).
3. Запустить клиент:
   ```bash
   npm run start
   ```
4. Убедиться, что на `http://localhost:4200/` открывается страница «Заметки»,
   заметки добавляются и удаляются.

### 3. Prod: база данных и сервер

1. Создать базу данных по настройкам `application-prod.properties`
   (PostgreSQL: `localhost:5432`, БД `tim_npm`, пользователь `tim`, пароль `tim`).
   Можно поднять готовый контейнер:
   ```bash
   docker compose up -d db
   ```
2. Исправить `application.properties`, чтобы при сборке с профилем Maven `prod`
   активировался профиль Spring `prod` (подстановка значения при фильтрации ресурсов).
3. Собрать сервер в режиме prod и запустить:
   ```bash
   cd server
   mvn clean package -Pprod
   java -jar target/tim-npm-server-1.0.0.jar
   ```
4. Проверить, что сервер работает с PostgreSQL на порту `8081`.

### 4. Prod: клиент и развёртывание

1. Собрать клиент в режиме prod:
   ```bash
   cd client
   npm run build
   ```
2. Развернуть собранный клиент (`client/dist/client/browser`) на сервере nginx:
   ```bash
   docker compose up -d client
   ```
3. Проверить приложение на `http://localhost:8082/`: страница открывается,
   заметки создаются и сохраняются в PostgreSQL.

## Требования к окружению

- JDK 17+ (проверено на JDK 23);
- Maven 3.9+;
- Node.js 20+ и npm;
- Docker с Docker Compose.

## Проверка API

```bash
curl http://localhost:8081/api/notes
curl -X POST http://localhost:8081/api/notes -H "Content-Type: application/json" -d "{\"text\":\"Тест\"}"
```

## Критерии готовности

- `mvn package` в `server/` проходит без ошибок;
- сервер запускается на `8081` в dev-режиме (H2) и в prod-режиме (PostgreSQL);
- `npm run start` в `client/` открывает приложение на `4200` с рабочим прокси `/api`;
- `npm run build` собирает prod-клиент;
- приложение доступно через nginx на `http://localhost:8082/` и работает с prod-сервером.
