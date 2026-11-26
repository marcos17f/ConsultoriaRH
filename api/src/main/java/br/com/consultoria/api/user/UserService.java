package br.com.consultoria.api.user;

import br.com.consultoria.api.auth.RefreshTokenRepository;
import br.com.consultoria.api.common.ApiException;
import java.util.List;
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

    public UserService(UserRepository users, RefreshTokenRepository refreshTokens, PasswordEncoder encoder) {
        this.users = users;
        this.refreshTokens = refreshTokens;
        this.encoder = encoder;
    }

    public List<UserDto> list() {
        return users.findAll().stream().sorted((a, b) -> a.name.compareToIgnoreCase(b.name)).map(UserDto::from).toList();
    }

    public UserDto create(UserDto.Create r) {
        if (users.existsByEmailIgnoreCase(r.email())) throw new ApiException(HttpStatus.CONFLICT, "E-mail já cadastrado");
        var u = new User();
        u.name = r.name();
        u.email = r.email().toLowerCase();
        u.passwordHash = encoder.encode(r.password());
        u.role = r.role();
        return UserDto.from(users.save(u));
    }

    @Transactional
    public UserDto update(UUID id, UserDto.Update r) {
        var u = users.findById(id).orElseThrow(() -> ApiException.notFound("Usuário"));
        boolean losesAdmin = u.role == Role.ADMIN && u.active && (r.role() != Role.ADMIN || !r.active());
        if (losesAdmin && users.countByRoleAndActiveTrue(Role.ADMIN) <= 1) {
            throw new ApiException(HttpStatus.CONFLICT, "Não é possível remover ou desativar o último ADMIN ativo");
        }
        u.name = r.name();
        u.role = r.role();
        u.active = r.active();
        if (!r.active()) refreshTokens.revokeAll(id);
        return UserDto.from(u);
    }

    @Transactional
    public void resetPassword(UUID id, String password) {
        var u = users.findById(id).orElseThrow(() -> ApiException.notFound("Usuário"));
        u.passwordHash = encoder.encode(password);
        refreshTokens.revokeAll(id);
    }
}
