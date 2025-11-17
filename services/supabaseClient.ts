import { createClient } from '@supabase/supabase-js';
import { Note } from '../types';

// ¡Importante! La URL de Supabase debe ser la URL de la API de tu proyecto (que empieza con https://)
// y no la cadena de conexión de la base de datos (que empieza con postgresql://).
// Puedes encontrar la URL correcta en la configuración de tu proyecto, en la sección "API".
const supabaseUrl = 'https://fwxextmyoifrhmlmcula.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZ3eGV4dG15b2lmcmhtbG1jdWxhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjM0MDUyNDEsImV4cCI6MjA3ODk4MTI0MX0.GTCm5IftgnPj3V-f5aqlryPvLKLJo75Dmuh6jeOBHw4';

export const supabase = createClient<{
    public: {
        Tables: {
            notes: {
                Row: Note;
                // FIX: Define more specific Insert and Update types to exclude database-managed columns.
                // Using Partial<Note> can cause type inference failures as it includes read-only
                // columns like 'id' and 'created_at'. Omit excludes these problematic fields.
                Insert: Partial<Omit<Note, 'id' | 'created_at'>>;
                Update: Partial<Omit<Note, 'id' | 'created_at'>>;
            };
        };
    };
}>(supabaseUrl, supabaseAnonKey);
