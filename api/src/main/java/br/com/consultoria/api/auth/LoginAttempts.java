package br.com.consultoria.api.auth;

import java.time.Duration;
import java.time.Instant;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ConcurrentMap;
import org.springframework.stereotype.Component;

/** Bloqueio temporário: 5 falhas por e-mail+IP bloqueiam por 15 min a partir da primeira falha. */
@Component
public class LoginAttempts {
    private static final int MAX = 5;
    private static final Duration WINDOW = Duration.ofMinutes(15);
    private record State(int fails, Instant since) {}

    // shortcut: em memória (zera ao reiniciar e não é compartilhado entre instâncias).
    private final ConcurrentMap<String, State> states = new ConcurrentHashMap<>();

    public boolean blocked(String key) {
        var s = states.get(key);
        return s != null && s.fails() >= MAX && s.since().plus(WINDOW).isAfter(Instant.now());
    }

    public void fail(String key) {
        states.merge(key, new State(1, Instant.now()), (old, n) ->
                old.since().plus(WINDOW).isBefore(Instant.now()) ? n : new State(old.fails() + 1, old.since()));
    }

    public void clear(String key) {
        states.remove(key);
    }
}
