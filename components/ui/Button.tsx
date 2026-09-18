import { clsx } from "clsx";
import { motion, type HTMLMotionProps } from "framer-motion";

export function Button({
  className,
  variant = "primary",
  ...props
}: HTMLMotionProps<"button"> & {
  variant?: "primary" | "secondary" | "ghost" | "light";
}) {
  const variants: Record<string, string> = {
    primary: "bg-accent text-[#062430] hover:bg-accent/90",
    secondary: "bg-surface-2 text-foreground hover:bg-surface-2/70",
    ghost: "text-muted hover:text-foreground hover:bg-surface",
    light: "bg-white text-[#0b2033] hover:bg-white/90",
  };
  return (
    <motion.button
      whileHover={{ scale: 1.03 }}
      whileTap={{ scale: 0.97 }}
      transition={{ type: "spring", stiffness: 400, damping: 20 }}
      className={clsx(
        "inline-flex items-center justify-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed",
        variants[variant],
        className
      )}
      {...props}
    />
  );
}
