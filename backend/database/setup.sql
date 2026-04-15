-- Create Database
CREATE DATABASE IF NOT EXISTS store_rating_db;
USE store_rating_db;

-- Drop existing tables if they exist
DROP TABLE IF EXISTS ratings;
DROP TABLE IF EXISTS stores;
DROP TABLE IF EXISTS users;

-- Users Table
CREATE TABLE users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(60) NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  address VARCHAR(400),
  role ENUM('ADMIN', 'NORMAL_USER', 'STORE_OWNER') NOT NULL DEFAULT 'NORMAL_USER',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Stores Table
CREATE TABLE stores (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(60) NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  address VARCHAR(400) NOT NULL,
  owner_id INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE SET NULL
);

-- Ratings Table
CREATE TABLE ratings (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  store_id INT NOT NULL,
  rating INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY unique_user_store (user_id, store_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (store_id) REFERENCES stores(id) ON DELETE CASCADE
);

-- Create Indexes
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_stores_owner_id ON stores(owner_id);
CREATE INDEX idx_ratings_user_id ON ratings(user_id);
CREATE INDEX idx_ratings_store_id ON ratings(store_id);


INSERT INTO users (name, email, password, address, role) VALUES
('Administrator User Name', 'admin@example.com', '$2a$10$N9qo8uLOickgx2ZMRZoMye.PXt8lC9JmyJb.XQ6ZLRgN8WKMZx8DK', '123 Admin Street, New York, USA', 'ADMIN'),
('Normal User Person Name', 'user@example.com', '$2a$10$N9qo8uLOickgx2ZMRZoMye.PXt8lC9JmyJb.XQ6ZLRgN8WKMZx8DK', '456 User Avenue, Los Angeles, USA', 'NORMAL_USER'),
('Store Owner Person Name', 'owner@example.com', '$2a$10$N9qo8uLOickgx2ZMRZoMye.PXt8lC9JmyJb.XQ6ZLRgN8WKMZx8DK', '789 Owner Road, Chicago, USA', 'STORE_OWNER'),
('Another Normal User Name', 'user2@example.com', '$2a$10$N9qo8uLOickgx2ZMRZoMye.PXt8lC9JmyJb.XQ6ZLRgN8WKMZx8DK', '321 Second User Lane, Houston, USA', 'NORMAL_USER'),
('Second Store Owner Name', 'owner2@example.com', '$2a$10$N9qo8uLOickgx2ZMRZoMye.PXt8lC9JmyJb.XQ6ZLRgN8WKMZx8DK', '654 Second Owner Path, Phoenix, USA', 'STORE_OWNER');


INSERT INTO stores (name, email, address, owner_id) VALUES
('Great Electronics Store Name', 'electronics@store.com', '111 Store Street, New York, USA', 3),
('Amazing Fashion Boutique Shop', 'fashion@store.com', '222 Shop Avenue, Los Angeles, USA', 5),
('Wonderful Grocery Market Place', 'grocery@store.com', '333 Market Lane, Chicago, USA', NULL),
('Perfect Restaurant Diner Place', 'restaurant@store.com', '444 Dining Road, Houston, USA', NULL),
('Excellent Coffee House Cafe', 'coffee@store.com', '555 Cafe Drive, Phoenix, USA', NULL);


INSERT INTO ratings (user_id, store_id, rating) VALUES
(2, 1, 5),
(2, 2, 4),
(2, 3, 4),
(2, 4, 5),
(2, 5, 3),
(4, 1, 4),
(4, 2, 5),
(4, 3, 5),
(4, 4, 4),
(4, 5, 4);


SELECT 'Users:' as info;
SELECT COUNT(*) as total_users FROM users;

SELECT 'Stores:' as info;
SELECT COUNT(*) as total_stores FROM stores;

SELECT 'Ratings:' as info;
SELECT COUNT(*) as total_ratings FROM ratings;