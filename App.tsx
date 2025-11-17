import React, { useState, useEffect, useRef } from 'react';
import { AnimatePresence } from 'framer-motion';
import { supabase } from './services/supabaseClient';
import NoteComponent from './components/Note';
import { Note, Position } from './types';

const App: React.FC = () => {
  const [notes, setNotes] = useState<Note[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const boardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchNotes = async () => {
      try {
        const { data, error } = await supabase.from('notes').select('*');
        if (error) throw error;
        if (data) setNotes(data);
      } catch (error) {
        console.error('Error fetching notes:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchNotes();

    const channel = supabase
      .channel('realtime notes')
      .on<Note>(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'notes' },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            setNotes((prevNotes) => [...prevNotes, payload.new]);
          }
          if (payload.eventType === 'UPDATE') {
            setNotes((prevNotes) =>
              prevNotes.map((note) => (note.id === payload.new.id ? payload.new : note))
            );
          }
          if (payload.eventType === 'DELETE') {
            setNotes((prevNotes) => prevNotes.filter((note) => note.id !== payload.old.id));
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const addNote = async () => {
    const colors = ['yellow', 'pink', 'blue', 'green'];
    const randomColor = colors[Math.floor(Math.random() * colors.length)];
    const newNote = {
      content: 'Nueva idea...',
      position: { x: 100, y: 100 },
      color: randomColor,
    };
    try {
      const { error } = await supabase.from('notes').insert([newNote]);
      if (error) throw error;
    } catch (error) {
      console.error('Error adding note:', error);
    }
  };

  const updateNotePosition = async (id: string, position: Position) => {
    try {
      const { error } = await supabase.from('notes').update({ position }).eq('id', id);
      if (error) throw error;
    } catch (error) {
      console.error('Error updating note position:', error);
    }
  };

  const updateNoteContent = async (id: string, content: string) => {
    try {
      const { error } = await supabase.from('notes').update({ content }).eq('id', id);
      if (error) throw error;
    } catch (error) {
      console.error('Error updating note content:', error);
    }
  };

  const deleteNote = async (id: string) => {
    try {
      const { error } = await supabase.from('notes').delete().eq('id', id);
      if (error) throw error;
    } catch (error) {
      console.error('Error deleting note:', error);
    }
  };

  return (
    <main className="h-screen w-screen overflow-hidden bg-gray-900 relative">
      <div 
        className="absolute inset-0 bg-[radial-gradient(theme(colors.cyan.900)_1px,transparent_1px)] [background-size:32px_32px] opacity-30"
        aria-hidden="true"
      ></div>
      <div ref={boardRef} className="w-full h-full relative">
        {isLoading && (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-900/50 z-50">
            <p className="text-xl text-cyan-300 animate-pulse">Cargando Tablón de Ideas...</p>
          </div>
        )}
        <AnimatePresence>
          {notes.map((note) => (
            <NoteComponent
              key={note.id}
              note={note}
              boardRef={boardRef}
              onUpdatePosition={updateNotePosition}
              onUpdateContent={updateNoteContent}
              onDelete={deleteNote}
            />
          ))}
        </AnimatePresence>
      </div>

      <button
        onClick={addNote}
        className="fixed bottom-8 right-8 bg-cyan-500 hover:bg-cyan-400 text-white font-bold w-16 h-16 rounded-full shadow-lg shadow-cyan-500/30 flex items-center justify-center text-4xl transform hover:scale-110 transition-all duration-200 focus:outline-none focus:ring-4 focus:ring-cyan-300"
        aria-label="Add new note"
      >
        +
      </button>
    </main>
  );
};

export default App;
