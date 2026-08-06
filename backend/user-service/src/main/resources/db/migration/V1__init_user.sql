CREATE TABLE IF NOT EXISTS user_profiles (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL UNIQUE,
    email VARCHAR(150) NOT NULL UNIQUE,
    height_cm DOUBLE NOT NULL,
    weight_kg DOUBLE NOT NULL,
    activity_level VARCHAR(50) NOT NULL,
    food_preference VARCHAR(50) NOT NULL,
    goal VARCHAR(100) NOT NULL,
    country VARCHAR(100) NOT NULL,
    state VARCHAR(100),
    city VARCHAR(100),
    season VARCHAR(50) DEFAULT 'Vasanta (Spring)',
    has_completed_assessment BOOLEAN DEFAULT FALSE,
    retains_quiz_results BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS clinical_constraints (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL UNIQUE,
    allergies VARCHAR(500),
    medical_conditions VARCHAR(500),
    food_intolerances VARCHAR(500),
    recent_health_events VARCHAR(500),
    prescription_uploaded BOOLEAN DEFAULT FALSE,
    prescription_file_url VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS prakriti_assessments (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    q1_ans CHAR(1) NOT NULL,
    q2_ans CHAR(1) NOT NULL,
    q3_ans CHAR(1) NOT NULL,
    q4_ans CHAR(1) NOT NULL,
    vata_score INT NOT NULL,
    pitta_score INT NOT NULL,
    kapha_score INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS vikriti_assessments (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    q1_ans CHAR(1) NOT NULL,
    q2_ans CHAR(1) NOT NULL,
    q3_ans CHAR(1) NOT NULL,
    q4_ans CHAR(1) NOT NULL,
    vata_score INT NOT NULL,
    pitta_score INT NOT NULL,
    kapha_score INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS agni_assessments (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    q1_ans CHAR(1) NOT NULL,
    q2_ans CHAR(1) NOT NULL,
    q3_ans CHAR(1) NOT NULL,
    q4_ans CHAR(1) NOT NULL,
    agni_state VARCHAR(50) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS assessment_questions (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    department VARCHAR(50) NOT NULL,
    question_text VARCHAR(255) NOT NULL,
    option_a VARCHAR(255) NOT NULL,
    option_b VARCHAR(255) NOT NULL,
    option_c VARCHAR(255) NOT NULL,
    option_d VARCHAR(255) NOT NULL,
    weight_a VARCHAR(50),
    weight_b VARCHAR(50),
    weight_c VARCHAR(50),
    weight_d VARCHAR(50)
);
