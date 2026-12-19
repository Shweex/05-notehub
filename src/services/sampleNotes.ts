import type { NewNote, Note, NoteTag } from '../types/note';

interface SampleFetchParams {
  page: number;
  perPage: number;
  search?: string;
}

interface SampleFetchResponse {
  notes: Note[];
  totalPages: number;
}

const STORAGE_KEY = 'notehub-sample-notes';
const TAGS: NoteTag[] = ['Todo', 'Work', 'Personal', 'Meeting', 'Shopping'];

const SAMPLE_TITLES = [
  'Plan the weekly sprint',
  'Buy oat milk and fruit',
  'Prepare design review notes',
  'Call the dentist',
  'Draft product launch checklist',
  'Book train tickets',
  'Review pull request comments',
  'Water the plants',
  'Outline the quarterly report',
  'Schedule team standup',
  'Renew gym membership',
  'Collect feedback from users',
  'Pay electricity bill',
  'Write meeting agenda',
  'Organize desk cables',
  'Update portfolio case study',
  'Pick up dry cleaning',
  'Research note-taking workflows',
  'Send invoice to client',
  'Prepare grocery list',
  'Fix the hallway light',
  'Read chapter on caching',
  'Confirm dinner reservation',
  'Backup laptop files',
  'Sketch onboarding screens',
  'Refill coffee beans',
  'Practice presentation timing',
  'Sort tax documents',
  'Reply to mentor email',
  'Clean the bike chain',
  'Compare hosting plans',
  'Pack gym bag',
  'Write thank-you notes',
  'Check flight status',
  'Update shopping list',
  'Review monthly budget',
  'Charge wireless headphones',
  'Plan weekend hike',
  'Archive old project files',
  'Stretch after work',
];

function createId(): string {
  return crypto.randomUUID();
}

function createSeedNotes(): Note[] {
  const now = Date.now();

  return SAMPLE_TITLES.map((title, index) => {
    const createdAt = new Date(now - index * 36 * 60 * 1000).toISOString();

    return {
      id: createId(),
      title,
      content: `${title}. Sample note used while VITE_NOTEHUB_TOKEN is not set.`,
      tag: TAGS[index % TAGS.length],
      createdAt,
      updatedAt: createdAt,
    };
  });
}

function readNotes(): Note[] {
  const stored = localStorage.getItem(STORAGE_KEY);

  if (!stored) {
    const seed = createSeedNotes();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
    return seed;
  }

  try {
    const parsed: unknown = JSON.parse(stored);
    if (Array.isArray(parsed)) {
      return parsed as Note[];
    }
  } catch {
    // Restore the seed collection if stored data is invalid.
  }

  const seed = createSeedNotes();
  localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
  return seed;
}

function writeNotes(notes: Note[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
}

export function fetchSampleNotes({
  page,
  perPage,
  search = '',
}: SampleFetchParams): SampleFetchResponse {
  const query = search.trim().toLowerCase();
  const notes = readNotes().filter((note) => {
    if (!query) {
      return true;
    }

    return (
      note.title.toLowerCase().includes(query) ||
      note.content.toLowerCase().includes(query)
    );
  });

  const totalPages = Math.max(1, Math.ceil(notes.length / perPage));
  const start = (page - 1) * perPage;

  return {
    notes: notes.slice(start, start + perPage),
    totalPages: notes.length === 0 ? 0 : totalPages,
  };
}

export function createSampleNote(newNote: NewNote): Note {
  const timestamp = new Date().toISOString();
  const note: Note = {
    id: createId(),
    title: newNote.title,
    content: newNote.content,
    tag: newNote.tag,
    createdAt: timestamp,
    updatedAt: timestamp,
  };

  writeNotes([note, ...readNotes()]);
  return note;
}

export function deleteSampleNote(id: string): Note {
  const notes = readNotes();
  const note = notes.find((item) => item.id === id);

  if (!note) {
    throw new Error('Note not found');
  }

  writeNotes(notes.filter((item) => item.id !== id));
  return note;
}
