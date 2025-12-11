-- Quick SQL script to create database
-- Run this in pgAdmin Query Tool

CREATE DATABASE eng_client_db;

-- Verify database was created
SELECT datname FROM pg_database WHERE datname = 'eng_client_db';
