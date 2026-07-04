import clsx from "clsx";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "ghost";
}

export function Button({ variant = "primary", className, ...props }: ButtonProps) {
  return (
    <button
      className={clsx(
        "rounded-xl px-4 py-2 text-sm font-semibold transition",
        variant === "primary" &&
          "bg-slate-900 text-white hover:bg-slate-700 disabled:bg-slate-400",
        variant === "ghost" && "bg-white text-slate-700 hover:bg-slate-100 border border-slate-300",
        className,
      )}
      {...props}
    />
  );
}
