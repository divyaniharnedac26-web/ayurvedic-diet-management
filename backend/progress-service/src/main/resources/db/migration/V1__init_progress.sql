CREATE TABLE IF NOT EXISTS daily_metrics (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    date DATE NOT NULL,
    water_intake_ml INT DEFAULT 0,
    water_target_ml INT DEFAULT 2500,
    steps_walked INT DEFAULT 0,
    steps_target INT DEFAULT 8000,
    sleep_hours DOUBLE DEFAULT 0.0,
    sleep_target_hours DOUBLE DEFAULT 8.0,
    meditation_mins INT DEFAULT 0,
    meditation_target_mins INT DEFAULT 20,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uq_user_date (user_id, date)
);
