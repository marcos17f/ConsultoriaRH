-- Seed: serviço inicial e configurações padrão. O usuário ADMIN é criado no startup (AdminSeeder).
INSERT INTO services (id, slug, area, title, summary, description, benefits, icon, sort_order, published, seo_title, seo_description)
VALUES (gen_random_uuid(), 'consultoria-de-rh', 'RH', 'Consultoria de RH',
        'Estruturamos e fortalecemos o RH da sua empresa, do recrutamento à gestão de pessoas.',
        E'## Como ajudamos\n\nDiagnóstico do RH, desenho de processos e acompanhamento próximo para a sua equipe crescer com segurança.',
        '["Recrutamento e seleção mais assertivos","Processos de RH organizados","Redução de turnover","Cultura e desempenho alinhados"]'::jsonb,
        'users', 0, TRUE, 'Consultoria de RH para empresas',
        'Consultoria de RH sob medida: recrutamento, processos e gestão de pessoas.');

INSERT INTO site_settings (key, value) VALUES
    ('brand_name', to_jsonb('Consultoria RH'::text)),
    ('tagline', to_jsonb('Pessoas e processos em harmonia'::text)),
    ('whatsapp_number', to_jsonb('5500000000000'::text)),
    ('whatsapp_default_message', to_jsonb('Olá! Gostaria de saber mais sobre os serviços.'::text)),
    ('contact_email', to_jsonb('contato@exemplo.com.br'::text)),
    ('phone', to_jsonb(''::text)),
    ('instagram', to_jsonb(''::text)),
    ('linkedin', to_jsonb(''::text)),
    ('home_hero_title', to_jsonb('RH estratégico para empresas que querem crescer'::text)),
    ('home_hero_subtitle', to_jsonb('Consultoria próxima, prática e feita sob medida para o seu negócio.'::text)),
    ('home_about_text', to_jsonb('Somos uma consultoria de RH que une método e proximidade para apoiar empresas em todas as fases.'::text)),
    ('about_history', to_jsonb('Nossa história começa com a vontade de tornar o RH mais humano e eficiente.'::text)),
    ('about_values', to_jsonb('Ética, proximidade, clareza e resultado.'::text)),
    ('privacy_policy', to_jsonb(E'## Política de Privacidade\n\nTratamos seus dados conforme a LGPD, apenas para responder ao seu contato.'::text)),
    ('default_seo_title', to_jsonb('Consultoria RH'::text)),
    ('default_seo_description', to_jsonb('Consultoria de RH para empresas: recrutamento, processos e gestão de pessoas.'::text)),
    ('og_image_url', to_jsonb(''::text));
