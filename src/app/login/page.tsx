import Link from "next/link";
import { redirect } from "next/navigation";
import { Brand } from "@/components/Brand";
import { getCurrentUser } from "@/lib/auth";
import { LoginForm } from "./LoginForm";

export default async function LoginPage() {
  if (await getCurrentUser()) redirect("/");
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-8 px-5 py-10">
      <Brand />
      <div className="card">
        <LoginForm />
      </div>
      <p className="text-center text-sm text-mute">
        Ny her?{" "}
        <Link href="/opret" className="font-semibold text-gold underline-offset-4 hover:underline">
          Opret en profil
        </Link>
      </p>
    </main>
  );
}
