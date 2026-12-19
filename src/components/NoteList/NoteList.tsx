import { useMutation, useQueryClient } from '@tanstack/react-query';
import { deleteNote, getRequestErrorMessage } from '../../services/noteService';
import type { Note } from '../../types/note';
import ErrorMessage from '../ErrorMessage/ErrorMessage';
import css from './NoteList.module.css';

interface NoteListProps {
  notes: Note[];
  onDeleted: () => void;
}

export default function NoteList({ notes, onDeleted }: NoteListProps) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: deleteNote,
    onSuccess: async () => {
      onDeleted();
      await queryClient.invalidateQueries({ queryKey: ['notes'] });
    },
  });

  return (
    <>
      {mutation.isError && (
        <ErrorMessage message={getRequestErrorMessage(mutation.error)} />
      )}
      <ul className={css.list}>
        {notes.map((note) => (
          <li key={note.id} className={css.listItem}>
            <h2 className={css.title}>{note.title}</h2>
            <p className={css.content}>{note.content}</p>
            <div className={css.footer}>
              <span className={css.tag}>{note.tag}</span>
              <button
                className={css.button}
                type="button"
                disabled={mutation.isPending && mutation.variables === note.id}
                onClick={() => mutation.mutate(note.id)}
              >
                Delete
              </button>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
