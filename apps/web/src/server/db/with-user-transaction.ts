import type { Pool, PoolClient } from "pg";

/**
 * Establishes a transaction-local user context for membership discovery.
 * userId MUST come from a validated server-side authentication session.
 */
export async function withUserTransaction<T>(
  pool: Pool,
  authenticatedUserId: string,
  work: (client: PoolClient) => Promise<T>,
): Promise<T> {
  if (!authenticatedUserId || authenticatedUserId.length > 255) {
    throw new Error("Invalid authenticated user context");
  }

  const client = await pool.connect();
  let released = false;
  try {
    await client.query("BEGIN");
    await client.query("SELECT set_config('app.user_id', $1, true)", [authenticatedUserId]);
    const result = await work(client);
    await client.query("COMMIT");
    return result;
  } catch (error) {
    try {
      await client.query("ROLLBACK");
    } catch {
      client.release(true);
      released = true;
    }
    throw error;
  } finally {
    if (!released) client.release();
  }
}
