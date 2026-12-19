import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Field, Form, Formik, type FormikHelpers } from 'formik';
import * as Yup from 'yup';
import { createNote, getRequestErrorMessage } from '../../services/noteService';
import type { NewNote, NoteTag } from '../../types/note';
import css from './NoteForm.module.css';

interface NoteFormProps {
  onClose: () => void;
  onCreated: () => void;
}

const TAGS: NoteTag[] = ['Todo', 'Work', 'Personal', 'Meeting', 'Shopping'];

const initialValues: NewNote = {
  title: '',
  content: '',
  tag: 'Todo',
};

const NoteFormSchema = Yup.object({
  title: Yup.string()
    .min(3, 'Title must be at least 3 characters')
    .max(50, 'Title must be at most 50 characters')
    .required('Title is required'),
  content: Yup.string().max(500, 'Content must be at most 500 characters'),
  tag: Yup.mixed<NoteTag>()
    .oneOf(TAGS, 'Select a valid tag')
    .required('Tag is required'),
});

export default function NoteForm({ onClose, onCreated }: NoteFormProps) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: createNote,
    onSuccess: async () => {
      onCreated();
      await queryClient.invalidateQueries({ queryKey: ['notes'] });
      onClose();
    },
  });

  const handleSubmit = async (
    values: NewNote,
    helpers: FormikHelpers<NewNote>,
  ) => {
    try {
      await mutation.mutateAsync(values);
    } catch {
      helpers.setSubmitting(false);
    }
  };

  return (
    <Formik
      initialValues={initialValues}
      validationSchema={NoteFormSchema}
      onSubmit={handleSubmit}
    >
      {({ errors, touched, isSubmitting }) => (
        <Form className={css.form}>
          <div className={css.formGroup}>
            <label htmlFor="title">Title</label>
            <Field id="title" type="text" name="title" className={css.input} />
            <span className={css.error}>
              {touched.title && errors.title ? errors.title : ''}
            </span>
          </div>

          <div className={css.formGroup}>
            <label htmlFor="content">Content</label>
            <Field
              as="textarea"
              id="content"
              name="content"
              rows={8}
              className={css.textarea}
            />
            <span className={css.error}>
              {touched.content && errors.content ? errors.content : ''}
            </span>
          </div>

          <div className={css.formGroup}>
            <label htmlFor="tag">Tag</label>
            <Field as="select" id="tag" name="tag" className={css.select}>
              {TAGS.map((tag) => (
                <option key={tag} value={tag}>
                  {tag}
                </option>
              ))}
            </Field>
            <span className={css.error}>
              {touched.tag && errors.tag ? errors.tag : ''}
            </span>
          </div>

          {mutation.isError && (
            <span className={css.error}>
              {getRequestErrorMessage(mutation.error)}
            </span>
          )}

          <div className={css.actions}>
            <button
              type="button"
              className={css.cancelButton}
              onClick={onClose}
            >
              Cancel
            </button>
            <button
              type="submit"
              className={css.submitButton}
              disabled={isSubmitting}
            >
              Create note
            </button>
          </div>
        </Form>
      )}
    </Formik>
  );
}
