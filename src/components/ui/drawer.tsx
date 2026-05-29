"use client";

import { ReactNode } from "react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

type DrawerProps = {
  children: ReactNode;
  onOpenChange: (open: boolean) => void;
  open: boolean;
  size?: "default" | "wide";
  title: string;
};

export function Drawer({ children, onOpenChange, open, size = "default", title }: DrawerProps) {
  return (
    <Sheet onOpenChange={onOpenChange} open={open}>
      <SheetContent className={size === "wide" ? "overflow-y-auto sm:max-w-3xl" : "overflow-y-auto"}>
        <SheetHeader>
          <SheetTitle>{title}</SheetTitle>
        </SheetHeader>
        <div className="flex flex-1 flex-col gap-6 px-6 pb-6">{children}</div>
      </SheetContent>
    </Sheet>
  );
}
