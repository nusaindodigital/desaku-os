import type { Pool, PoolClient } from "pg";

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

/**
 * Run tenant-scoped database work in one transaction.
 * tenantId MUST come from server-side membership verification, never directly
 * from a browser-supplied tenant ID. This helper does not authenticate users.
 */
export async function withTenantTransaction<T>(
  pool: Pool,
  verifiedTenantId: string,
  work: (client: PoolClient) => Promise<T>,
): Promise<T> {
  if (!UUID_PATTERN.test(verifiedTenantId)) {
    throw new Error("Invalid verified tenant context");
  }

  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query("SELECT set_config('app.tenant_id', $1, true)", [verifiedTenantId]);
    const result = await work(client);
    await client.query("COMMIT");
    return result;
  } catch (error) {
    try {
      await client.query("ROLLBACK");
    } catch {
      // Preserve the original failure; the pool will discard an unusable client.
      client.release(true);
      throw error;
    }
    throw error;
  } finally {
    client.release();
  }
}
