import { redirect } from "next/navigation";

export default function Home() {
  // Redirect root to dashboard. Middleware will handle auth redirect to /login.
  redirect("/dashboard");
}
