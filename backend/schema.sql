-- EventBooker database schema (MySQL 8).
-- Reconstructed from the queries in src/repositories. Review it before using it in production.

CREATE DATABASE IF NOT EXISTS event_booker CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE event_booker;

CREATE TABLE users (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  email         VARCHAR(255) NOT NULL UNIQUE,
  first_name    VARCHAR(100) NOT NULL,
  last_name     VARCHAR(100) NOT NULL,
  role          ENUM('admin', 'event_creator') NOT NULL DEFAULT 'event_creator',
  status        ENUM('active', 'inactive')     NOT NULL DEFAULT 'active',
  password_hash VARCHAR(255) NOT NULL,
  created_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE categories (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(100) NOT NULL UNIQUE,
  description TEXT
);

CREATE TABLE events (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  title        VARCHAR(255) NOT NULL,
  description  TEXT NOT NULL,
  occurs_at    DATETIME NOT NULL,
  location     VARCHAR(255) NOT NULL,
  category_id  INT NOT NULL,
  author_id    INT NOT NULL,
  max_capacity INT NULL,
  views        INT NOT NULL DEFAULT 0,
  likes        INT NOT NULL DEFAULT 0,
  dislikes     INT NOT NULL DEFAULT 0,
  created_at   TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (category_id) REFERENCES categories(id),
  FOREIGN KEY (author_id)   REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE tags (
  id   INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE
);

CREATE TABLE event_tags (
  event_id INT NOT NULL,
  tag_id   INT NOT NULL,
  PRIMARY KEY (event_id, tag_id),
  FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE,
  FOREIGN KEY (tag_id)   REFERENCES tags(id)   ON DELETE CASCADE
);

CREATE TABLE comments (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  event_id    INT NOT NULL,
  author_name VARCHAR(100) NOT NULL,
  text        TEXT NOT NULL,
  likes       INT NOT NULL DEFAULT 0,
  dislikes    INT NOT NULL DEFAULT 0,
  created_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE
);

-- One reaction per visitor per event/comment (visitor_id comes from an anonymous cookie)
CREATE TABLE event_reactions (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  event_id   INT NOT NULL,
  visitor_id VARCHAR(64) NOT NULL,
  reaction   ENUM('like', 'dislike') NOT NULL,
  UNIQUE KEY uq_event_visitor (event_id, visitor_id),
  FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE
);

CREATE TABLE comment_reactions (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  comment_id INT NOT NULL,
  visitor_id VARCHAR(64) NOT NULL,
  reaction   ENUM('like', 'dislike') NOT NULL,
  UNIQUE KEY uq_comment_visitor (comment_id, visitor_id),
  FOREIGN KEY (comment_id) REFERENCES comments(id) ON DELETE CASCADE
);

-- A view is counted once per visitor
CREATE TABLE event_views (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  event_id   INT NOT NULL,
  visitor_id VARCHAR(64) NOT NULL,
  UNIQUE KEY uq_view (event_id, visitor_id),
  FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE
);

CREATE TABLE rsvps (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  event_id        INT NOT NULL,
  user_identifier VARCHAR(255) NOT NULL,
  created_at      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_rsvp (event_id, user_identifier),
  FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE
);
