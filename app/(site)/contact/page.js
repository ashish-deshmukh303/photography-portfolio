import ContactForm from "@/components/ContactForm";
import { SITE } from "@/lib/constants";

export const metadata = {
  title: "Contact",
  description: `Reach ${SITE.name} for bookings and collaborations.`,
  openGraph: { title: "Contact" },
};

export default function ContactPage() {
  return (
    <div className="mx-auto w-full max-w-2xl px-4 pb-20 pt-24 sm:px-6 sm:pb-24 sm:pt-28 lg:px-8">
      <h1 className="font-serif text-4xl text-foreground md:text-5xl">Contact</h1>
      <p className="mt-4 max-w-xl text-foreground/65">
        Share your date, location, and what you want captured—we typically reply
        within two business days.
      </p>
      <div className="mt-10">
        <ContactForm />
      </div>
    </div>
  );
}
