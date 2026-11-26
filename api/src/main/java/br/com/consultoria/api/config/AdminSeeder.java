package br.com.consultoria.api.config;

import br.com.consultoria.api.user.Role;
import br.com.consultoria.api.user.User;
import br.com.consultoria.api.user.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

/** Cria o primeiro ADMIN a partir de ADMIN_EMAIL/ADMIN_PASSWORD (hash no startup, nunca no SQL). */
@Component
public class AdminSeeder implements ApplicationRunner {
    private static final Logger log = LoggerFactory.getLogger(AdminSeeder.class);
    private final UserRepository users;
    private final PasswordEncoder encoder;
    private final AppProps props;

    public AdminSeeder(UserRepository users, PasswordEncoder encoder, AppProps props) {
        this.users = users;
        this.encoder = encoder;
        this.props = props;
    }

    @Override
    public void run(ApplicationArguments args) {
        if (users.count() > 0) return;
        if (props.adminEmail().isBlank() || props.adminPassword().isBlank()) {
            log.warn("Nenhum usuário existe e ADMIN_EMAIL/ADMIN_PASSWORD não foram definidos");
            return;
        }
        var u = new User();
        u.name = "Administrador";
        u.email = props.adminEmail().toLowerCase();
        u.passwordHash = encoder.encode(props.adminPassword());
        u.role = Role.ADMIN;
        users.save(u);
        log.info("Usuário ADMIN inicial criado");
    }
}
