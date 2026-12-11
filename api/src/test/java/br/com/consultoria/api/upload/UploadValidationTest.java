package br.com.consultoria.api.upload;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;

import org.junit.jupiter.api.Test;

class UploadValidationTest {
    @Test
    void validaAssinaturaCompletaDeImagens() {
        byte[] validPng = {(byte) 0x89, 'P', 'N', 'G', 0x0D, 0x0A, 0x1A, 0x0A, 0, 0};
        byte[] truncatedHeaderPng = {(byte) 0x89, 'P', 'N', 'G', 'X', 'Y', 'Z', 'W', 0, 0};
        byte[] validJpg = {(byte) 0xFF, (byte) 0xD8, (byte) 0xFF, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0};
        byte[] validWebp = {'R', 'I', 'F', 'F', 0, 0, 0, 0, 'W', 'E', 'B', 'P', 0};

        assertEquals("png", UploadController.extensionByContent(validPng));
        assertNull(UploadController.extensionByContent(truncatedHeaderPng));
        assertEquals("jpg", UploadController.extensionByContent(validJpg));
        assertEquals("webp", UploadController.extensionByContent(validWebp));
    }
}
