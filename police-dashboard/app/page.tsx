"use client";

import { redirect, useRouter } from "next/navigation"

export default function HomePage() {
  const token = localStorage.getItem("token");
  const router = useRouter();

  if(!token)router.replace("/login")
  else router.replace("/dashboard")
}
