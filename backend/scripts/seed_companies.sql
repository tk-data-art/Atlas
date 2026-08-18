-- Seed sample companies for Atlas
-- Run after migrations + RLS policies

INSERT INTO companies (symbol, name, exchange, sector, isin, description) VALUES
('ITC', 'ITC Limited', 'NSE', 'FMCG / Cigarettes / Hotels / Paper', 'INE154A01025',
 'Diversified Indian conglomerate with leading positions in FMCG, cigarettes, hotels, and paperboards.'),

('INFY', 'Infosys Limited', 'NSE', 'Information Technology', 'INE009A01021',
 'Global leader in consulting, technology, and outsourcing services with deep domain capabilities.'),

('SJVN', 'SJVN Limited', 'NSE', 'Power', 'INE759L01017',
 'Indian public sector power company focused on hydroelectric generation and solar projects.'),

('RAILTEL', 'RailTel Corporation of India', 'NSE', 'Telecommunications', 'INE0DD101011',
 'Public sector telecom provider leveraging Indian Railways infrastructure for nationwide fiber network.'),

('AMARAJABAT', 'Amara Raja Batteries', 'NSE', 'Automotive / Batteries', 'INE885A01032',
 'Leading Indian battery manufacturer specializing in lead-acid and lithium-ion solutions for automotive and industrial use.');
