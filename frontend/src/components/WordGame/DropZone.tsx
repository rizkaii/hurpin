'use client';

interface DropZoneProps {
  index: number;
  letter: string | null;
  isCorrect: boolean | null;
  onDrop: (slotIndex: number) => void;
  onTap: (slotIndex: number) => void;
}

export default function DropZone({ index, letter, isCorrect, onDrop, onTap }: DropZoneProps) {
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    onDrop(index);
  };

  let borderColor = 'border-purple-300 bg-purple-50';
  let textColor = 'text-purple-700';

  if (isCorrect === true) {
    borderColor = 'border-green-400 bg-green-100';
    textColor = 'text-green-700';
  } else if (isCorrect === false) {
    borderColor = 'border-red-400 bg-red-100 animate-shake';
    textColor = 'text-red-600';
  }

  return (
    <div
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      onClick={() => onTap(index)}
      className={`w-12 h-14 sm:w-16 sm:h-18 rounded-xl border-3 border-dashed flex items-center justify-center font-extrabold text-2xl sm:text-3xl transition-all ${borderColor} ${textColor} ${!letter ? 'hover:border-purple-500 hover:bg-purple-100' : ''}`}
      style={{ borderWidth: 3 }}
    >
      {letter ? letter.toUpperCase() : ''}
    </div>
  );
}
