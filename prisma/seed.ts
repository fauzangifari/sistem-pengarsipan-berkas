import prisma from "../lib/prisma";
import bcrypt from "bcryptjs";

async function main() {
  const password = process.env.SEED_ADMIN_PASSWORD;

  if (!password || password.length < 6) {
    throw new Error(
      "SEED_ADMIN_PASSWORD must be set and at least 6 characters. " +
        "Example: SEED_ADMIN_PASSWORD=your_password npx prisma db seed",
    );
  }

  const username = process.env.SEED_ADMIN_USERNAME ?? "admin";
  const passwordHash = await bcrypt.hash(password, 10);

  const admin = await prisma.adminUser.upsert({
    where: { username },
    update: { password_hash: passwordHash, is_active: true },
    create: {
      username,
      password_hash: passwordHash,
      is_active: true,
    },
  });

  console.log(`Admin user ready: ${admin.username}`);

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
    // Generate a consistent dummy rekening number (e.g., 0123-01-000001-50-1)
    const rekening = `0123-01-${String(i + 1).padStart(6, '0')}-50-1`;
    
    // Spread dates over the last 30 days
    const tgl = new Date();
    tgl.setDate(tgl.getDate() - (i % 30));
    
    const lokasi = lokasiOptions[i % lokasiOptions.length];
    
    // Add some random descriptions to half of the records
    const keterangan = i % 2 === 0 ? `Berkas lunas diverifikasi pada ${tgl.toISOString().split('T')[0]}` : null;

    try {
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
    } catch (e) {
      console.warn(`Failed to seed record for ${rekening}:`, e);
    }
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
