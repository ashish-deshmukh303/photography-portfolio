import { SITE } from "@/lib/constants";

export const metadata = {
  title: "Login",
  description: `Admin login — ${SITE.name} portfolio.`,
};

export default function LoginLayout({ children }) {
  return children;
}
