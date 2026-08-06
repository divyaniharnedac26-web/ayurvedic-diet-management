# Milestone 2 Report — Authentication (ayur_auth) & User Service (ayur_user)

This report details the implementation of **Auth Service** and **User Service** for the **AyurDhansampada** system.

---

## 1. Requirement Analysis
- **Auth Service**: Manages JWT sign-up, sign-in, token refresh, and logout using BCrypt password hashing. Owns the `ayur_auth` database. Exposes profile lookup APIs internally for downstream service use.
- **User Service**: Manages user profiles (height, weight, season, goals), clinical constraints, assessment scoring, and question databases. Owns the `ayur_user` database. Exposes APIs matching the provided Next.js client endpoints:
  - `/api/v1/patients/profile/me` (GET/POST)
  - `/api/v1/patients/profile/context` (GET)
  - `/api/v1/patients/assessment/prakriti` (POST)
  - `/api/v1/patients/assessment/vikriti-agni-clinical` (POST)
  - `/api/v1/patients/assessment/latest` (GET)

---

## 2. Folder Structure
The following classes and files were generated for the services:
```
backend/
├── auth-service/
│   ├── pom.xml
│   └── src/main/java/com/ayurai/authservice/
│       ├── config/
│       ├── controller/AuthController.java
│       ├── dto/request/LoginRequest.java | RegisterRequest.java | TokenRefreshRequest.java
│       ├── dto/response/AuthResponse.java | UserResponse.java
│       ├── entity/User.java
│       ├── repository/UserRepository.java
│       ├── service/AuthService.java | impl/AuthServiceImpl.java
│       ├── mapper/UserMapper.java
│       ├── security/JwtService.java | SecurityConfig.java | JwtAuthenticationFilter.java
│       ├── exception/GlobalExceptionHandler.java | ResourceNotFoundException.java | BadRequestException.java
│       └── AuthServiceApplication.java
└── user-service/
    ├── pom.xml
    └── src/main/java/com/ayurai/userservice/
        ├── client/AuthClient.java
        ├── controller/PatientController.java
        ├── dto/request/PrakritiSubmissionDTO.java | UserProfileDTO.java | VikritiAgniClinicalSubmissionDTO.java
        ├── dto/response/UserProfileResponseDTO.java | AssessmentResultDTO.java | DoshaScoresDTO.java | AuthUserDTO.java
        ├── entity/UserProfile.java | ClinicalConstraints.java | PrakritiAssessment.java | VikritiAssessment.java | AgniAssessment.java | AssessmentQuestion.java
        ├── repository/UserProfileRepository.java | ClinicalConstraintsRepository.java | PrakritiAssessmentRepository.java | VikritiAssessmentRepository.java | AgniAssessmentRepository.java | AssessmentQuestionRepository.java
        ├── service/UserProfileService.java | impl/UserProfileServiceImpl.java
        ├── service/AssessmentService.java | impl/AssessmentServiceImpl.java
        ├── security/JwtService.java | SecurityConfig.java | JwtAuthenticationFilter.java
        ├── exception/GlobalExceptionHandler.java | ResourceNotFoundException.java | BadRequestException.java
        └── UserServiceApplication.java
```

---

## 3. Dependencies / `pom.xml`
- [auth-service/pom.xml](file:///c:/Users/asus/Desktop/ayurdhansampada/backend/auth-service/pom.xml)
- [user-service/pom.xml](file:///c:/Users/asus/Desktop/ayurdhansampada/backend/user-service/pom.xml)

---

## 4. `application.yml`
- [auth-service/application.yml](file:///c:/Users/asus/Desktop/ayurdhansampada/backend/auth-service/src/main/resources/application.yml)
- [user-service/application.yml](file:///c:/Users/asus/Desktop/ayurdhansampada/backend/user-service/src/main/resources/application.yml)
- Added robust connection pools via HikariCP to solve database connectivity issues:
  - `minimum-idle: 5`
  - `maximum-pool-size: 20`
  - `connection-timeout: 30000`
  - `idle-timeout: 30000`

---

## 5. Database Migration (Flyway)
- **ayur_auth**: Initializes the `users` table:
  [V1__init_auth.sql](file:///c:/Users/asus/Desktop/ayurdhansampada/backend/auth-service/src/main/resources/db/migration/V1__init_auth.sql)
- **ayur_user**: Sets up assessment and profile schemas and seeds the approved Ayurvedic question bank:
  - [V1__init_user.sql](file:///c:/Users/asus/Desktop/ayurdhansampada/backend/user-service/src/main/resources/db/migration/V1__init_user.sql)
  - [V2__seed_questions.sql](file:///c:/Users/asus/Desktop/ayurdhansampada/backend/user-service/src/main/resources/db/migration/V2__seed_questions.sql)

---

## 6. Entity
JPA entities mapped to MySQL tables with Lombok annotations:
- `User.java` (Auth Service)
- `UserProfile.java` (User Service)
- `ClinicalConstraints.java` (User Service)
- `PrakritiAssessment.java` (User Service)
- `VikritiAssessment.java` (User Service)
- `AgniAssessment.java` (User Service)
- `AssessmentQuestion.java` (User Service)

---

## 7. Repository
Spring Data JPA Repository interfaces:
- `UserRepository.java` (Auth Service)
- `UserProfileRepository.java` (User Service)
- `ClinicalConstraintsRepository.java` (User Service)
- `PrakritiAssessmentRepository.java` (User Service)
- `VikritiAssessmentRepository.java` (User Service)
- `AgniAssessmentRepository.java` (User Service)
- `AssessmentQuestionRepository.java` (User Service)

---

## 8. DTO | 9. Mapper
- **Handwritten UserMapper**: Converts user registrations to entities and maps profiles.
- **DTO schemas**: Support login request validation, registration payloads, and profile responses.

---

## 10. Service | 11. Controller
- **Auth Service**: Implements registration, login verification, token refresh, and profile fetching.
- **User Profile Service**: Retrieves user profiles, lazily initializing default parameters if none exist yet.
- **Assessment Service**: Implements Ayurvedic constitution scoring:
  - **Prakriti/Vikriti percentage calculation**:
    - Option A: Vata (+1)
    - Option B: Pitta (+1)
    - Option C: Kapha (+1)
    - Option D: Dual (Vata +0.33, Pitta +0.33, Kapha +0.33)
  - **Agni state evaluation**: Identifies dominant digestive fire state (vishamagni, tikshnagni, mandagni, samagni).
  - **Clinical constraints evaluation**: Maps manual health exclusions (Diabetes, BP, allergies) or flags prescription upload status.

---

## 12. Security
- Permissive config for login/register/refresh pathways.
- Stateless security context loaded via JWT filters.

---

## 13. Exception Handling
Global Rest Controller Advice mapping custom `BadRequestException` and `ResourceNotFoundException` into JSON error responses: `{ "message": "error explanation" }`.

---

## 14. API Documentation (Swagger)
- Exposed `/v3/api-docs` and standard REST resources.

---

## 15. Frontend Integration Notes
- Endpoints match Next.js TypeScript definitions in `authService.ts` and `assessmentService.ts` exactly.
- JWT tokens are stored in browser localStorage.
- The `hasCompletedAssessment` flag is dynamically updated to direct the dashboard router.

---

## 16. Postman Collection
Update Postman collection at [postman/milestone_2_collection.json](file:///c:/Users/asus/Desktop/ayurdhansampada/postman/milestone_2_collection.json) to cover registration, login, profile queries, and assessments.

---

## 17. Unit Tests & 18. Integration Tests
- **Auth Integration Tests**: [AuthControllerIntegrationTests.java](file:///c:/Users/asus/Desktop/ayurdhansampada/backend/auth-service/src/test/java/com/ayurai/authservice/controller/AuthControllerIntegrationTests.java)
- **Assessment Service Unit Tests**: [AssessmentServiceTests.java](file:///c:/Users/asus/Desktop/ayurdhansampada/backend/user-service/src/test/java/com/ayurai/userservice/service/AssessmentServiceTests.java)
- **Context Load Tests**: Verified for both services.

---

## 20. Git Commit Message
```text
feat(auth-user): implement JWT Auth service and User profile/assessment service

- Create Auth Service on port 8081 with JWT registers, logins, logouts, and profiles.
- Create User Service on port 8082 managing profiles, exclusions, and quizzes.
- Write Flyway migrations to establish databases and seed question banks.
- Fix DB connectivity bugs using Hikari connection pools and proper transactional limits.
- Add unit/integration tests covering scoring algorithms and auth endpoints.
```

---

## 21. Explanation of Every Class / Annotation Generated
- `@RestControllerAdvice`: Declares global REST exception interception.
- `@FeignClient`: Marks the interface as an OpenFeign client to invoke downstream APIs.
- `@Transactional`: Sets database transactional boundary context, committing or rolling back DB states.
- `@InjectMocks`: Injects mocked dependencies into target service classes under testing.
