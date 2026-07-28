import Input from "./Input";

function InputField({
  label,
  type,
  placeholder,
  value,
  onChange,
  isPassword,
  showPassword,
  onTogglePassword,
  error,
}) {
  const inputId = `${label.toLowerCase()}-input`;

  return (
    <div className="mb-4 text-left space-y-1.5">
      <label htmlFor={inputId} className="block text-xs font-medium text-slate-300">
        {label}
      </label>
      <div className="relative flex items-center">
        <Input
          id={inputId}
          type={type}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
        />
        {isPassword && (
          <button
            type="button"
            className="absolute right-3.5 bg-transparent border-none text-xs font-semibold text-indigo-400 hover:text-indigo-300 transition-colors"
            onClick={onTogglePassword}
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? "Hide" : "Show"}
          </button>
        )}
      </div>
      {error && <span className="text-red-400 text-xs mt-1 block">{error}</span>}
    </div>
  );
}

export default InputField;