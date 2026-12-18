-- V001 - Extensões necessárias ao projeto Lelé Conecta
-- pg_trgm: busca aproximada por nome; unaccent: normalização de acentos;
-- btree_gist: restrições de exclusão (EX) combinando igualdade e intervalos.
CREATE EXTENSION pg_trgm WITH SCHEMA public;
CREATE EXTENSION unaccent WITH SCHEMA public;
CREATE EXTENSION btree_gist WITH SCHEMA public;
