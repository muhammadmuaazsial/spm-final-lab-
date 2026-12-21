CREATE DATABASE IF NOT EXISTS campus_complaints
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
USE campus_complaints;

CREATE TABLE IF NOT EXISTS users (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  registration_no VARCHAR(20) NOT NULL,
  password_hash VARCHAR(180) NOT NULL,
  role ENUM('Student', 'Administrator') NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_users_registration_no (registration_no)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS complaints (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  student_id INT UNSIGNED NOT NULL,
  category ENUM(
    'Classroom',
    'Laboratory',
    'Furniture',
    'Electricity',
    'Internet Connectivity'
  ) NOT NULL,
  location VARCHAR(150) NOT NULL,
  title VARCHAR(150) NOT NULL,
  description VARCHAR(2000) NOT NULL,
  status ENUM('Pending', 'In Progress', 'Resolved') NOT NULL DEFAULT 'Pending',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_complaints_student_id (student_id),
  CONSTRAINT fk_complaints_student
    FOREIGN KEY (student_id) REFERENCES users (id)
) ENGINE=InnoDB;

INSERT INTO users (name, registration_no, password_hash, role)
VALUES
  ('Campus Administrator', 'ADMIN-001', 'scrypt$cb4839479977d6a0ebf9b65c8e4616c3$17cc8350becebbbff3dc241bd5f2c6a2244b109ec0f4f79a1220e615deb8cf058d81b9bf9c40f3e0e1588a5577e9b96db104544605db493a0cb96faac3d5241a', 'Administrator'),
  ('Ayesha Student', 'FA23-BSE-026', 'scrypt$7b33144335a831393ccaf6b56d65bfd2$19eba39e7dfa11e45f8eb84cf36af8e8bc9b4e3761f31483634bd5d30431be04f2ef42749619da16debb4d9080189d0cafb0c87ca22de1fba55bf59566f2f1ef', 'Student'),
  ('Bilal Student', 'FA23-BSE-027', 'scrypt$702a429d63eacfa8a3c2cb90fdbd1c4e$5ad65497bebc4ebe0362e5059e16e13f00d39ac6244c057ad0e5ea68e50811ba1e93ff09f7452ccb129d677cbd7bd388398814bb8e188d70599674ad863df77d', 'Student')
ON DUPLICATE KEY UPDATE
  name = VALUES(name),
  password_hash = VALUES(password_hash),
  role = VALUES(role);
