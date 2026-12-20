export default function Loading() {
  const text = "TRAVEL ROUTER";
  
  return (
    <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-black/80 backdrop-blur-lg">
      <div className="mb-8">
        <img src="/logo-dark.svg" alt="Travel Router Logo" className="h-20 w-auto animate-pulse" />
      </div>
      <div className="flex">
        {text.split('').map((char, index) => {
          if (char === ' ') return <span key={index} className="w-4 sm:w-6"></span>;
          
          return (
            <span
              key={index}
              className="text-2xl sm:text-4xl md:text-5xl font-bold text-white tracking-widest animate-bounce drop-shadow-md"
              style={{ 
                animationDelay: `${index * 0.1}s`,
                animationDuration: '1s'
              }}
            >
              {char}
            </span>
          );
        })}
      </div>
    </div>
  );
}
