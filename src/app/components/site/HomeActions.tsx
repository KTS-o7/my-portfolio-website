"use client";
import { useEffect, useState } from "react";
import { SITE } from "@/lib/site";

export function LocalTime() {
  const [time, setTime] = useState("");
  useEffect(() => {
    const clock = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      minute: "2-digit",
    });
    const update = () => setTime(clock.format(new Date()));
    update();
    const timer = setInterval(update, 10000);
    return () => clearInterval(timer);
  }, []);
  return <time>{time} IST</time>;
}

export function CopyEmail() {
  const [message, setMessage] = useState("");
  useEffect(() => {
    if (message) {
      const timer = setTimeout(() => setMessage(""), 2500);
      return () => clearTimeout(timer);
    }
  }, [message]);
  async function copy() {
    try {
      await navigator.clipboard.writeText(SITE.email);
      setMessage("Copied ✓");
    } catch {
      setMessage(SITE.email);
    }
  }
  return (
    <button onClick={copy} aria-live="polite">
      {message || "Copy email"}
    </button>
  );
}
