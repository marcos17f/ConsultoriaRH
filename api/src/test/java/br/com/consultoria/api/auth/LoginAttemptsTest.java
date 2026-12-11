package br.com.consultoria.api.auth;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.Test;

class LoginAttemptsTest {
    @Test
    void bloqueiaApos5FalhasELimitaCrescimentoEmMemoria() {
        var attempts = new LoginAttempts();
        for (int i = 0; i < 4; i++) {
            attempts.fail("u@x.com|1.1.1.1");
            assertFalse(attempts.blocked("u@x.com|1.1.1.1"));
        }
        attempts.fail("u@x.com|1.1.1.1");
        assertTrue(attempts.blocked("u@x.com|1.1.1.1"));
        attempts.clear("u@x.com|1.1.1.1");
        assertFalse(attempts.blocked("u@x.com|1.1.1.1"));

        for (int i = 0; i < LoginAttempts.MAX_ENTRIES + 500; i++) {
            attempts.fail("rand" + i + "@x.com|1.1.1.1");
        }
        assertTrue(attempts.size() <= LoginAttempts.MAX_ENTRIES);
    }
}
