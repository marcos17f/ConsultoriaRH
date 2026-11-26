package br.com.consultoria.api.testimonial;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.util.UUID;

@Entity
@Table(name = "testimonials")
public class Testimonial {
    @Id @GeneratedValue(strategy = GenerationType.UUID)
    public UUID id;
    public String author;
    public String role;
    public String text;
    public boolean published;
    public int sortOrder;
}
