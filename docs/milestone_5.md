# Milestone 5 Report — Progress Service & Integration Verification

This report details the implementation of the **Progress Service** (port `8085`), which logs daily habits and computes wellness adherence indexes.

---

## 1. Requirement Analysis
The Progress Service tracks daily user habits and supports visual trends charting:
- **Daily Metrics Trackers**:
  - Hydration target mapping (default target `2500 ml`).
  - Active steps counter (default target `8000 steps`).
  - Sleep hours monitoring (default target `8.0 hours`).
  - Meditation minutes monitoring (default target `20 mins`).
- **Composite Adherence Calculator**: Computes a dynamic daily adherence indicator percentage (0 to 100) based on target completeness averages across all tracked habits.
- **Calendar Trends**: Allows fetching daily logs over specific interval metrics (e.g. 7 or 30 days) to display health dashboard progress charts.

---

## 2. Folder Structure
The following files were created for the service:
```
backend/
└── progress-service/
    ├── pom.xml
    └── src/
        ├── main/java/com/ayurai/progressservice/
        │   ├── controller/ProgressController.java
        │   ├── dto/DailyMetricsDTO.java
        │   ├── entity/DailyMetrics.java
        │   ├── repository/DailyMetricsRepository.java
        │   ├── service/ProgressService.java | impl/ProgressServiceImpl.java
        │   ├── security/JwtService.java | SecurityConfig.java | JwtAuthenticationFilter.java
        │   ├── exception/GlobalExceptionHandler.java | ResourceNotFoundException.java | BadRequestException.java
        │   └── ProgressServiceApplication.java
        └── test/java/com/ayurai/progressservice/
            ├── service/ProgressServiceTests.java
            └── ProgressServiceApplicationTests.java
```

---

## 3. Dependencies / `pom.xml`
- [progress-service/pom.xml](file:///c:/Users/asus/Desktop/ayurdhansampada/backend/progress-service/pom.xml)

---

## 4. `application.yml`
- [progress-service/application.yml](file:///c:/Users/asus/Desktop/ayurdhansampada/backend/progress-service/src/main/resources/application.yml)

---

## 5. Database Migration (Flyway)
- **V1__init_progress.sql**: Creates the `daily_metrics` table with unique constraint mapping:
  [V1__init_progress.sql](file:///c:/Users/asus/Desktop/ayurdhansampada/backend/progress-service/src/main/resources/db/migration/V1__init_progress.sql)

---

## 6. Entity | 7. Repository
- Mapped database entities representing habit metrics (`DailyMetrics`) and created queries to check progress history.

---

## 10. Service (Adherence Scoring)
- **Progress Service Implementation**: Handles metrics logging, creates default baseline target logs, and computes overall composite score percentages.

---

## 15. Frontend Integration Notes
- Connects the dashboard water intake, meditation cards, steps tracker, and sleep logs to `POST /api/v1/progress/log` and fetches current indicators via `GET /api/v1/progress/today`.
- Fetches past wellness data to render charts via `GET /api/v1/progress/history?days=7`.

---

## 16. Postman Collection
Update Postman collection at [postman/milestone_5_collection.json](file:///c:/Users/asus/Desktop/ayurdhansampada/postman/milestone_5_collection.json) to cover today's metrics lookup, progress logs, and historical queries.

---

## 17. Unit Tests & 18. Integration Tests
- **Adherence Score Tests**: Located at [ProgressServiceTests.java](file:///c:/Users/asus/Desktop/ayurdhansampada/backend/progress-service/src/test/java/com/ayurai/progressservice/service/ProgressServiceTests.java). Verifies the composite percentage math matches (e.g. 50% across all 4 metrics = 50% overall).
- **Context Load Tests**: Verified context startup with test properties mapping to an H2 database.

---

## 20. Git Commit Message
```text
feat(progress): implement daily progress trackers and wellness logging

- Create Progress Service on port 8085 owning ayur_progress.
- Build tracker endpoint logging water, steps, sleep, and meditation.
- Compute dynamic wellness adherence percentages.
- Add unit test coverage and Postman verification.
```

---

## 21. Explanation of Every Class / Annotation Generated
- `@UniqueConstraint`: Relational constraint forcing database columns to hold only unique values (ensures only one daily metrics record exists per user per date).
- `@RequestBody`: Injects deserialized request body values directly into parameters.
