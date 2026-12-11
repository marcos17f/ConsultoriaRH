package br.com.consultoria.api.auth;

import java.time.Duration;
import java.time.Instant;
import java.util.Iterator;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ConcurrentMap;
import java.util.concurrent.atomic.AtomicInteger;
import org.springframework.stereotype.Component;

/** Bloqueio temporário: 5 falhas por e-mail+IP bloqueiam por 15 min, com teto de memória e limpeza de expirados. */
@Component
public class LoginAttempts {
    private static final int MAX = 5;
    static final int MAX_ENTRIES = 10_000;
    private static final int CLEANUP_EVERY = 256;
    private static final Duration WINDOW = Duration.ofMinutes(15);

    private record State(int fails, Instant since) {}

    private final ConcurrentMap<String, State> states = new ConcurrentHashMap<>();
    private final AtomicInteger ops = new AtomicInteger();

    public boolean blocked(String key) {
        var s = states.get(key);
        if (s == null) return false;
        Instant now = Instant.now();
        if (!s.since().plus(WINDOW).isAfter(now)) {
            states.remove(key, s);
            return false;
        }
        return s.fails() >= MAX;
    }

    public void fail(String key) {
        Instant now = Instant.now();
        if ((ops.incrementAndGet() & (CLEANUP_EVERY - 1)) == 0 || states.size() >= MAX_ENTRIES) {
            evictExpired(now);
        }
        if (states.size() >= MAX_ENTRIES && !states.containsKey(key)) {
            evictSome();
        }
        states.merge(key, new State(1, now), (old, n) ->
                old.since().plus(WINDOW).isBefore(now) ? n : new State(old.fails() + 1, old.since()));
    }

    public void clear(String key) {
        states.remove(key);
    }

    public int size() {
        return states.size();
    }

    private void evictExpired(Instant now) {
        states.entrySet().removeIf(e -> !e.getValue().since().plus(WINDOW).isAfter(now));
    }

    private void evictSome() {
        int toRemove = Math.max(1, MAX_ENTRIES / 10);
        Iterator<Map.Entry<String, State>> it = states.entrySet().iterator();
        while (it.hasNext() && toRemove-- > 0) {
            it.next();
            it.remove();
        }
    }
}
