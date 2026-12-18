package br.com.leledacuca.api.shared.util;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.text.Normalizer;
import java.util.Locale;
import java.util.regex.Pattern;

/** Normalizações usadas antes de validar/persistir dados (espelham as triggers do banco). */
public final class NormalizacaoUtil {

    private static final Pattern NAO_DIGITOS = Pattern.compile("\\D");
    private static final Pattern ESPACOS = Pattern.compile("\\s+");
    private static final Pattern ACENTOS = Pattern.compile("\\p{M}");
    private static final Pattern EMAIL = Pattern.compile("^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$");

    private NormalizacaoUtil() {
    }

    /** Remove espaços extras; texto vazio vira null. */
    public static String textoOuNulo(String valor) {
        if (valor == null) {
            return null;
        }
        String limpo = ESPACOS.matcher(valor.trim()).replaceAll(" ");
        return limpo.isEmpty() ? null : limpo;
    }

    public static String somenteDigitos(String valor) {
        if (valor == null) {
            return null;
        }
        String digitos = NAO_DIGITOS.matcher(valor).replaceAll("");
        return digitos.isEmpty() ? null : digitos;
    }

    public static String email(String valor) {
        String texto = textoOuNulo(valor);
        return texto == null ? null : texto.toLowerCase(Locale.ROOT);
    }

    public static boolean emailValido(String valor) {
        return valor != null && valor.length() <= 150 && EMAIL.matcher(valor).matches();
    }

    /** Telefone brasileiro com DDD: 10 ou 11 dígitos. */
    public static boolean telefoneValido(String digitos) {
        return digitos != null && (digitos.length() == 10 || digitos.length() == 11);
    }

    public static String uf(String valor) {
        String texto = textoOuNulo(valor);
        return texto == null ? null : texto.toUpperCase(Locale.ROOT);
    }

    /** Minúsculas, sem acentos e com espaços simples (igual a fn_normalizar_busca no banco). */
    public static String busca(String valor) {
        if (valor == null) {
            return "";
        }
        String semAcento = ACENTOS.matcher(Normalizer.normalize(valor, Normalizer.Form.NFD)).replaceAll("");
        return ESPACOS.matcher(semAcento.toLowerCase(Locale.ROOT).trim()).replaceAll(" ");
    }

    /** Arredonda valores monetários para 2 casas (HALF_UP). */
    public static BigDecimal dinheiro(BigDecimal valor) {
        return valor == null ? null : valor.setScale(2, RoundingMode.HALF_UP);
    }

    /** Distâncias com 3 casas decimais. */
    public static BigDecimal distancia(BigDecimal valor) {
        return valor == null ? null : valor.setScale(3, RoundingMode.HALF_UP);
    }
}
