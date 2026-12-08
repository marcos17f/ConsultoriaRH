-- Textos institucionais da Integra Soluções (Quem somos, Nossos valores e resumo da home).
UPDATE site_settings SET value = to_jsonb($t$A Integra Soluções nasceu em 2026 com o propósito de conectar pessoas, ideias e oportunidades, oferecendo soluções estratégicas que contribuam para o desenvolvimento e o crescimento de empresas.

Inicialmente voltada à consultoria em Recursos Humanos, a empresa surgiu com a missão de apoiar organizações na gestão de pessoas, no aprimoramento de processos e na construção de ambientes de trabalho mais produtivos e humanizados.

Com uma visão dinâmica e empreendedora, a Integra Soluções vai além de um único segmento, ampliando sua atuação para diferentes áreas e acompanhando as necessidades e oportunidades do mercado.

Acreditamos que cada empresa possui desafios únicos e que as melhores soluções são aquelas desenvolvidas com responsabilidade, comprometimento e foco em resultados.

Mais do que prestar serviços, buscamos construir parcerias, entender necessidades e oferecer soluções que façam a diferença, contribuindo para o desenvolvimento sustentável de nossos clientes e parceiros.
$t$::text) WHERE key = 'about_history';
UPDATE site_settings SET value = to_jsonb($t$Na Integra Soluções, acreditamos que bons resultados são construídos a partir de princípios sólidos, relações de confiança e compromisso com aquilo que fazemos.

Nossos valores orientam nossas decisões, nossas atitudes e a maneira como nos relacionamos com clientes, parceiros e colaboradores.

**Ética e transparência:** Conduzimos nossas atividades com honestidade, respeito e clareza, valorizando relações pautadas pela confiança.

**Comprometimento:** Assumimos cada desafio com responsabilidade, dedicação e foco na entrega de soluções de qualidade.

**Respeito às pessoas:** Valorizamos as pessoas em sua individualidade, reconhecendo que elas são fundamentais para o desenvolvimento de qualquer organização.

**Inovação:** Estamos abertos a novas ideias, oportunidades e possibilidades, buscando constantemente maneiras de evoluir e aprimorar nossas soluções.

**Excelência:** Buscamos qualidade em tudo o que fazemos, trabalhando com atenção aos detalhes e foco na satisfação de nossos clientes.

**Parceria:** Acreditamos na construção de relacionamentos duradouros, baseados na colaboração, confiança e crescimento mútuo.

**Flexibilidade:** Temos a capacidade de compreender diferentes realidades e nos adaptar às necessidades de cada cliente, segmento e desafio.

Nosso compromisso é transformar oportunidades em soluções e relacionamentos em parcerias de valor.
$t$::text) WHERE key = 'about_values';
UPDATE site_settings SET value = to_jsonb($t$A Integra Soluções nasceu em 2026 para conectar pessoas, ideias e oportunidades, com soluções estratégicas que contribuem para o crescimento das empresas.$t$::text) WHERE key = 'home_about_text';

-- Contatos oficiais da Integra Soluções.
UPDATE site_settings SET value = to_jsonb('5511960677776'::text) WHERE key = 'whatsapp_number';
UPDATE site_settings SET value = to_jsonb('https://www.instagram.com/integraoficial_/'::text) WHERE key = 'instagram';
UPDATE site_settings SET value = to_jsonb('https://www.linkedin.com/company/integrasolucoes/'::text) WHERE key = 'linkedin';
