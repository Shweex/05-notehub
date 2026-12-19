import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useDebouncedCallback } from 'use-debounce';
import {
  fetchNotes,
  getRequestErrorMessage,
  isSampleDataMode,
} from '../../services/noteService';
import EmptyState from '../EmptyState/EmptyState';
import ErrorMessage from '../ErrorMessage/ErrorMessage';
import Loader from '../Loader/Loader';
import Modal from '../Modal/Modal';
import NoteForm from '../NoteForm/NoteForm';
import NoteList from '../NoteList/NoteList';
import Pagination from '../Pagination/Pagination';
import SearchBox from '../SearchBox/SearchBox';
import css from './App.module.css';

const NOTES_PER_PAGE = 12;

export default function App() {
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);

  const updateSearchQuery = useDebouncedCallback((value: string) => {
    setSearchQuery(value);
    setPage(1);
  }, 400);

  const { data, isLoading, isError, error, isSuccess, isFetching } = useQuery({
    queryKey: ['notes', page, searchQuery],
    queryFn: () =>
      fetchNotes({
        page,
        perPage: NOTES_PER_PAGE,
        search: searchQuery,
      }),
    placeholderData: keepPreviousData,
  });

  const notes = data?.notes ?? [];
  const totalPages = data?.totalPages ?? 0;

  const handleSearchChange = (value: string) => {
    setSearchInput(value);
    updateSearchQuery(value);
  };

  const handleOpenModal = () => {
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
  };

  const handleNoteCreated = () => {
    setPage(1);
  };

  const handleNoteDeleted = () => {
    if (notes.length === 1 && page > 1) {
      setPage((currentPage) => currentPage - 1);
    }
  };

  return (
    <div className={css.app}>
      <header className={css.toolbar}>
        <SearchBox value={searchInput} onChange={handleSearchChange} />
        {totalPages > 1 && (
          <Pagination
            totalPages={totalPages}
            currentPage={page}
            onPageChange={setPage}
          />
        )}
        <button className={css.button} type="button" onClick={handleOpenModal}>
          Create note +
        </button>
      </header>

      {isSampleDataMode && (
        <p className={css.banner}>
          Sample notes are shown because VITE_NOTEHUB_TOKEN is not set. Add your
          NoteHub token to load your personal collection.
        </p>
      )}

      {isLoading && <Loader />}
      {isError && <ErrorMessage message={getRequestErrorMessage(error)} />}
      {isFetching && !isLoading && (
        <p className={css.status}>Updating notes...</p>
      )}

      {isSuccess && notes.length > 0 && (
        <NoteList notes={notes} onDeleted={handleNoteDeleted} />
      )}
      {isSuccess && notes.length === 0 && (
        <EmptyState
          message={
            searchQuery
              ? 'No notes match your search.'
              : 'You do not have any notes yet. Create the first one.'
          }
        />
      )}

      {isModalOpen && (
        <Modal onClose={handleCloseModal}>
          <NoteForm onClose={handleCloseModal} onCreated={handleNoteCreated} />
        </Modal>
      )}
    </div>
  );
}
