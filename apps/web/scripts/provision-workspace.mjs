#!/usr/bin/env node
/**
 * One-time, operator-run workspace bootstrap.
 *
 * This script does NOT create credentials or users. It only attaches an already
 * provisioned, email-verified Supabase Auth identity to a new village workspace.
 * Run with a dedicated migration/owner DATABASE URL, never the web runtime URL.
 */
import { Pool } from "pg";

function readArg(name) {
  const index = process.argv.indexOf(`--${name}`);
  return index >= 0 ? process.argv[index + 1] : undefined;
}

const slug = readArg("slug");
const name = readArg("name");
const ownerUserId = readArg("owner-user-id");
const databaseUrl = process.env.MIGRATION_DATABASE_URL;

if (!databaseUrl) {
  throw new Error("MIGRATION_DATABASE_URL wajib diisi dengan kredensial operator/migrasi.");
}
if (!slug || !/^[a-z0-9](?:[a-z0-9-]{1,61}[a-z0-9])?$/.test(slug)) {
  throw new Error("Gunakan --slug format huruf kecil, angka, dan tanda hubung (3-63 karakter).");
}
if (!name || name.trim().length < 3 || name.trim().length > 160) {
  throw new Error("--name wajib diisi (3-160 karakter).");
}
if (!ownerUserId || !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(ownerUserId)) {
  throw new Error("--owner-user-id wajib berisi ID user Supabase Auth yang sudah diverifikasi.");
}

const pool = new Pool({ connectionString: databaseUrl, max: 1, connectionTimeoutMillis: 5000 });
const client = await pool.connect();

try {
  await client.query("BEGIN");
  await client.query("SELECT pg_advisory_xact_lock(hashtextextended($1, 0))", [slug]);

  const identity = await client.query(
    'SELECT id FROM auth.users WHERE id = $1::uuid AND email_confirmed_at IS NOT NULL AND deleted_at IS NULL FOR SHARE',
    [ownerUserId],
  );
  if (identity.rowCount !== 1) {
    throw new Error("Identitas pemilik tidak ditemukan atau email belum terverifikasi.");
  }

  const existing = await client.query("SELECT id FROM public.tenants WHERE slug = $1", [slug]);
  if (existing.rowCount) {
    throw new Error("Slug workspace sudah digunakan; bootstrap dihentikan tanpa perubahan.");
  }

  const tenant = await client.query(
    "INSERT INTO public.tenants (slug, name, status) VALUES ($1, $2, 'provisioning') RETURNING id",
    [slug, name.trim()],
  );
  const tenantId = tenant.rows[0].id;

  const membership = await client.query(
    "INSERT INTO public.tenant_memberships (tenant_id, user_id, status) VALUES ($1, $2, 'active') RETURNING id",
    [tenantId, ownerUserId],
  );
  const membershipId = membership.rows[0].id;

  const permissions = [
    ["workspace.read", "Melihat pengaturan workspace"],
    ["workspace.manage", "Mengelola pengaturan workspace"],
    ["users.read", "Melihat daftar user workspace"],
    ["users.manage", "Mengundang, menonaktifkan, dan mengatur role user"],
    ["audit.read", "Melihat riwayat audit workspace"],
    ["village_profile.read", "Melihat profil desa"],
    ["village_profile.manage", "Mengelola profil desa"],
    ["territories.read", "Melihat struktur wilayah desa"],
    ["territories.manage", "Mengelola dusun, RW, dan RT"],
    ["government_units.read", "Melihat struktur organisasi pemerintahan desa"],
    ["government_units.manage", "Mengelola struktur organisasi pemerintahan desa"],
    ["official_assignments.read", "Melihat riwayat jabatan dan penugasan pejabat"],
    ["official_assignments.manage", "Mengelola riwayat jabatan dan penugasan pejabat"],
    ["official_assignments.verify", "Memverifikasi dokumen pengangkatan dan mengaktifkan penugasan"],
    ["archives.read", "Melihat metadata arsip sesuai klasifikasi akses"],
    ["institutions.read", "Melihat profil dan masa keanggotaan lembaga desa sesuai kewenangan"],
    ["institutions.manage", "Mengelola profil dan masa keanggotaan lembaga desa"],
    ["institutions.verify", "Memverifikasi bukti pengangkatan anggota lembaga desa"],
    ["meetings.read", "Melihat rapat dan musyawarah sesuai klasifikasi akses"],
    ["meetings.manage", "Mengelola agenda, kehadiran, notulen dan keputusan rapat"],
    ["meetings.followup", "Mengelola tindak lanjut keputusan rapat"],
    ["population.read", "Melihat data administrasi penduduk sesuai otorisasi"],
    ["population.manage", "Mengelola administrasi penduduk sesuai otorisasi"],
    ["services.read", "Melihat permohonan pelayanan"],
    ["services.manage", "Memproses permohonan pelayanan"],
    ["correspondence.read", "Melihat administrasi persuratan"],
    ["correspondence.manage", "Mengelola draft dan administrasi persuratan"],
    ["governance.read", "Melihat administrasi pemerintahan"],
    ["governance.manage", "Mengelola administrasi pemerintahan"],
    ["planning.read", "Melihat dokumen perencanaan desa"],
    ["planning.manage", "Mengelola dokumen perencanaan desa"],
    ["legal_products.read", "Melihat register produk hukum desa sesuai klasifikasi akses"],
    ["legal_products.manage", "Mengelola draft dan versi produk hukum desa"],
    ["legal_products.review", "Mencatat hasil pemeriksaan produk hukum desa"],
    ["legal_products.approve", "Mencatat persetujuan produk hukum oleh pejabat berwenang"],
    ["legal_products.publish", "Mencatat pengundangan dan publikasi produk hukum"],
    ["assets.read", "Melihat inventaris aset desa"],
    ["assets.manage", "Mengelola inventaris aset desa"],
    ["archives.manage", "Mengelola arsip sesuai kewenangan"],
    ["reports.read", "Melihat laporan non-keuangan"],
  ];

  for (const [code, description] of permissions) {
    await client.query(
      "INSERT INTO public.permissions (code, description) VALUES ($1, $2) ON CONFLICT (code) DO NOTHING",
      [code, description],
    );
  }

  const roles = [
    {
      code: "workspace_admin",
      label: "Administrator Workspace",
      grants: ["workspace.read", "workspace.manage", "users.read", "users.manage", "audit.read", "village_profile.read", "village_profile.manage", "territories.read", "territories.manage", "government_units.read", "government_units.manage", "official_assignments.read", "official_assignments.manage", "official_assignments.verify", "archives.read", "institutions.read", "institutions.manage", "institutions.verify", "meetings.read", "meetings.manage", "meetings.followup", "legal_products.read", "legal_products.manage", "legal_products.review", "legal_products.approve", "legal_products.publish"],
    },
    { code: "kepala_desa", label: "Kepala Desa", grants: ["workspace.read", "village_profile.read", "population.read", "services.read", "correspondence.read", "governance.read", "governance.manage", "territories.read", "territories.manage", "planning.read", "planning.manage", "assets.read", "archives.read", "legal_products.read", "reports.read"] },
    { code: "sekretaris_desa", label: "Sekretaris Desa", grants: ["workspace.read", "users.read", "village_profile.read", "population.read", "services.read", "services.manage", "correspondence.read", "correspondence.manage", "governance.read", "governance.manage", "government_units.read", "government_units.manage", "official_assignments.read", "official_assignments.manage", "official_assignments.verify", "planning.read", "planning.manage", "assets.read", "archives.read", "archives.manage", "institutions.read", "institutions.manage", "institutions.verify", "meetings.read", "meetings.manage", "meetings.followup", "legal_products.read", "legal_products.manage", "legal_products.review", "reports.read"] },
    { code: "operator_penduduk", label: "Operator Administrasi Penduduk", grants: ["population.read", "population.manage"] },
    { code: "operator_pelayanan", label: "Operator Pelayanan", grants: ["population.read", "services.read", "services.manage", "correspondence.read", "correspondence.manage"] },
    { code: "kasi_kaur", label: "Kasi / Kaur", grants: ["workspace.read", "population.read", "services.read", "services.manage", "correspondence.read", "correspondence.manage", "governance.read", "planning.read", "planning.manage", "assets.read", "assets.manage", "archives.read", "reports.read"] },
    { code: "pengelola_arsip", label: "Pengelola Arsip", grants: ["archives.read", "archives.manage", "correspondence.read"] },
    { code: "bpd", label: "BPD", grants: ["governance.read", "planning.read", "reports.read", "institutions.read", "meetings.read"] },
  ];

  for (const role of roles) {
    const inserted = await client.query(
      "INSERT INTO public.roles (tenant_id, code, name, is_system) VALUES ($1, $2, $3, true) RETURNING id",
      [tenantId, role.code, role.label],
    );
    for (const permissionCode of role.grants) {
      await client.query(
        "INSERT INTO public.role_permissions (tenant_id, role_id, permission_code) VALUES ($1, $2, $3)",
        [tenantId, inserted.rows[0].id, permissionCode],
      );
    }
  }

  const adminRole = await client.query(
    "SELECT id FROM public.roles WHERE tenant_id = $1 AND code = 'workspace_admin'",
    [tenantId],
  );
  await client.query(
    "INSERT INTO public.membership_roles (tenant_id, membership_id, role_id) VALUES ($1, $2, $3)",
    [tenantId, membershipId, adminRole.rows[0].id],
  );

  await client.query(
    `INSERT INTO public.audit_events
      (tenant_id, actor_user_id, action, object_type, object_id, outcome, reason)
     VALUES ($1, $2, 'workspace.bootstrap', 'tenant', $3, 'success',
       'Operator-run bootstrap; tenant remains in provisioning state')`,
    [tenantId, ownerUserId, tenantId],
  );

  await client.query("COMMIT");
  process.stdout.write(JSON.stringify({
    success: true,
    tenantId,
    slug,
    status: "provisioning",
    ownerMembershipId: membershipId,
    assignedRole: "workspace_admin",
    nextStep: "Lengkapi dan verifikasi profil desa melalui proses onboarding sebelum workspace diaktifkan.",
  }, null, 2) + "\n");
} catch (error) {
  await client.query("ROLLBACK");
  throw error;
} finally {
  client.release();
  await pool.end();
}
