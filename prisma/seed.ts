import prisma from "../lib/prisma";
import bcrypt from "bcryptjs";

async function main() {
  const adminPassword = process.env.SEED_ADMIN_PASSWORD;

  if (!adminPassword || adminPassword.length < 6) {
    throw new Error(
      "SEED_ADMIN_PASSWORD must be set and at least 6 characters. " +
        "Example: SEED_ADMIN_PASSWORD=your_password npx prisma db seed",
    );
  }

  const adminUsername = process.env.SEED_ADMIN_USERNAME ?? "admin";
  const adminPasswordHash = await bcrypt.hash(adminPassword, 10);

  const admin = await prisma.adminUser.upsert({
    where: { username: adminUsername },
    update: { password_hash: adminPasswordHash, is_active: true, role: "ADMIN" },
    create: {
      username: adminUsername,
      password_hash: adminPasswordHash,
      role: "ADMIN",
      is_active: true,
    },
  });

  console.log(`Admin user ready: ${admin.username}`);

  const staffPassword = process.env.SEED_STAFF_PASSWORD;
  if (staffPassword) {
    if (staffPassword.length < 6) {
      throw new Error("SEED_STAFF_PASSWORD must be at least 6 characters");
    }
    const staffUsername = process.env.SEED_STAFF_USERNAME ?? "staff";
    const staffPasswordHash = await bcrypt.hash(staffPassword, 10);
    const staff = await prisma.adminUser.upsert({
      where: { username: staffUsername },
      update: { password_hash: staffPasswordHash, is_active: true, role: "STAFF" },
      create: {
        username: staffUsername,
        password_hash: staffPasswordHash,
        role: "STAFF",
        is_active: true,
      },
    });
    console.log(`Staff user ready: ${staff.username}`);
  }

  await prisma.systemSetting.upsert({
    where: { key: "default_per_page" },
    update: { value: "10", updated_by_user_id: admin.id },
    create: {
      key: "default_per_page",
      value: "10",
      updated_by_user_id: admin.id,
    },
  });
  await prisma.systemSetting.upsert({
    where: { key: "export_enabled" },
    update: { value: "true", updated_by_user_id: admin.id },
    create: {
      key: "export_enabled",
      value: "true",
      updated_by_user_id: admin.id,
    },
  });
  await prisma.systemSetting.upsert({
    where: { key: "allow_bulk_restore" },
    update: { value: "true", updated_by_user_id: admin.id },
    create: {
      key: "allow_bulk_restore",
      value: "true",
      updated_by_user_id: admin.id,
    },
  });

  console.log("Generating dummy ArsipLunas data...");

  // Generate 25 dummy records
  const dummyNames = [
    "Budi Santoso", "Siti Aminah", "Agus Wijaya", "Rina Rahmawati", "Joko Purwanto",
    "Dewi Lestari", "Hendra Gunawan", "Maya Sari", "Rudi Hartono", "Anita Yulianti",
    "Iwan Setiawan", "Fitriani", "Dedi Saputra", "Eka Putri", "Yudi Pratama",
    "Nia Ramadhani", "Arif Rachman", "Dina Mariana", "Toni Hermawan", "Rini Astuti",
    "Andi Nugroho", "Sari Indah", "Bambang Pamungkas", "Lina Marlina", "Candra Setiawan"
  ];

  const lokasiOptions = ["Lantai 1-A-10", "Lantai 1-B-22", "Lantai 2-C-05", "Ruang Bawah Tanah-D-12", "Gudang Utama-A-01"];
  
  let createdCount = 0;

  for (let i = 0; i < dummyNames.length; i++) {
    const nama = dummyNames[i];
    // no_rekening must be numeric-only (see arsip_lunas_no_rekening_numeric_check)
    const rekening = `012301${String(i + 1).padStart(6, "0")}501`;
    
    // Spread dates over the last 30 days
    const tgl = new Date();
    tgl.setDate(tgl.getDate() - (i % 30));
    
    const lokasi = lokasiOptions[i % lokasiOptions.length];
    
    // Add some random descriptions to half of the records
    const keterangan = i % 2 === 0 ? `Berkas lunas diverifikasi pada ${tgl.toISOString().split('T')[0]}` : null;

    await prisma.arsipLunas.upsert({
      where: { no_rekening: rekening },
      update: {
        nama_nasabah: nama,
        tanggal_pelunasan: tgl,
        kode_lokasi_berkas: lokasi,
        keterangan: keterangan,
        is_deleted: false, // Reset soft-delete if it existed
      },
      create: {
        nama_nasabah: nama,
        no_rekening: rekening,
        tanggal_pelunasan: tgl,
        kode_lokasi_berkas: lokasi,
        keterangan: keterangan,
      }
    });
    createdCount++;
  }

  console.log(`Successfully generated ${createdCount} dummy ArsipLunas records.`);
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
