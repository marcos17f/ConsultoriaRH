package br.com.consultoria.api.job;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.util.UUID;

@Entity
@Table(name = "jobs")
public class Job {
    @Id @GeneratedValue(strategy = GenerationType.UUID)
    public UUID id;
    public String title;
    public String location;
    public String contractType;
    public String area;
    public String description;
    public boolean published;
    public int sortOrder;
}
