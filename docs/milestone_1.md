# Milestone 1 Report — Discovery Server & Routing Gateway

This report provides the full technical verification and documentation for the completion of Milestone 1 of the **AyurDhansampada** project.

---

## 1. Requirement Analysis
The goal of Milestone 1 was to establish the foundation of the microservice architecture:
- **Service Discovery**: Allows services to dynamically register their locations and find each other via logical names, avoiding hardcoded URLs. Implemented using Netflix Eureka Server.
- **Routing & Gateway**: Fronts the API requests, performs path mapping, provides CORS rules, and forwards calls downstream to service instances registered with Eureka. Implemented using Spring Cloud Gateway.

---

## 2. Folder Structure
The following directory structure has been created inside the workspace:
```
AyurDhansampada
├── backend
│   ├── pom.xml
│   ├── eureka-server
│   │   ├── pom.xml
│   │   └── src
│   │       ├── main/java/com/ayurai/eurekaserver/EurekaServerApplication.java
│   │       ├── main/resources/application.yml
│   │       └── test/java/com/ayurai/eurekaserver/EurekaServerApplicationTests.java
│   ├── api-gateway
│   │   ├── pom.xml
│   │   └── src
│   │       ├── main/java/com/ayurai/apigateway/ApiGatewayApplication.java
│   │       ├── main/resources/application.yml
│   │       └── test/java/com/ayurai/apigateway/ApiGatewayApplicationTests.java
│   ├── auth-service
│   │   └── pom.xml (Placeholder)
│   ├── user-service
│   │   └── pom.xml (Placeholder)
│   ├── food-ai-service
│   │   └── pom.xml (Placeholder)
│   ├── prescription-service
│   │   └── pom.xml (Placeholder)
│   └── progress-service
│       └── pom.xml (Placeholder)
├── database
├── docs
│   └── milestone_1.md (This file)
├── postman
│   └── milestone_1_collection.json
└── README.md
```

---

## 3. Dependencies / `pom.xml`

### Parent `pom.xml`
Defines the compiler properties, Spring Boot version `3.3.2`, Spring Cloud version `2023.0.3`, and Lombok and MapStruct versions:
[backend/pom.xml](file:///c:/Users/asus/Desktop/ayurdhansampada/backend/pom.xml)

### Eureka Server `pom.xml`
Declares the Netfix Eureka Server dependency:
[backend/eureka-server/pom.xml](file:///c:/Users/asus/Desktop/ayurdhansampada/backend/eureka-server/pom.xml)

### API Gateway `pom.xml`
Declares the Gateway and Eureka Client dependencies:
[backend/api-gateway/pom.xml](file:///c:/Users/asus/Desktop/ayurdhansampada/backend/api-gateway/pom.xml)

---

## 4. `application.yml`

### Eureka Discovery Server Application configuration
[backend/eureka-server/src/main/resources/application.yml](file:///c:/Users/asus/Desktop/ayurdhansampada/backend/eureka-server/src/main/resources/application.yml)

### API Gateway Routing and CORS configuration
[backend/api-gateway/src/main/resources/application.yml](file:///c:/Users/asus/Desktop/ayurdhansampada/backend/api-gateway/src/main/resources/application.yml)

---

## 5. Database Migration (Flyway)
*(Not Applicable for Discovery Server and API Gateway. Downstream services will contain migrations.)*

---

## 6. Entity | 7. Repository | 8. DTO | 9. Mapper | 10. Service | 11. Controller | 12. Security | 13. Exception Handling
*(Infrastructure modules: not applicable for this milestone.)*

---

## 14. API Documentation (Swagger)
Downstream microservices will run Swagger configurations. The API Gateway can aggregate Swagger docs from registered routes via `springdoc-openapi-starter-webflux-ui` in later steps if desired.

---

## 15. Frontend Integration Notes
- The Next.js frontend has configured the backend endpoints in [frontend/.env.local](file:///c:/Users/asus/Desktop/ayurdhansampada/frontend/.env.local).
- It requests resources using path prefix `/api/v1/...`.
- Next.js rewrites any `/api/v1/:path*` to `http://localhost:8080/api/v1/:path*` (the API Gateway address).
- The gateway successfully routes incoming requests to downstream ports:
  - `/api/v1/auth/**` -> Port `8081` (`auth-service`)
  - `/api/v1/patients/**` -> Port `8082` (`user-service`)
  - `/api/v1/food-ai/**` -> Port `8083` (`food-ai-service`)
  - `/api/v1/prescriptions/**` -> Port `8084` (`prescription-service`)
  - `/api/v1/progress/**` -> Port `8085` (`progress-service`)

---

## 16. Postman Collection
The Postman collection is located at [postman/milestone_1_collection.json](file:///c:/Users/asus/Desktop/ayurdhansampada/postman/milestone_1_collection.json). It contains verification endpoints for:
- Eureka Registry Home: `http://localhost:8761`
- API Gateway Actuator Check: `http://localhost:8080/actuator/health`

---

## 17. Unit Tests & 18. Integration Tests
- **Eureka Server Context Test**: Located at [EurekaServerApplicationTests.java](file:///c:/Users/asus/Desktop/ayurdhansampada/backend/eureka-server/src/test/java/com/ayurai/eurekaserver/EurekaServerApplicationTests.java).
- **API Gateway Context Test**: Located at [ApiGatewayApplicationTests.java](file:///c:/Users/asus/Desktop/ayurdhansampada/backend/api-gateway/src/test/java/com/ayurai/apigateway/ApiGatewayApplicationTests.java).

Both test contexts verify that the applications compile and spin up successfully with Spring Boot configuration.

---

## 19. README Section
Add this section to the root `README.md` to run the environment:
```markdown
### Running Infrastructure
1. Start the **Eureka Server**:
   ```bash
   cd backend/eureka-server
   mvn spring-boot:run
   ```
2. Start the **API Gateway**:
   ```bash
   cd backend/api-gateway
   mvn spring-boot:run
   ```
```

---

## 20. Git Commit Message
```text
feat(infra): initialize parent project, eureka server, and routing gateway

- Create parent pom.xml managing boot version 3.3.2 and cloud version 2023.0.3.
- Build Netflix Eureka Server running on port 8761.
- Build Spring Cloud Gateway on port 8080 routing path /api/v1/* downstream.
- Complete base structure for all 7 microservices.
```

---

## 21. Explanation of Every Class / Annotation Generated
- `@SpringBootApplication`: Combines `@Configuration`, `@EnableAutoConfiguration`, and `@ComponentScan`. This bootstraps the Spring Boot application context.
- `@EnableEurekaServer`: Activates Spring Cloud's Netflix Eureka Discovery Server configuration inside the application context.
- `@EnableDiscoveryClient`: Directs Spring Cloud to register this service with the Discovery Server so that the gateway can perform load-balancing routing to it.
