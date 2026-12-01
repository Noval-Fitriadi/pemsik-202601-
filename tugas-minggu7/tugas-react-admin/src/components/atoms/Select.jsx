const base =
  "border border-gray-300 rounded w-full bg-white focus:outline-none focus:ring-2 focus:ring-blue-500";

const sizeVariants = {
  sm: "px-2.5 py-1.5 text-sm",
  md: "px-3 py-2 text-sm",
  lg: "px-4 py-2 text-base",
};

export default function Select({
  children,
  className = "",
  size = "md",
  ...props
}) {
  return (
    <select className={`${base} ${sizeVariants[size]} ${className}`} {...props}>
      {children}
    </select>
  );
}