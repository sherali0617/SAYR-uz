"use client";

import React from "react";
import { cn } from "@/lib/utils";

interface UserAvatarProps {
  avatar?: string | null;
  name?: string;
  sizeClass?: string;
  textClass?: string;
  className?: string;
}

export function UserAvatar({
  avatar,
  name,
  sizeClass = "h-8 w-8",
  textClass = "text-xs",
  className,
}: UserAvatarProps) {
  const value = (avatar || "").trim();
  const isImageUrl =
    value.startsWith("http://") ||
    value.startsWith("https://") ||
    value.startsWith("/") ||
    value.startsWith("data:image/");

  const fallbackInitials =
    !isImageUrl && value
      ? value.slice(0, 2).toUpperCase()
      : (name || "S")
          .split(" ")
          .filter(Boolean)
          .map((part) => part[0])
          .join("")
          .slice(0, 2)
          .toUpperCase() || "S";

  if (isImageUrl) {
    return (
      <img
        src={value}
        alt={name || "User"}
        className={cn(
          sizeClass,
          "shrink-0 rounded-full object-cover border border-[var(--hava-border)] bg-[#0b1622]",
          className
        )}
      />
    );
  }

  return (
    <span
      className={cn(
        sizeClass,
        textClass,
        "flex shrink-0 items-center justify-center rounded-full bg-[#0b1622] font-bold text-white",
        className
      )}
    >
      {fallbackInitials}
    </span>
  );
}
