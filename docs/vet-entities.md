# Сущности и связи Vet — М3-3

Основная сущность — **«Запись на приём»**, как указано в [PRODUCT.md](../PRODUCT.md): запись связывает питомца, владельца и врача с датой, симптомами и статусом.

```mermaid
erDiagram
  direction LR

  OWNER["Владелец"] {
    uuid id PK
    string fullName
    string email
    string phone
  }

  PET["Питомец"] {
    uuid id PK
    uuid ownerId FK
    string name
    string species
    string breed
    date birthDate
  }

  APPOINTMENT["Запись на приём — ОСНОВНАЯ сущность"] {
    uuid id PK
    uuid ownerId FK
    uuid petId FK
    uuid doctorId FK
    datetime startsAt
    string status
    text comment
  }

  DOCTOR["Ветеринарный врач"] {
    uuid id PK
    uuid clinicId FK
    string fullName
    string specialization
    float rating
  }

  CLINIC["Клиника"] {
    uuid id PK
    string name
    string address
    string phone
  }

  SYMPTOM["Симптом"] {
    uuid id PK
    string name
    string category
  }

  APPOINTMENT_SYMPTOM["Симптом записи — таблица связи M:N"] {
    uuid appointmentId PK, FK
    uuid symptomId PK, FK
  }

  OWNER ||--o{ PET : "1:M владеет"
  OWNER ||--o{ APPOINTMENT : "1:M оформляет"
  PET ||--o{ APPOINTMENT : "1:M записывается"
  DOCTOR ||--o{ APPOINTMENT : "1:M принимает"
  CLINIC ||--o{ DOCTOR : "1:M нанимает"
  APPOINTMENT ||--o{ APPOINTMENT_SYMPTOM : "1:M включает"
  SYMPTOM ||--o{ APPOINTMENT_SYMPTOM : "1:M входит в запись"
```

## Как читать связи

- Один владелец может иметь нескольких питомцев и оформлять несколько записей; у питомца и записи — один владелец.
- Один питомец может быть указан в нескольких записях; в каждой записи выбран один питомец.
- Один врач принимает по многим записям; каждая запись назначена одному врачу.
- Одна клиника объединяет нескольких врачей; врач относится к одной клинике.
- У одной записи может быть несколько симптомов, и один симптом может встречаться в разных записях. Это связь **M:N**, реализованная через сущность «Симптом записи»; пара `appointmentId + symptomId` образует составной первичный ключ.

`PK` — первичный ключ, `FK` — внешний ключ. В обозначениях связи `||` означает ровно одну сущность, `o{` — ноль или много.
