import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import type * as React from "react";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-md border text-sm font-semibold outline-none transition-colors focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/30 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    defaultVariants: {
      size: "default",
      variant: "default",
    },
    variants: {
      size: {
        default: "h-10 px-4 py-2",
        icon: "size-10",
        lg: "h-11 px-6",
        sm: "h-9 px-3",
      },
      variant: {
        default: "border-primary bg-primary text-primary-foreground hover:bg-primary-hover hover:border-primary-hover",
        destructive: "border-destructive bg-destructive text-white hover:bg-destructive/90",
        ghost: "border-transparent bg-transparent text-foreground shadow-none hover:bg-accent hover:text-accent-foreground",
        link: "h-auto border-transparent bg-transparent p-0 text-primary underline-offset-4 shadow-none hover:underline",
        outline: "border-border bg-card text-foreground hover:bg-accent hover:text-accent-foreground",
        secondary: "border-secondary bg-secondary text-secondary-foreground hover:bg-secondary/80",
      },
    },
  }
);

function Button({
  asChild = false,
  className,
  size,
  variant,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
  }) {
  const Comp = asChild ? Slot : "button";

  return <Comp className={cn(buttonVariants({ className, size, variant }))} data-slot="button" {...props} />;
}

export { Button, buttonVariants };
