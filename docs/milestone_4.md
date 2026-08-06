# Milestone 4 Report — Prescription Service & OCR Ingestion

This report details the implementation of the **Prescription Service** (port `8084`), which parses medical records and reports.

---

## 1. Requirement Analysis
The Prescription Service provides clinical ingestion for **AyurDhansampada**:
- **Prescription Upload**: Supports multipart file uploads on sign-up (if selected) or later.
- **Rule-Based OCR Ingestion**: Analyzes the file name and content text using case-insensitive matching to extract clinical markers:
  - `"diabetic"` / `"sugar"` -> Condition `Diabetes`, excludes high glycemic items (sugar, potato) from menu recommendations.
  - `"peanut"` / `"nuts"` -> Allergy `Nuts,Peanuts`, strictly filters nut-related ingredients.
  - `"dairy"` / `"milk"` / `"lactose"` -> Intolerance/Allergy `Dairy` or `Lactose`.
  - `"gluten"` / `"wheat"` -> Intolerance `Gluten`.
  - `"hypertension"` / `"high bp"` -> Condition `Blood Pressure Issues`, limits sodium/salt.
- **Feign Integration**: Pushes parsed constraints back to the User Service to configure the user profile.

---

## 2. Folder Structure
The following files were created for the service:
```
backend/
└── prescription-service/
    ├── pom.xml
    └── src/
        ├── main/java/com/ayurai/prescriptionservice/
        │   ├── client/UserClient.java
        │   ├── controller/PrescriptionController.java
        │   ├── entity/Prescription.java | PrescriptionFoodItem.java
        │   ├── repository/PrescriptionRepository.java | PrescriptionFoodItemRepository.java
        │   ├── service/PrescriptionService.java | impl/PrescriptionServiceImpl.java
        │   ├── security/JwtService.java | SecurityConfig.java | JwtAuthenticationFilter.java
        │   ├── exception/GlobalExceptionHandler.java | ResourceNotFoundException.java | BadRequestException.java
        │   └── PrescriptionServiceApplication.java
        └── test/java/com/ayurai/prescriptionservice/
            ├── service/PrescriptionServiceTests.java
            └── PrescriptionServiceApplicationTests.java
```

---

## 3. Dependencies / `pom.xml`
- [prescription-service/pom.xml](file:///c:/Users/asus/Desktop/ayurdhansampada/backend/prescription-service/pom.xml)

---

## 4. `application.yml`
- [prescription-service/application.yml](file:///c:/Users/asus/Desktop/ayurdhansampada/backend/prescription-service/src/main/resources/application.yml)
- Configured multipart limits:
  - `max-file-size: 10MB`
  - `max-request-size: 10MB`

---

## 5. Database Migration (Flyway)
- **V1__init_prescription.sql**: Creates `prescriptions` and `prescription_food_items` schemas:
  [V1__init_prescription.sql](file:///c:/Users/asus/Desktop/ayurdhansampada/backend/prescription-service/src/main/resources/db/migration/V1__init_prescription.sql)

---

## 6. Entity | 7. Repository
- Mapped database entities representing health records (`Prescription`) and avoided list items (`PrescriptionFoodItem`).

---

## 10. Service (OCR parsing)
- **Prescription Service Implementation**: Scans incoming text, matches clinical keywords, writes restrictions to the database, and calls `userClient.updateInternalClinicalConstraints` via OpenFeign.

---

## 15. Frontend Integration Notes
- Extends the user onboarding flow so if prescription choice is `YES`, the file is sent via Multipart data to `/api/v1/prescriptions/upload`, which immediately runs OCR and populates constraints downstream.

---

## 16. Postman Collection
Update Postman collection at [postman/milestone_4_collection.json](file:///c:/Users/asus/Desktop/ayurdhansampada/postman/milestone_4_collection.json) to cover multipart uploads, text report submissions, and histories.

---

## 17. Unit Tests & 18. Integration Tests
- **Simulated OCR Tests**: Located at [PrescriptionServiceTests.java](file:///c:/Users/asus/Desktop/ayurdhansampada/backend/prescription-service/src/test/java/com/ayurai/prescriptionservice/service/PrescriptionServiceTests.java). Verifies parsing of diabetic and peanut keywords and mocks the Feign client updates.
- **Context Load Tests**: Verified context startup with test properties mapping to an H2 database.

---

## 20. Git Commit Message
```text
feat(prescription): implement prescription upload and rule-based OCR parsing

- Create Prescription Service on port 8084 owning ayur_prescription.
- Build simulated OCR engine matching diagnostic keywords (diabetic, peanut, gluten).
- Integrate OpenFeign user client to update user clinical constraints downstream.
- Add unit test coverage and Postman verification.
```

---

## 21. Explanation of Every Class / Annotation Generated
- `@RequestParam("file")`: Standard Spring MVC annotation to bind a multipart form parameter to a `MultipartFile` object.
- `@PostMapping(value = "/upload")`: Maps incoming HTTP POST requests to handler methods.
