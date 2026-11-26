package br.com.consultoria.api.service;

import br.com.consultoria.api.common.BaseEntity;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Table;
import java.util.ArrayList;
import java.util.List;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

@Entity
@Table(name = "services")
public class ServiceOffer extends BaseEntity {
    public String slug;
    @Enumerated(EnumType.STRING)
    public Area area;
    public String title;
    public String summary;
    public String description = "";
    @JdbcTypeCode(SqlTypes.JSON)
    public List<String> benefits = new ArrayList<>();
    public String icon;
    public String coverImageUrl;
    public int sortOrder;
    public boolean published;
    public String seoTitle;
    public String seoDescription;
}
