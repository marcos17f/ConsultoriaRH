package br.com.consultoria.api.user;

import br.com.consultoria.api.common.BaseEntity;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Table;

@Entity
@Table(name = "users")
public class User extends BaseEntity {
    public String name;
    public String email;
    public String passwordHash;
    @Enumerated(EnumType.STRING)
    public Role role;
    public boolean active = true;
}
