package br.com.consultoria.api.lead;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.Test;

class LeadCsvTest {
    @Test
    void neutralizaFormulasInclusiveComEspacoOuQuebraALeft() {
        assertEquals("\"'=HYPERLINK(\"\"http://x\"\")\"", LeadService.csv("=HYPERLINK(\"http://x\")"));
        assertEquals("\"' =HYPERLINK(1)\"", LeadService.csv(" =HYPERLINK(1)"));
        assertEquals("\"'\n=cmd|' /C calc'!A0\"", LeadService.csv("\n=cmd|' /C calc'!A0"));
        assertEquals("\"'|cmd\"", LeadService.csv("|cmd"));
        assertEquals("\"'+5511999999999\"", LeadService.csv("+5511999999999"));
        assertEquals("\"Maria Silva\"", LeadService.csv("Maria Silva"));
        assertEquals("", LeadService.csv(null));
    }
}
