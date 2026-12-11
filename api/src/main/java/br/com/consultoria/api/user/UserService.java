package br.com.consultoria.api.user;

import br.com.consultoria.api.audit.AuditService;
import br.com.consultoria.api.auth.RefreshTokenRepository;
import br.com.consultoria.api.common.ApiException;
import java.util.List;
import java.util.Locale;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class UserService {
    private final UserRepository users;
    private final RefreshTokenRepository refreshTokens;
    private final PasswordEncoder encoder;
    private final AuditService audit;

    public UserService(UserRepository users, RefreshTokenRepository refreshTokens, PasswordEncoder encoder,
                       AuditService audit) {
        this.users = users;
        this.refreshTokens = refreshTokens;
        this.encoder = encoder;
        this.audit = audit;
    }

    @Transactional(readOnly = true)
    public List<UserDto> list() {
        return users.findAll().stream().sorted((a, b) -> a.name.compareToIgnoreCase(b.name)).map(UserDto::from).toList();
    }

    @Transactional
    public UserDto create(UserDto.Create r, UUID actorId) {
        String email = r.email().strip().toLowerCase(Locale.ROOT);
        if (users.existsByEmailIgnoreCase(email)) throw new ApiException(HttpStatus.CONFLICT, "E-mail já cadastrado");
        var u = new User();
        u.name = r.name().strip();
        u.email = email;
        u.passwordHash = encoder.encode(r.password());
        u.role = r.role();
        var saved = users.save(u);
        audit.log(actorId, "USER_CREATED", "user", saved.id, "role=" + saved.role);
        return UserDto.from(saved);
    }

    @Transactional
    public UserDto update(UUID id, UserDto.Update r, UUID actorId) {
        var u = users.findById(id).orElseThrow(() -> ApiException.notFound("Usuário"));
        boolean losesAdmin = u.role == Role.ADMIN && u.active && (r.role() != Role.ADMIN || !r.active());
        if (losesAdmin && users.findActiveByRoleForUpdate(Role.ADMIN).size() <= 1) {
            throw new ApiException(HttpStatus.CONFLICT, "Não é possível remover ou desativar o último ADMIN ativo");
        }
        boolean roleChanged = u.role != r.role();
        boolean activeChanged = u.active != r.active();
        String detail = u.role + "/" + u.active + " -> " + r.role() + "/" + r.active();
        u.name = r.name().strip();
        u.role = r.role();
        u.active = r.active();
        if (!r.active() || roleChanged) {
            refreshTokens.revokeAll(id);
        }
        if (roleChanged || activeChanged) {
            audit.log(actorId, "USER_UPDATED", "user", id, detail);
        }
        return UserDto.from(u);
    }

    @Transactional
    public void resetPassword(UUID id, String password, UUID actorId) {
        var u = users.findById(id).orElseThrow(() -> ApiException.notFound("Usuário"));
        u.passwordHash = encoder.encode(password);
        refreshTokens.revokeAll(id);
        audit.log(actorId, "USER_PASSWORD_RESET", "user", id, null);
    }
}
