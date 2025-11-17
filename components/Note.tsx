import React, { useState, useRef, useEffect } from 'react';
import { motion, PanInfo } from 'framer-motion';
import { Note as NoteType, Position } from '../types';

interface NoteProps {
  note: NoteType;
  boardRef: React.RefObject<HTMLDivElement>;
  onUpdatePosition: (id: string, position: Position) => void;
  onUpdateContent: (id: string, content: string) => void;
  onDelete: (id: string) => void;
}

const Note: React.FC<NoteProps> = ({ note, boardRef, onUpdatePosition, onUpdateContent, onDelete }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [content, setContent] = useState(note.content || '');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (isEditing && textareaRef.current) {
      textareaRef.current.focus();
      textareaRef.current.select();
    }
  }, [isEditing]);
  
  const handleDoubleClick = () => {
    setIsEditing(true);
  };

  const handleBlur = () => {
    if (note.content !== content) {
      onUpdateContent(note.id, content);
    }
    setIsEditing(false);
  };

  const handleDragEnd = (event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    onUpdatePosition(note.id, { x: note.position.x + info.offset.x, y: note.position.y + info.offset.y });
  };

  const colorClasses: { [key: string]: string } = {
    yellow: 'bg-yellow-400/10 border-yellow-400/40 hover:border-yellow-400/80 hover:shadow-yellow-400/20',
    pink: 'bg-pink-400/10 border-pink-400/40 hover:border-pink-400/80 hover:shadow-pink-400/20',
    blue: 'bg-cyan-400/10 border-cyan-400/40 hover:border-cyan-400/80 hover:shadow-cyan-400/20',
    green: 'bg-emerald-400/10 border-emerald-400/40 hover:border-emerald-400/80 hover:shadow-emerald-400/20',
  };

  return (
    <motion.div
      drag
      dragConstraints={boardRef}
      dragMomentum={false}
      onDragEnd={handleDragEnd}
      initial={{ x: note.position.x, y: note.position.y, opacity: 0, scale: 0.5 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.5 }}
      transition={{ type: "spring", stiffness: 260, damping: 20 }}
      onDoubleClick={handleDoubleClick}
      className={`absolute w-60 h-60 p-4 rounded-lg shadow-xl cursor-grab active:cursor-grabbing border backdrop-blur-lg flex flex-col transition-all duration-200 ${colorClasses[note.color] || colorClasses.yellow}`}
      style={{ x: note.position.x, y: note.position.y }}
    >
      <button
        onClick={() => onDelete(note.id)}
        className="absolute top-2 right-2 w-6 h-6 rounded-full bg-black/20 text-white/50 hover:bg-red-500/80 hover:text-white transition-all flex items-center justify-center text-sm z-10"
        aria-label="Delete note"
      >
        &#x2715;
      </button>

      {isEditing ? (
        <textarea
          ref={textareaRef}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          onBlur={handleBlur}
          className="w-full h-full bg-transparent resize-none focus:outline-none text-white placeholder-white/50"
          placeholder="Escribe algo..."
        />
      ) : (
        <div className="w-full h-full overflow-y-auto text-white/90 break-words whitespace-pre-wrap">
          {content || <span className="text-white/40">Doble clic para editar...</span>}
        </div>
      )}
    </motion.div>
  );
};

export default Note;
