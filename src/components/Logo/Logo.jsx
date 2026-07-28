function Logo({ title }) {
  return (
    <div className="flex items-center justify-center gap-2 mb-2">
      <h2 className="text-2xl font-extrabold text-indigo-500 tracking-tight">{title}</h2>
    </div>
  );
}

export default Logo;