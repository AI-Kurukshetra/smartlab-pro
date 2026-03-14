# Supabase MCP Workflow

This project uses the Supabase MCP server as the only database connection and migration path.

## 1. Migration Source of Truth
1. Forward migrations: `db/migrations/*.sql` (excluding `*.rollback.sql`)
2. Rollback guidance/scripts: matching `*.rollback.sql` files

## 2. Apply Migrations via MCP
Apply each forward migration in order with `mcp__supabase__apply_migration`:

1. `20260314_000001_init`
2. `20260314_000002_mvp_core`
3. `20260314_000003_phase3_workflow_quality`
4. `20260314_000004_phase4_integration`

## 3. Verify After Apply
1. `mcp__supabase__list_migrations`
2. `mcp__supabase__list_tables` for `public`
3. `mcp__supabase__get_advisors` for `security` and `performance`

## 4. Notes
1. Local Node migration scripts were removed intentionally.
2. If new migrations are added, keep forward SQL idempotent where possible and include rollback files.
3. Add RLS policies before exposing tables through Supabase APIs in production.
