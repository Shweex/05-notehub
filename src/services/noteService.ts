import axios, { type AxiosResponse } from 'axios';
import type { NewNote, Note } from '../types/note';
import {
  createSampleNote,
  deleteSampleNote,
  fetchSampleNotes,
} from './sampleNotes';

const NOTEHUB_API_URL = 'https://notehub-public.goit.study/api';

export interface FetchNotesParams {
  page: number;
  perPage: number;
  search?: string;
}

export interface FetchNotesResponse {
  notes: Note[];
  totalPages: number;
}

const token = import.meta.env.VITE_NOTEHUB_TOKEN?.trim() ?? '';

export const isSampleDataMode = token.length === 0;

const notehubApi = axios.create({
  baseURL: NOTEHUB_API_URL,
  headers: {
    Authorization: `Bearer ${token}`,
  },
});

export async function fetchNotes({
  page,
  perPage,
  search = '',
}: FetchNotesParams): Promise<FetchNotesResponse> {
  if (isSampleDataMode) {
    return fetchSampleNotes({ page, perPage, search });
  }

  const response: AxiosResponse<FetchNotesResponse> =
    await notehubApi.get<FetchNotesResponse>('/notes', {
      params: {
        page,
        perPage,
        search,
      },
    });

  return response.data;
}

export async function createNote(newNote: NewNote): Promise<Note> {
  if (isSampleDataMode) {
    return createSampleNote(newNote);
  }

  const response: AxiosResponse<Note> = await notehubApi.post<Note>(
    '/notes',
    newNote,
  );

  return response.data;
}

export async function deleteNote(id: string): Promise<Note> {
  if (isSampleDataMode) {
    return deleteSampleNote(id);
  }

  const response: AxiosResponse<Note> = await notehubApi.delete<Note>(
    `/notes/${id}`,
  );

  return response.data;
}

export function getRequestErrorMessage(error: unknown): string {
  if (axios.isAxiosError<{ message?: string }>(error)) {
    return error.response?.data?.message ?? error.message;
  }

  if (error instanceof Error) {
    return error.message;
  }

  return 'Something went wrong. Please try again.';
}
