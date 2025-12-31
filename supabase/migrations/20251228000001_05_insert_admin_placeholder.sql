-- Placeholder migration to insert an initial admin role
-- Replace <USER_UUID> with the actual `auth.users` id of the user you want to make admin.
-- Run this manually after confirming the target user ID.

-- Example:
-- INSERT INTO public.admin_roles (user_id, role) VALUES ('00000000-0000-0000-0000-000000000000', 'admin');

-- Uncomment and replace to apply:
-- INSERT INTO public.admin_roles (user_id, role) VALUES ('<USER_UUID>', 'admin');
