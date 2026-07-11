import { requirePageCapability } from "@/lib/authz";
import { getSystemSettings } from "@/lib/system-settings";
import SettingsForm from "./settings-form";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  await requirePageCapability("settings:manage");
  const settings = await getSystemSettings();

  return (
    <div className="space-y-8">
      <section>
        <h1 className="text-3xl font-bold tracking-tight text-neutral-900">Pengaturan Sistem</h1>
        <p className="text-sm text-neutral-500 mt-1">Konfigurasi ini hanya bisa diubah oleh ADMIN.</p>
      </section>

      <section className="bg-white border border-neutral-200 rounded-xl p-6 shadow-sm">
        <SettingsForm initialValues={settings} />
      </section>
    </div>
  );
}
