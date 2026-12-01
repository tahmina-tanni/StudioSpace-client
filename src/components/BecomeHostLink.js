"use client";

import { useRouter } from "next/navigation";
import { useSession } from "@/lib/auth-client";

export default function BecomeHostLink({ className = "", children }) {
  const router = useRouter();
  const { data: session, isPending } = useSession();

  const handleClick = () => {
    if (isPending) return;
    if (session?.user) {
      router.push("/add-studio");
    } else {
      router.push("/register");
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={isPending}
      aria-busy={isPending}
      className={`${className} ${isPending ? "cursor-wait opacity-75" : "cursor-pointer"}`}
    >
      {children}
    </button>
  );
}
