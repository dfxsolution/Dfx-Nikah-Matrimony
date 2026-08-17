import { getServiceRoleClient } from '../src/config/supabase';

/** Test-only helper: promotes a just-registered user's role directly via
 * the service-role client (equivalent to what an admin-provisioning
 * process would do) — never exercised by any HTTP endpoint. */
export async function promoteUserScope(email: string, role: 'ADMIN' | 'SUPER_ADMIN'): Promise<void> {
  const client = getServiceRoleClient();
  const { data: user, error: userError } = await client.from('users').select('id').eq('email', email).single();
  if (userError || !user) throw new Error(`Test user not found: ${email}`);

  const { error } = await client
    .from('user_roles')
    .update({ role, scope: role })
    .eq('user_id', user.id);
  if (error) throw error;
}

/** Test-only cleanup: deletes a test auth user (cascades to all app tables). */
export async function deleteTestUser(email: string): Promise<void> {
  const client = getServiceRoleClient();
  const { data: user } = await client.from('users').select('id').eq('email', email).maybeSingle();
  if (user) {
    await client.auth.admin.deleteUser(user.id).catch(() => undefined);
  }
}

export function uniqueTestEmail(label: string): string {
  return `jest.${label}.${Date.now()}.${Math.random().toString(36).slice(2, 8)}@example.test`;
}
