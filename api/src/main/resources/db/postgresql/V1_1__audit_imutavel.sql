-- Só PostgreSQL: o histórico de auditoria não pode ser alterado nem apagado, nem por SQL direto.
CREATE FUNCTION audit_log_imutavel() RETURNS trigger AS $$
BEGIN
    RAISE EXCEPTION 'audit_log é imutável';
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER audit_log_sem_update_delete
    BEFORE UPDATE OR DELETE ON audit_log
    FOR EACH ROW EXECUTE FUNCTION audit_log_imutavel();

CREATE TRIGGER audit_log_sem_truncate
    BEFORE TRUNCATE ON audit_log
    FOR EACH STATEMENT EXECUTE FUNCTION audit_log_imutavel();
