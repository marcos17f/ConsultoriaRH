package br.com.consultoria.api.candidate;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.nio.charset.StandardCharsets;
import org.junit.jupiter.api.Test;

class CandidatePdfValidationTest {
    private static byte[] pdf(String body) {
        return ("%PDF-1.4\n" + body + "\ntrailer<<>>\n%%EOF").getBytes(StandardCharsets.ISO_8859_1);
    }

    @Test
    void aceitaPdfLimpoEPdfComBytesJsDentroDeStreamBinario() {
        assertTrue(CandidateController.looksLikePdf(pdf("1 0 obj<<>>endobj")));
        assertTrue(CandidateController.looksLikePdf(pdf(
                "1 0 obj<</Length 20>>\nstream\nbinario/JS/JavaScript/OpenAction\nendstream\nendobj")));
    }

    @Test
    void rejeitaScriptsHexEncodedEAcoesPerigosasForaDeStream() {
        assertFalse(CandidateController.looksLikePdf(pdf("1 0 obj<</JS (app.alert(1))>>endobj")));
        assertFalse(CandidateController.looksLikePdf(pdf("1 0 obj<</JavaScript (x)>>endobj")));
        assertFalse(CandidateController.looksLikePdf(pdf("1 0 obj<</J#61vaScript (x)>>endobj")));
        assertFalse(CandidateController.looksLikePdf(pdf("1 0 obj<</OpenAction 2 0 R>>endobj")));
        assertFalse(CandidateController.looksLikePdf(pdf("1 0 obj<</AA <</O 2 0 R>>>>endobj")));
        assertFalse(CandidateController.looksLikePdf(pdf("1 0 obj<</EmbeddedFile 3 0 R>>endobj")));
        assertFalse(CandidateController.looksLikePdf("texto comum".getBytes(StandardCharsets.UTF_8)));
    }
}
