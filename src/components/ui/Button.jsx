function Button({ children, onClick, type, variant = "primary" }) {
  const baseClasses = "w-full py-2.5 px-4 font-medium text-sm rounded-xl transition-all focus:outline-none mt-2";
  
  const variantClasses = variant === "toggle" 
    ? "bg-slate-800 text-slate-300 hover:bg-slate-700" 
    : "bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/20";

  return (
    <button className={`${baseClasses} ${variantClasses}`} type={type} onClick={onClick}>
      {children}
    </button>
  );
}

export default Button;