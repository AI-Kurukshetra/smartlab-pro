-- Rollback: 20260314_000010_plan_phase_alignment
-- Purpose: Remove schema support added for plan phases B-E

delete from compliance_control_checks where id in ('clia-audit-retention', 'cap-critical-alerting', 'iso-mfa-enforcement');
delete from analyte_reference_ranges where analyte_code in ('GLU', 'WBC', 'HGB', 'PLT', 'CRP');
delete from report_templates where id in ('standard', 'detailed');

drop table if exists mfa_login_challenges;
drop table if exists user_mfa_factors;
drop table if exists compliance_control_checks;
drop table if exists analyte_reference_ranges;
drop table if exists report_templates;
drop table if exists instruments;