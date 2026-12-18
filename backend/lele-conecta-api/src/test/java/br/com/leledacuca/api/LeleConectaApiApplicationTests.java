package br.com.leledacuca.api;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;
import org.springframework.boot.test.context.SpringBootTest;

/**
 * Sobe o contexto completo (Flyway + validação do Hibernate contra o banco).
 * Só roda quando há banco configurado: defina DB_PASSWORD (e DB_URL, se necessário).
 */
@SpringBootTest
@EnabledIfEnvironmentVariable(named = "DB_PASSWORD", matches = ".+")
class LeleConectaApiApplicationTests {

    @Test
    void contextLoads() {
    }
}
