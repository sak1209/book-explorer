-- Create database if not exists
CREATE DATABASE IF NOT EXISTS bookexplorer;
USE bookexplorer;

-- Create books table
CREATE TABLE IF NOT EXISTS books (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  availability VARCHAR(100),
  rating VARCHAR(20),
  detail_url VARCHAR(255),
  thumbnail_url VARCHAR(255),
  UNIQUE KEY unique_title (title)
);

-- Indexes for faster queries
CREATE INDEX idx_rating ON books(rating);
CREATE INDEX idx_price ON books(price);
CREATE INDEX idx_availability ON books(availability);