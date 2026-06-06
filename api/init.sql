-- AquaTrack - Schéma MySQL (compatible o2switch)
-- Exécuter une fois sur la base julienv_AquaTrack

SET NAMES utf8mb4;

CREATE TABLE IF NOT EXISTS aquariums (
  id VARCHAR(36) PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  volume_l DECIMAL(10,2) NOT NULL DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS readings (
  id VARCHAR(36) PRIMARY KEY,
  `date` DATETIME NOT NULL,
  aquarium_id VARCHAR(36) NULL,
  no2 DECIMAL(10,2) DEFAULT NULL,
  no3 DECIMAL(10,2) DEFAULT NULL,
  gh DECIMAL(10,2) DEFAULT NULL,
  kh DECIMAL(10,2) DEFAULT NULL,
  ph DECIMAL(10,2) DEFAULT NULL,
  cl2 DECIMAL(10,2) DEFAULT NULL,
  co2 DECIMAL(10,2) DEFAULT NULL,
  temperature DECIMAL(5,2) DEFAULT NULL,
  notes TEXT NULL,
  FOREIGN KEY (aquarium_id) REFERENCES aquariums(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS aquarium_stock (
  id VARCHAR(36) PRIMARY KEY,
  aquarium_id VARCHAR(36) NOT NULL,
  species_id VARCHAR(100) NOT NULL,
  `count` INT NOT NULL DEFAULT 1,
  FOREIGN KEY (aquarium_id) REFERENCES aquariums(id) ON DELETE CASCADE
);

-- Index sur la date pour les tris (les FK créent déjà un index sur aquarium_id)
CREATE INDEX idx_readings_date ON readings(`date`);
