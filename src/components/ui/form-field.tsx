import type * as React from "react";

import { cn } from "@/lib/utils";

import { Label } from "./label";

type FormFieldProps = React.ComponentProps<"div"> & {
  error?: React.ReactNode;
  hint?: React.ReactNode;
  htmlFor?: string;
  label?: React.ReactNode;
};

function FormField({ children, className, error, hint, htmlFor, label, ...props }: FormFieldProps) {
  const description = error ?? hint;

  return (
    <div className={cn("grid gap-2", className)} data-slot="form-field" {...props}>
      {label ? (
        <Label data-slot="form-field-label" htmlFor={htmlFor}>
          {label}
        </Label>
      ) : null}
      {children}
      {description ? (
        <p
          className={cn("text-sm", error ? "text-destructive" : "text-muted-foreground")}
          data-slot={error ? "form-field-error" : "form-field-hint"}
        >
          {description}
        </p>
      ) : null}
    </div>
  );
}

export { FormField };
export type { FormFieldProps };
