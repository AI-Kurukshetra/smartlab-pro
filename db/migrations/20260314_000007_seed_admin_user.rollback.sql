-- Rollback: 20260314_000007_seed_admin_user
-- Purpose: Remove seeded default operator account

delete from managed_users
where id = '11111111-1111-1111-1111-111111111111'
  and email = 'admin@smartlab.local';

delete from users
where id = '11111111-1111-1111-1111-111111111111'
  and email = 'admin@smartlab.local';
