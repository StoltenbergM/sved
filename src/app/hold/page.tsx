import { redirect } from "next/navigation";
import { Brand } from "@/components/Brand";
import { requireUser } from "@/lib/auth";
import { logout } from "@/app/actions/auth";
import { CreateTeamForm, JoinTeamForm } from "./TeamForms";

export default async function TeamSetupPage() {
  const user = await requireUser();
  if (user.teamId) redirect("/");
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-6 px-5 py-10">
      <Brand withQuote={false} />
      <p className="text-center text-mute">
        Hej {user.name}! I Sved samler man point sammen med sin makker. Opret et hold, eller hop med på din makkers.
      </p>
      <div className="card">
        <h2 className="h2 mb-1">Har din makker et hold?</h2>
        <p className="mb-4 text-sm text-mute">Skriv koden, som din makker kan se under Profil.</p>
        <JoinTeamForm />
      </div>
      <div className="card">
        <h2 className="h2 mb-1">Opret nyt hold</h2>
        <p className="mb-4 text-sm text-mute">Du får en kode, som du giver til din makker.</p>
        <CreateTeamForm />
      </div>
      <form action={logout} className="text-center">
        <button className="text-sm text-mute underline-offset-4 hover:underline">Log ud</button>
      </form>
    </main>
  );
}
