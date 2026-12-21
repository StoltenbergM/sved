import Link from "next/link";
import { redirect } from "next/navigation";
import { Brand } from "@/components/Brand";
import { getCurrentUser } from "@/lib/auth";
import { SignupForm } from "./SignupForm";

export default async function SignupPage() {
  if (await getCurrentUser()) redirect("/");
  const needsCode = Boolean(process.env.SIGNUP_CODE?.trim());
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-8 px-5 py-10">
      <Brand />
      <div className="card">
        <h2 className="h2 mb-4">Opret profil</h2>
        <SignupForm needsCode={needsCode} />
      </div>
      <p className="text-center text-sm text-mute">
        Har du allerede en profil?{" "}
        <Link href="/login" className="font-semibold text-gold underline-offset-4 hover:underline">
          Log ind
        </Link>
      </p>
    </main>
  );
}
