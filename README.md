# RAG Semantic Search

Минимальный RAG пайплайн с OpenAI embeddings, Supabase векторным хранилищем и чатом с агентом.

## Возможности

- **Загрузка файлов**: PDF, TXT, MD
- **Автоматический chunking**: Разбивка документов на chunks с overlap
- **OpenAI Embeddings**: text-embedding-3-large (512 dimensions)
- **Semantic Search**: Поиск по векторному хранилищу с фильтрами
- **RAG Chat**: Чат с агентом, который использует контекст из документов
- **Менеджер файлов**: Drag & drop загрузка, удаление файлов
- **Supabase**: PostgreSQL + pgvector для хранения embeddings

## Архитектура

```
rag-semantic-search/
├── apps/web/              # Next.js приложение
│   ├── app/
│   │   ├── api/          # API routes (upload, chat, search)
│   │   └── page.tsx      # Main UI
│   └── components/       # React компоненты
├── packages/
│   ├── agents/           # Embeddings, vector store, chat agent
│   ├── operations/       # Бизнес-логика (process files)
│   ├── data/             # Database CRUD операции
│   └── supabase/         # Типы, миграции, клиент
└── supabase/             # Supabase config
```

## Технологии

- **Frontend/Backend**: Next.js 15 (App Router + API Routes)
- **Monorepo**: Turborepo + pnpm workspaces
- **Database**: Supabase (PostgreSQL + pgvector)
- **Embeddings**: OpenAI text-embedding-3-large (512 dimensions)
- **Vector Search**: Supabase Vector Store
- **Agent Framework**: LangChain
- **UI**: React + Tailwind CSS

## Установка

### 1. Клонировать репозиторий

```bash
cd rag-semantic-search
```

### 2. Установить зависимости

```bash
pnpm install
```

### 3. Настроить Supabase

#### Создать Supabase проект

Перейдите на [supabase.com](https://supabase.com) и создайте новый проект.

#### Применить миграции

```bash
# Инициализировать Supabase CLI (если еще не сделали)
npx supabase login

# Связать проект
npx supabase link --project-ref YOUR_PROJECT_REF

# Применить миграции
npx supabase db push
```

Миграции находятся в `packages/supabase/migrations/`:
- `001_enable_pgvector.sql` - Включить pgvector extension
- `002_create_embeddings_table.sql` - Таблица embeddings
- `003_create_files_table.sql` - Таблица files
- `004_create_match_embeddings_function.sql` - Функция поиска
- `005_create_storage_bucket.sql` - Storage bucket для файлов

### 4. Настроить переменные окружения

Создайте файл `.env` в корне проекта:

```bash
cp .env.example .env
```

Заполните переменные:

```env
# OpenAI
OPENAI_API_KEY=sk-...

# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...
SUPABASE_DATABASE_URL=postgresql://postgres:password@db.xxx.supabase.co:5432/postgres

# Optional: LangSmith
LANGSMITH_API_KEY=ls__...
LANGCHAIN_TRACING_V2=true
LANGCHAIN_PROJECT=rag-semantic-search
```

### 5. Запустить dev сервер

```bash
pnpm dev
```

Откройте [http://localhost:3000](http://localhost:3000)

## Использование

### 1. Загрузить файлы

В правой части экрана есть File Manager. Перетащите файлы (PDF, TXT, MD) или кликните для выбора.

Файлы будут автоматически:
- Загружены в Supabase Storage
- Разбиты на chunks (1000 символов, overlap 200)
- Превращены в embeddings через OpenAI
- Сохранены в векторном хранилище

### 2. Задать вопросы в чате

В левой части экрана есть Chat Interface. Задайте вопрос о загруженных документах.

Агент будет:
1. Создать embedding для вашего вопроса
2. Найти 5 наиболее релевантных chunks через semantic search
3. Использовать контекст для генерации ответа через GPT-4o-mini
4. Показать источники с similarity scores

### 3. Примеры запросов

```
"What is the main topic of the documents?"
"Find information about embeddings"
"How does vector search work?"
"Summarize the key points from all documents"
"What are the benefits of RAG?"
```

## Semantic Search с фильтрами

API endpoint `/api/search` поддерживает фильтры:

```typescript
POST /api/search
{
  "query": "embeddings",
  "limit": 5,
  "filter": {
    "project_id": "uuid",
    "file_name": "document.pdf",
    "file_type": "application/pdf"
  }
}
```

Фильтры используют JSONB containment (`@>`) в PostgreSQL.

## Структура базы данных

### Таблица embeddings

```sql
id              bigint       - Primary key
created_at      timestamp    - Создание
content         text         - Текст chunk
metadata        jsonb        - Метаданные для фильтрации
embedding       vector(512)  - Векторное представление
resource        text         - Тип ресурса
resource_id     text         - ID ресурса
project_id      uuid         - ID проекта
chunk_id        bigint       - Индекс chunk
file_name       text         - Имя файла
file_type       text         - Тип файла
```

### Таблица files

```sql
id                uuid         - Primary key
created_at        timestamp    - Создание
name              text         - Имя файла
type              text         - MIME type
size              bigint       - Размер в байтах
storage_path      text         - Путь в storage
project_id        uuid         - ID проекта
embedding_count   int          - Количество chunks
```

### Функция match_embeddings

```sql
match_embeddings(
  query_embedding vector(512),
  match_count int DEFAULT 5,
  filter jsonb DEFAULT '{}'
)
RETURNS TABLE (
  id bigint,
  content text,
  metadata jsonb,
  similarity float
)
```

## Разработка

### Структура кода

Следуем правилам из `UNIVERSAL_GUIDE.md`:
- **snake_case** для переменных БД и сервера
- **camelCase** для функций
- **PascalCase** для типов
- Функциональное программирование (const, map, filter)
- Quick fail - без try/catch
- Object destructuring с shorthand

### Добавить новый файловый тип

Отредактируйте `packages/operations/src/files.ts`:

```typescript
const extractTextFromFile = async (file: File) => {
  if (file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
    return await extractTextFromDocx(file)
  }

  // ...
}
```

### Добавить фильтры

Фильтры передаются через metadata при создании embeddings:

```typescript
await createTextEmbeddings({
  content: text,
  metadata: {
    file_name: file.name,
    custom_field: 'value', // Ваши поля
  },
})
```

И используются в поиске:

```typescript
await similaritySearch({
  query: 'text',
  filter: {
    custom_field: 'value',
  },
})
```

## Деплой

### Vercel + Supabase

1. Пуш кода в GitHub
2. Импорт проекта в Vercel
3. Настроить environment variables
4. Deploy

Supabase уже в продакшене, миграции уже применены.

## Примеры документов

В папке `examples/sample-documents/` есть примеры для тестирования:
- `embeddings-guide.md` - Руководство по embeddings
- `rag-overview.txt` - Обзор RAG систем
- (добавьте свои PDF, TXT, MD файлы)

## Архитектурные решения

### Почему 512 dimensions вместо 1536?

OpenAI text-embedding-3-large поддерживает уменьшение dimensions до 512 через параметр `dimensions`. Это:
- Уменьшает размер storage в 3 раза
- Ускоряет поиск
- Незначительно влияет на качество (1-2%)

### Почему Supabase Vector Store?

- Встроенная поддержка pgvector
- Готовая функция similarity search
- RLS для безопасности
- Простая интеграция с LangChain

### Почему Next.js API Routes вместо отдельного backend?

- Единый деплой
- Меньше инфраструктуры
- Type-safety между frontend и backend
- Использование monorepo workspace packages

## Troubleshooting

### Ошибка "Missing environment variables"

Проверьте, что создали `.env` файл и заполнили все переменные.

### Ошибка при применении миграций

Убедитесь, что:
- Supabase CLI установлен: `npx supabase --version`
- Проект связан: `npx supabase link`
- У вас есть права на проект

### Файлы не загружаются

Проверьте:
- Storage bucket "files" создан в Supabase
- RLS policies настроены (migration 005)
- Переменные SUPABASE_* правильные

### Semantic search возвращает пустой массив

Убедитесь, что:
- Файлы загружены и embeddings созданы
- pgvector extension включен (migration 001)
- Индекс на embedding создан (migration 002)

## Лицензия

MIT

## Контрибьюторы

Добро пожаловать! Открывайте issues и pull requests.
