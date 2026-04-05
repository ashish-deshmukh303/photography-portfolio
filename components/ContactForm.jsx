"use client";

import { useForm } from "react-hook-form";
import toast from "react-hot-toast";

export default function ContactForm() {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm();

  async function onSubmit(data) {
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: data.name,
          email: data.email,
          message: data.message,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed");
      toast.success("Message sent—thank you!");
      reset();
    } catch (e) {
      toast.error(e.message || "Something went wrong");
    }
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-5 rounded-2xl border border-white/10 bg-card/40 p-8"
    >
      <div>
        <label className="text-xs uppercase tracking-widest text-foreground/50">
          Name
        </label>
        <input
          {...register("name", { required: true })}
          className="mt-1 w-full rounded-md border border-white/10 bg-background px-3 py-2 text-foreground"
        />
        {errors.name && (
          <p className="mt-1 text-xs text-red-400">Required</p>
        )}
      </div>
      <div>
        <label className="text-xs uppercase tracking-widest text-foreground/50">
          Email
        </label>
        <input
          type="email"
          {...register("email", { required: true })}
          className="mt-1 w-full rounded-md border border-white/10 bg-background px-3 py-2 text-foreground"
        />
        {errors.email && (
          <p className="mt-1 text-xs text-red-400">Required</p>
        )}
      </div>
      <div>
        <label className="text-xs uppercase tracking-widest text-foreground/50">
          Message
        </label>
        <textarea
          rows={5}
          {...register("message", { required: true })}
          className="mt-1 w-full rounded-md border border-white/10 bg-background px-3 py-2 text-foreground"
        />
        {errors.message && (
          <p className="mt-1 text-xs text-red-400">Required</p>
        )}
      </div>
      <button
        type="submit"
        disabled={isSubmitting}
        className="rounded-full bg-accent px-8 py-3 text-sm font-medium text-background transition-opacity disabled:opacity-50"
      >
        {isSubmitting ? "Sending…" : "Send Message"}
      </button>
    </form>
  );
}
