package br.com.consultoria.api.user;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.UUID;

public record UserDto(UUID id, String name, String email, Role role, boolean active) {
    public static UserDto from(User u) {
        return new UserDto(u.id, u.name, u.email, u.role, u.active);
    }

    public record Create(@NotBlank @Size(max = 120) String name, @NotBlank @Email @Size(max = 255) String email,
                         @NotBlank @Size(min = 8, max = 72) String password, @NotNull Role role) {}

    public record Update(@NotBlank @Size(max = 120) String name, @NotNull Role role, @NotNull Boolean active) {}

    public record Password(@NotBlank @Size(min = 8, max = 72) String password) {}
}
