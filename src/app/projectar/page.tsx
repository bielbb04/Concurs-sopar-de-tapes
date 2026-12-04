import Link from "next/link";
import { redirect } from "next/navigation";
import { ProjectorClient } from "@/components/ProjectorClient";
import { getProjectorLiveData } from "@/lib/contest";
import { getCurrentAppUser } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function ProjectarPage() {
  const user = await getCurrentAppUser();

  if (!user) {
    redirect("/auth/sign-in");
  }

  if (user.role !== "admin") {
    return (
      <div className="mx-auto max-w-lg border-y border-[#C81D25] py-10">
        <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#C81D25]">
          // ACCÉS RESTRINGIT
        </p>
        <h1 className="mt-2 font-display text-4xl font-bold uppercase text-[#141210]">
          Mode Projector restringit
        </h1>
        <p className="mt-3 text-sm text-[#6B655C]">
          El mode projector en directe només el pot obrir l&apos;administrador
          del grup Mangos.
        </p>
        <Link
          href="/"
          className="mt-6 inline-block rounded-full bg-[#141210] px-6 py-3 font-mono text-xs font-medium uppercase tracking-[0.14em] text-[#F3F1E9]"
        >
          Tornar a l&apos;inici
        </Link>
      </div>
    );
  }

  const data = await getProjectorLiveData();
  return <ProjectorClient initialData={data} />;
}
