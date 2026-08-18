"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function LogoutPage() {
  const router = useRouter();
  useEffect(() => {
    localStorage.removeItem("atlas_token");
    document.cookie = "atlas_token=; path=/; max-age=0";
    router.push("/login");
  }, [router]);

  return null;
}
