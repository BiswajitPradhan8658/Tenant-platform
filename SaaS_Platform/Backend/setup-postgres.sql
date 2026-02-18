-- PostgreSQL Setup Script
-- This script sets up the database and user for the SaaS platform

-- Create database
CREATE DATABASE IF NOT EXISTS saas_db;

-- Create or reset password for postgres user (if needed for specific setup)
-- ALTER USER postgres WITH PASSWORD 'admin123';

-- Connect to the database and create extensions if needed
-- Note: Extensions can be created after connecting to saas_db
