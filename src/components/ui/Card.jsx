export default function Card({ children, className = '' }) {
  return (
    <div className={`bg-white/5 border border-white/10 backdrop-blur-md rounded-xl shadow-lg p-6 text-white ${className}`}>
      {children}
    </div>
  );
}