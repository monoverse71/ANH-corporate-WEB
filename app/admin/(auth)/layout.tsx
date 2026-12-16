import { Mark } from "@/components/brand";
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return <main className="auth"><section><Mark /><p>Apon Niketon Holdings<br />Website dashboard</p></section><div>{children}</div></main>;
}
