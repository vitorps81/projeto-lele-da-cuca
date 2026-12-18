-- V002 - Funções auxiliares usadas por triggers, índices e restrições

-- Normaliza texto para busca: minúsculas, sem acentos e sem espaços duplicados.
CREATE FUNCTION fn_normalizar_busca(texto TEXT)
RETURNS TEXT
LANGUAGE sql
STABLE
AS $$
    SELECT btrim(regexp_replace(lower(public.unaccent(coalesce(texto, ''))), '\s+', ' ', 'g'))
$$;

-- Atualiza a coluna atualizado_em em qualquer UPDATE.
CREATE FUNCTION fn_atualizar_atualizado_em()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    NEW.atualizado_em := NOW();
    RETURN NEW;
END;
$$;

-- Preenche nome_busca a partir de nome (clientes e produtos).
CREATE FUNCTION fn_preencher_nome_busca()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    NEW.nome := btrim(regexp_replace(NEW.nome, '\s+', ' ', 'g'));
    NEW.nome_busca := fn_normalizar_busca(NEW.nome);
    RETURN NEW;
END;
$$;

-- Normaliza e-mail (minúsculas, sem espaços) e telefone (somente dígitos).
CREATE FUNCTION fn_normalizar_contato()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    IF NEW.email IS NOT NULL THEN
        NEW.email := NULLIF(lower(btrim(NEW.email)), '');
    END IF;
    IF NEW.telefone IS NOT NULL THEN
        NEW.telefone := NULLIF(regexp_replace(NEW.telefone, '\D', '', 'g'), '');
    END IF;
    RETURN NEW;
END;
$$;
