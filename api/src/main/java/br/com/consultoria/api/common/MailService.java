package br.com.consultoria.api.common;

import br.com.consultoria.api.config.AppProps;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Service
public class MailService {
    private static final Logger log = LoggerFactory.getLogger(MailService.class);
    private final JavaMailSender sender;
    private final AppProps props;

    public MailService(JavaMailSender sender, AppProps props) {
        this.sender = sender;
        this.props = props;
    }

    /** Assíncrono; falha de SMTP nunca quebra a requisição e o log não leva dados pessoais. */
    @Async
    public void send(String to, String subject, String text) {
        try {
            var m = new SimpleMailMessage();
            m.setFrom(props.mailFrom());
            m.setTo(to);
            m.setSubject(subject);
            m.setText(text);
            sender.send(m);
        } catch (Exception e) {
            log.warn("Falha ao enviar e-mail ({})", e.getClass().getSimpleName());
        }
    }
}
