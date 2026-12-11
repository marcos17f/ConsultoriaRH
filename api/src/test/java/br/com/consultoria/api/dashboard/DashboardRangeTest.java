package br.com.consultoria.api.dashboard;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import br.com.consultoria.api.common.ApiException;
import java.time.LocalDate;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;

class DashboardRangeTest {
    @Test
    void aceitaIntervaloDentroDeUmAnoERejeitaInvalidoOuGigante() {
        assertDoesNotThrow(() -> DashboardController.validateRange(LocalDate.of(2026, 1, 1), LocalDate.of(2026, 12, 31)));

        ApiException inverted = assertThrows(ApiException.class,
                () -> DashboardController.validateRange(LocalDate.of(2026, 5, 10), LocalDate.of(2026, 5, 1)));
        assertEquals(HttpStatus.BAD_REQUEST, inverted.status);

        ApiException huge = assertThrows(ApiException.class,
                () -> DashboardController.validateRange(LocalDate.of(1, 1, 1), LocalDate.of(9999, 12, 31)));
        assertEquals(HttpStatus.BAD_REQUEST, huge.status);
    }
}
