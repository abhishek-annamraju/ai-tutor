import { redirect } from "next/navigation";

// The standalone World survey is hidden for now — the home "Your colony" card covers the same ground
// without the information overload. Any old link lands on home.
export default function WorldPage() {
  redirect("/");
}
