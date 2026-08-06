CREATE TABLE IF NOT EXISTS foods (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    recipe_name VARCHAR(255) NOT NULL,
    cuisine VARCHAR(255),
    total_time_in_mins INT,
    ingredient_count INT,
    veg_non_veg VARCHAR(100),
    digestibility VARCHAR(255),
    agni_impact VARCHAR(255),
    dosha_effect_vata_pitta_kapha VARCHAR(255),
    recommended_season VARCHAR(255),
    contraindications VARCHAR(500),
    age_group VARCHAR(255),
    health_goal VARCHAR(255),
    ingredients TEXT,
    extracted_image_url VARCHAR(1000),
    translated_instructions TEXT
);

CREATE TABLE IF NOT EXISTS viruddha_combinations (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    food_a VARCHAR(100) NOT NULL,
    food_b VARCHAR(100) NOT NULL,
    reason VARCHAR(255) NOT NULL
);

CREATE TABLE IF NOT EXISTS knowledge_nodes (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    node_type VARCHAR(50) NOT NULL,
    name VARCHAR(255) NOT NULL,
    reference_id VARCHAR(100)
);

CREATE TABLE IF NOT EXISTS knowledge_edges (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    source_node_id BIGINT NOT NULL,
    target_node_id BIGINT NOT NULL,
    relationship_type VARCHAR(100) NOT NULL,
    weight DOUBLE DEFAULT 1.0
);

CREATE TABLE IF NOT EXISTS recommendation_history (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    recipe_id BIGINT NOT NULL,
    compatibility_status VARCHAR(50) NOT NULL,
    confidence_score INT NOT NULL,
    reason TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
