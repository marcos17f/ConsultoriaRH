package br.com.consultoria.api.common;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.time.Duration;
import org.junit.jupiter.api.Test;

class RateLimiterTest {
    @Test
    void limitaConsumoERespeitaTetoDeMemoria() {
        var limiter = new RateLimiter();
        assertTrue(limiter.tryConsume("ip:1", 2, Duration.ofMinutes(5)));
        assertTrue(limiter.tryConsume("ip:1", 2, Duration.ofMinutes(5)));
        assertFalse(limiter.tryConsume("ip:1", 2, Duration.ofMinutes(5)));

        for (int i = 0; i < RateLimiter.MAX_ENTRIES + 500; i++) {
            limiter.tryConsume("flood:" + i, 5, Duration.ofMinutes(5));
        }
        assertTrue(limiter.size() <= RateLimiter.MAX_ENTRIES);
    }
}
