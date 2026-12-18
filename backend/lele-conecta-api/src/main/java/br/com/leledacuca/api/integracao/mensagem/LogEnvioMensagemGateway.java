package br.com.leledacuca.api.integracao.mensagem;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

import br.com.leledacuca.api.config.AppProperties;

/**
 * Implementação provisória: não envia nada, apenas registra no log.
 * O código só aparece no log quando app.seguranca.exibir-codigos-no-log=true (perfil dev).
 */
@Component
public class LogEnvioMensagemGateway implements EnvioMensagemGateway {

    private static final Logger log = LoggerFactory.getLogger(LogEnvioMensagemGateway.class);

    private final boolean exibirCodigo;

    public LogEnvioMensagemGateway(AppProperties propriedades) {
        this.exibirCodigo = propriedades.seguranca().exibirCodigosNoLog();
    }

    @Override
    public void enviarCodigo(String destino, Finalidade finalidade, String codigo) {
        if (exibirCodigo) {
            log.warn("[DEV] Código {} para {}: {}", finalidade, mascarar(destino), codigo);
        } else {
            log.info("Código {} gerado para {} (provedor de envio ainda não configurado).", finalidade,
                    mascarar(destino));
        }
    }

    private static String mascarar(String destino) {
        if (destino == null) {
            return "***";
        }
        int arroba = destino.indexOf('@');
        if (arroba > 1) {
            return destino.charAt(0) + "***" + destino.substring(arroba);
        }
        return destino.length() > 4 ? "***" + destino.substring(destino.length() - 4) : "***";
    }
}
