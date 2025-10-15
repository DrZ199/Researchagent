export default function EvidenceItem({ evidence }) {
  return (
    <div className='pl-4 border-l-2 border-gray-200 bg-gray-50 p-3 rounded'>
      <p className='text-sm italic text-gray-700 mb-2'>
        &ldquo;{evidence.quote}&rdquo;
      </p>
      <div className='flex items-center gap-2 text-xs text-gray-500'>
        <span className='font-medium'>{evidence.source_title}</span>
        <span>•</span>
        <span>{evidence.location}</span>
      </div>
    </div>
  );
}
