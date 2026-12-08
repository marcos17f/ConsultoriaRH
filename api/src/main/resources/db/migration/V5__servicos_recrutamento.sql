-- Serviços de Recrutamento e Seleção da Integra Soluções (substitui o serviço de exemplo do seed).
DELETE FROM services WHERE slug = 'consultoria-de-rh';
INSERT INTO services (id, slug, area, title, summary, description, benefits, icon, sort_order, published, seo_title, seo_description)
VALUES (gen_random_uuid(), 'recrutamento-e-selecao', 'RH', 'Recrutamento e Seleção', 'Condução completa de processos seletivos, desde o alinhamento do perfil profissional até a identificação e apresentação de candidatos qualificados.', $d$## O que está incluso

Condução completa de processos seletivos, desde o alinhamento do perfil profissional até a identificação e apresentação de candidatos qualificados.

- Alinhamento do perfil e dos requisitos da vaga
- Divulgação e atração de candidatos aderentes
- Acompanhamento até a apresentação dos finalistas
- Foco em vagas administrativas e operacionais

## Para quem é

Empresas que precisam contratar para vagas administrativas e operacionais com agilidade, critério e foco no resultado.$d$, '["Alinhamento do perfil e dos requisitos da vaga", "Divulgação e atração de candidatos aderentes", "Acompanhamento até a apresentação dos finalistas", "Foco em vagas administrativas e operacionais"]'::jsonb, 'users', 0, TRUE, 'Recrutamento e Seleção', 'Condução completa de processos seletivos, desde o alinhamento do perfil profissional até a identificação e apresentação de candidatos qualificados.')
ON CONFLICT (slug) DO NOTHING;
INSERT INTO services (id, slug, area, title, summary, description, benefits, icon, sort_order, published, seo_title, seo_description)
VALUES (gen_random_uuid(), 'triagem-e-analise-de-curriculos', 'RH', 'Triagem e Análise de Currículos', 'Análise criteriosa de currículos, considerando experiências, competências e requisitos definidos pela empresa contratante.', $d$## O que está incluso

Análise criteriosa de currículos, considerando experiências, competências e requisitos definidos pela empresa contratante.

- Leitura criteriosa de cada currículo
- Verificação de experiências e competências
- Aderência aos requisitos definidos pela empresa
- Perfis organizados para a sua avaliação

## Para quem é

Empresas que precisam contratar para vagas administrativas e operacionais com agilidade, critério e foco no resultado.$d$, '["Leitura criteriosa de cada currículo", "Verificação de experiências e competências", "Aderência aos requisitos definidos pela empresa", "Perfis organizados para a sua avaliação"]'::jsonb, 'clipboard-list', 1, TRUE, 'Triagem e Análise de Currículos', 'Análise criteriosa de currículos, considerando experiências, competências e requisitos definidos pela empresa contratante.')
ON CONFLICT (slug) DO NOTHING;
INSERT INTO services (id, slug, area, title, summary, description, benefits, icon, sort_order, published, seo_title, seo_description)
VALUES (gen_random_uuid(), 'entrevistas-e-avaliacao-de-candidatos', 'RH', 'Entrevistas e Avaliação de Candidatos', 'Realização de entrevistas para conhecer o perfil dos profissionais, avaliar competências e identificar a compatibilidade com a oportunidade.', $d$## O que está incluso

Realização de entrevistas para conhecer o perfil dos profissionais, avaliar competências e identificar a compatibilidade com a oportunidade.

- Entrevistas para conhecer o perfil do profissional
- Avaliação de competências e comportamento
- Análise de compatibilidade com a oportunidade
- Devolutiva organizada para a empresa

## Para quem é

Empresas que precisam contratar para vagas administrativas e operacionais com agilidade, critério e foco no resultado.$d$, '["Entrevistas para conhecer o perfil do profissional", "Avaliação de competências e comportamento", "Análise de compatibilidade com a oportunidade", "Devolutiva organizada para a empresa"]'::jsonb, 'messages', 2, TRUE, 'Entrevistas e Avaliação de Candidatos', 'Realização de entrevistas para conhecer o perfil dos profissionais, avaliar competências e identificar a compatibilidade com a oportunidade.')
ON CONFLICT (slug) DO NOTHING;
INSERT INTO services (id, slug, area, title, summary, description, benefits, icon, sort_order, published, seo_title, seo_description)
VALUES (gen_random_uuid(), 'apresentacao-de-shortlist', 'RH', 'Apresentação de Shortlist', 'Encaminhamento de candidatos pré-selecionados, com informações relevantes para auxiliar a empresa na tomada de decisão.', $d$## O que está incluso

Encaminhamento de candidatos pré-selecionados, com informações relevantes para auxiliar a empresa na tomada de decisão.

- Candidatos pré-selecionados e alinhados à vaga
- Informações relevantes de cada perfil
- Apoio à tomada de decisão da empresa
- Menos tempo gasto com candidatos fora do perfil

## Para quem é

Empresas que precisam contratar para vagas administrativas e operacionais com agilidade, critério e foco no resultado.$d$, '["Candidatos pré-selecionados e alinhados à vaga", "Informações relevantes de cada perfil", "Apoio à tomada de decisão da empresa", "Menos tempo gasto com candidatos fora do perfil"]'::jsonb, 'list-checks', 3, TRUE, 'Apresentação de Shortlist', 'Encaminhamento de candidatos pré-selecionados, com informações relevantes para auxiliar a empresa na tomada de decisão.')
ON CONFLICT (slug) DO NOTHING;
INSERT INTO services (id, slug, area, title, summary, description, benefits, icon, sort_order, published, seo_title, seo_description)
VALUES (gen_random_uuid(), 'banco-de-talentos', 'RH', 'Banco de Talentos', 'Busca e identificação de profissionais em nossa base de talentos, otimizando o processo de localização de candidatos para diferentes oportunidades.', $d$## O que está incluso

Busca e identificação de profissionais em nossa base de talentos, otimizando o processo de localização de candidatos para diferentes oportunidades.

- Base de profissionais para diferentes oportunidades
- Localização mais rápida de candidatos
- Perfis reaproveitados em novos processos
- Atendimento a vagas administrativas e operacionais

## Para quem é

Empresas que precisam contratar para vagas administrativas e operacionais com agilidade, critério e foco no resultado.$d$, '["Base de profissionais para diferentes oportunidades", "Localização mais rápida de candidatos", "Perfis reaproveitados em novos processos", "Atendimento a vagas administrativas e operacionais"]'::jsonb, 'database', 4, TRUE, 'Banco de Talentos', 'Busca e identificação de profissionais em nossa base de talentos, otimizando o processo de localização de candidatos para diferentes oportunidades.')
ON CONFLICT (slug) DO NOTHING;
INSERT INTO services (id, slug, area, title, summary, description, benefits, icon, sort_order, published, seo_title, seo_description)
VALUES (gen_random_uuid(), 'recrutamento-sob-demanda', 'RH', 'Recrutamento Sob Demanda', 'Soluções de recrutamento personalizadas conforme a necessidade de cada empresa, tanto para contratações pontuais quanto para demandas recorrentes.', $d$## O que está incluso

Soluções de recrutamento personalizadas conforme a necessidade de cada empresa, tanto para contratações pontuais quanto para demandas recorrentes.

- Contratações pontuais ou demandas recorrentes
- Processo ajustado à necessidade de cada empresa
- Flexibilidade de volume e de prazo
- Atendimento próximo durante todo o processo

## Para quem é

Empresas que precisam contratar para vagas administrativas e operacionais com agilidade, critério e foco no resultado.$d$, '["Contratações pontuais ou demandas recorrentes", "Processo ajustado à necessidade de cada empresa", "Flexibilidade de volume e de prazo", "Atendimento próximo durante todo o processo"]'::jsonb, 'timer', 5, TRUE, 'Recrutamento Sob Demanda', 'Soluções de recrutamento personalizadas conforme a necessidade de cada empresa, tanto para contratações pontuais quanto para demandas recorrentes.')
ON CONFLICT (slug) DO NOTHING;
