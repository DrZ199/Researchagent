export default function MainPanel({ children, narrow = false }) {
  return (
    <div className="flex-1 overflow-y-auto bg-gray-50">
      <div className={`max-w-${narrow ? '3xl' : '5xl'} mx-auto p-8`}>
        {children}
      </div>
    </div>
  );
}
