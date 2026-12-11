package br.com.consultoria.api.user;

import jakarta.validation.Valid;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin/users")
@PreAuthorize("hasRole('ADMIN')")
public class UserController {
    private final UserService service;

    public UserController(UserService service) {
        this.service = service;
    }

    @GetMapping
    List<UserDto> list() {
        return service.list();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    UserDto create(@Valid @RequestBody UserDto.Create r, Authentication a) {
        return service.create(r, UUID.fromString(a.getName()));
    }

    @PutMapping("/{id}")
    UserDto update(@PathVariable UUID id, @Valid @RequestBody UserDto.Update r, Authentication a) {
        return service.update(id, r, UUID.fromString(a.getName()));
    }

    @PatchMapping("/{id}/password")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void resetPassword(@PathVariable UUID id, @Valid @RequestBody UserDto.Password r, Authentication a) {
        service.resetPassword(id, r.password(), UUID.fromString(a.getName()));
    }
}
