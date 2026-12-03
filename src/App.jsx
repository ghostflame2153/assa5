import { useState, useEffect, useRef } from 'react';
import { Routes, Route, Link, useParams, useLocation } from 'react-router';
import Nav from './nav.jsx';
import './styles.css';

function RouteManager() {
  const { pathname } = useLocation();
  const isFirstRender = useRef(true);

  useEffect(() => {
    const titles = {
      '/': 'Books | Book',
      '/top': 'Top Books | Book',
      '/about': 'About | Book',
    };
    document.title = titles[pathname] || 'Book Details | Book';

    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    const heading = document.querySelector('main h1');
    if (heading) {
      heading.focus();
    }
  }, [pathname]);

  return null;
}

function SearchBar({ submittedSearch, onSearch }) {
  const [search, setSearch] = useState('');

  function handleSearchSubmit(e) {
    e.preventDefault();
    if (!search.trim()) {
      onSearch('', 'all');
      return;
    }
    const choice = window.prompt(
      'Choose the type you would like to search: Title, Author, Genre, or Rating!'
    );

    if (choice === null) return;

    const formattedWindow = choice.toLowerCase().trim();
    const validType = ['title', 'author', 'genre', 'rating'];

    if (!validType.includes(formattedWindow)) {
      alert('Sorry, please try again (invalid)');
      return;
    }

    onSearch(search, formattedWindow);
  }

  function handleClearSearch() {
    setSearch('');
    onSearch('', 'all');
  }

  return (
    <div className="searchBox">
      <form onSubmit={handleSearchSubmit}>
        <input
          type="text"
          placeholder="Search by title, genre, or rating!"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button type="submit">Submit</button>
        {submittedSearch && (
          <button type="button" onClick={handleClearSearch}>
            Clear
          </button>
        )}
      </form>
    </div>
  );
}

function AddBook({ onAddBook }) {
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [genre, setGenre] = useState('');
  const [info, setInfo] = useState('');
  const [error, setError] = useState('');

  function handleSubmit(e) {
    e.preventDefault();
    if (!title.trim()) {
      setError('Title Missing');
      return;
    }
    if (!author.trim()) {
      setError('Author Missing');
      return;
    }
    setError('');

    onAddBook({
      title: title.trim(),
      author: author.trim(),
      genre: genre.trim(),
      info: info.trim(),
    });

    setTitle('');
    setAuthor('');
    setGenre('');
    setInfo('');
  }

  return (
    <form onSubmit={handleSubmit}>
      <input
        type="text"
        placeholder="Title"
        value={title}
        onChange={(e) => {
          setTitle(e.target.value);
          if (error) setError('');
        }}
      />
      <input
        type="text"
        placeholder="Author"
        value={author}
        onChange={(e) => {
          setAuthor(e.target.value);
          if (error) setError('');
        }}
      />
      <input
        type="text"
        placeholder="Genre(optional)"
        value={genre}
        onChange={(e) => {
          setGenre(e.target.value);
          if (error) setError('');
        }}
      />
      <input
        type="text"
        placeholder="Additional Info (optional)"
        value={info}
        onChange={(e) => {
          setInfo(e.target.value);
          if (error) setError('');
        }}
      />
      <button type="submit">Add New Book</button>
      {error && <p style={{ color: 'red' }}>Error adding a new book!</p>}
    </form>
  );
}

function EmptyBooks({ onReset, isSearching }) {
  return (
    <div style={{ marginTop: '16px' }} role="status">
      <p>{isSearching ? 'No books match the search.' : 'No Books Available'}</p>
      <button type="button" onClick={onReset}>
        {isSearching ? 'Clear Search' : 'Refresh Books'}
      </button>
    </div>
  );
}

function BookFocus({ book, books = [], status = 'success', isFocus = false }) {
  const { id } = useParams();

  if (isFocus) {
    if (status === 'loading' || status === 'error') return null;

    const selectedBook = books.find((b) => String(b.id) === String(id));

    if (!selectedBook) {
      return (
        <div className="bookFocustab">
          <h1 tabIndex={-1}>Book not found</h1>
          <p>Book #{id} could not be found.</p>
          <button type="button" onClick={() => window.close()}>
            Close Tab
          </button>{' '}
        </div>
      );
    }

    return (
      <div className="bookFocustab">
        <h1 tabIndex={-1}>{selectedBook.title}</h1>
        <h3>by {selectedBook.author}</h3>
        <hr />
        <p>Genre: {selectedBook.genre || 'N/A'}</p>
        <p>Rating: {selectedBook.rating ? `${selectedBook.rating}/5` : 'Not rated!'}</p>
        <p>Additional Info: {selectedBook.info || 'N/A'}</p>
        <button type="button" onClick={() => window.close()}>
          Close Tab
        </button>{' '}
      </div>
    );
  }

  function handleOpenNewTab() {
    const base = import.meta.env.BASE_URL.endsWith('/')
      ? import.meta.env.BASE_URL
      : `${import.meta.env.BASE_URL}/`;
    const newTab = `${window.location.origin}${base}books/${book.id}`;
    window.open(newTab, '_blank');
  }

  return (
    <button type="button" onClick={handleOpenNewTab}>
      Open in New Tab
    </button>
  );
}

function TopBooks({ books, status }) {
  const [sortedBooks, setSortedBooks] = useState([]);

  useEffect(() => {
    if (status === 'loading' || status === 'error') return;

    const hasStorage =
      typeof window !== 'undefined' &&
      typeof window.localStorage?.getItem === 'function';
    const savedBooks = hasStorage ? window.localStorage.getItem('myBooks') : null;
    const latestBooks = savedBooks ? JSON.parse(savedBooks) : books;

    const visibleBooks = (latestBooks.length > 2 ? latestBooks.slice(2) : latestBooks)
      .filter((book) => book.rating !== null && book.rating !== undefined)
      .sort((a, b) => Number(b.rating) - Number(a.rating));

    setSortedBooks(visibleBooks);
  }, [books, status]);

  if (status === 'loading' || status === 'error') return null;

  return (
    <section>
      <h1 tabIndex={-1}>Top Books!</h1>
      {sortedBooks.length === 0 ? (
        <p role="status">No rated books available to rank.</p>
      ) : (
        <ul>
          {sortedBooks.map((book) => (
            <li key={book.id}>
              "{book.title}" by {book.author} — Rating: {book.rating}/5{' '}
              <Link to={`/books/${book.id}`} target='blank'>More</Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function About() {
  return (
    <section className="about">
      <h1 tabIndex={-1}>About this Site:</h1>
      <h2>This is a page intended to clarify this site's purpose and how to use!</h2>
      <h3>Main</h3>
      <p>This is where you can manage books! And serves as the primary page!</p>
      <h3>Focus</h3>
      <p>While not necessarily a fully fledged page like the others, it does help let you inspect the books see all the details!</p>
      <h3>About!</h3>
      <p>This is where you are, and is intended to help add additional info!</p>
      <h3>Top</h3>
      <p>This page is intended to help show the top books in rating!</p>
    </section>
  );
}

function NotFound({ message = 'Sorry, that page does not exist.' }) {
  return (
    <section>
      <h1 tabIndex={-1}>Page Not Found</h1>
      <p>{message}</p>
      <Link to="/">Back to Books</Link>
    </section>
  );
}

function Books({
  books,
  status,
  onAddBook,
  onDeleteBook,
  onToggleInfo,
  onToggleRating,
  onRateBook,
  onResetBooks,
}) {
  const [submittedSearch, setSubmittedSearch] = useState('');
  const [searchType, setSearchType] = useState('all');

  if (status === 'loading' || status === 'error') return null;

  function handleApplySearch(query, type) {
    setSubmittedSearch(query);
    setSearchType(type);
  }


  function displayRate(dRate) {
    return dRate === null ? 'There is no rating' : `Rating: ${dRate}/5`;
  }

  function bookId(book) {
    const slot = books.indexOf(book) + 1;
    return books.length > 2 ? slot - 2 : slot;
  }

  function bookButtons(book) {
    if (book.id <= 2) return null;

    return (
      <>
        <button type="button" onClick={() => onDeleteBook(book.id)}>
          Delete Book
        </button>{' '}
        <button type="button" onClick={() => onToggleRating(book.id)}>
          {book.showRating ? 'Hide Rating' : 'Rate'}
        </button>{' '}
        <button type="button" onClick={() => onToggleInfo(book.id)}>
          {book.showInfo ? 'Hide Info' : 'More Info'}
        </button>{' '}
        <BookFocus book={book} />

        {book.showRating && (
          <span style={{ marginLeft: '8px' }}>
            {displayRate(book.rating)}{' '}
            {[1, 2, 3, 4, 5].map((num) => (
              <button
                key={num}
                type="button"
                onClick={() => onRateBook(book.id, num)}
              >
                {num}
              </button>
            ))}
          </span>
        )}

        {book.showInfo && (
          <div style={{ marginTop: '4px' }}>
            <p>Genre: {book.genre || 'None'}</p>
            <p>Info: {book.info || 'None'}</p>
            <p>Rating: {book.rating ? `${book.rating}/5` : 'None'}</p>
          </div>
        )}
      </>
    );
  }

  const visibleBooks = books.length > 2 ? books.slice(2) : books;

  const searchBooks = visibleBooks.filter((book) => {
    const query = submittedSearch.toLowerCase().trim();
    if (!query) return true;
    if (searchType === 'title') {
      return book.title.toLowerCase().includes(query);
    }
    if (searchType === 'author') {
      return book.author.toLowerCase().includes(query);
    }
    if (searchType === 'genre') {
      return (book.genre || '').toLowerCase().includes(query);
    }
    if (searchType === 'rating') {
      return book.rating != null && String(book.rating).includes(query);
    }

    return true;
  });

  return (
    <>
      <SearchBar
        submittedSearch={submittedSearch}
        onSearch={handleApplySearch}
      />
      <h1 tabIndex={-1}>My Books: </h1>
      <AddBook onAddBook={onAddBook} />

      {books.length <= 2 ? (
        <EmptyBooks
          onReset={() => {
            onResetBooks();
            handleApplySearch('', 'all');
          }}
          isSearching={false}
        />
      ) : searchBooks.length === 0 ? (
        <EmptyBooks
          onReset={() => handleApplySearch('', 'all')}
          isSearching={true}
        />
      ) : (
        <ul>
          {searchBooks.map((book) => (
            <li key={book.id}>
              #{bookId(book)}- "{book.title}" by {book.author}{' '}
              <br />
              {bookButtons(book)}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

export default function App() {
  const [books, setBooks] = useState([]);
  const [status, setStatus] = useState('loading');
  const [errorMsg, setErrorMsg] = useState('');
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setStatus('loading');
    setErrorMsg('');

    async function loadBooks() {
      try {
        const response = await fetch(`${import.meta.env.BASE_URL}data/books.json`, {
          signal: controller.signal,
        });
        if (!response.ok) {
          throw new Error(`HTTP error ${response.status}`);
        }
        const data = await response.json();

        const hasStorage =
          typeof window !== 'undefined' &&
          typeof window.localStorage?.getItem === 'function';
        const savedBooks = hasStorage ? window.localStorage.getItem('myBooks') : null;
        const finalBooks = savedBooks ? JSON.parse(savedBooks) : data;

        setBooks(finalBooks);
        setStatus(finalBooks.length === 0 ? 'empty' : 'success');
      } catch (err) {
        if (err.name === 'AbortError') return;
        setErrorMsg(err.message || 'Failed to load books.');
        setStatus('error');
      }
    }

    loadBooks();
    return () => controller.abort();
  }, [retryCount]);

  useEffect(() => {
    if (status === 'loading' || status === 'error') return;
    if (
      typeof window !== 'undefined' &&
      typeof window.localStorage?.setItem === 'function'
    ) {
      window.localStorage.setItem('myBooks', JSON.stringify(books));
    }
  }, [books, status]);

  function bookAdd(newBookInput) {
    const bookIdCreater =
      books.length > 0 ? Math.max(...books.map((b) => b.id)) + 1 : 1;

    const newBook = {
      id: bookIdCreater,
      title: newBookInput.title,
      author: newBookInput.author,
      rating: null,
      showRating: false,
      showInfo: false,
      info: newBookInput.info,
      genre: newBookInput.genre,
    };

    setBooks((prev) => [...prev, newBook]);
    setStatus('success');
  }

  function bookManage(idToRemove) {
    if (idToRemove <= 2) return;
    const isConfirmed = window.confirm('Are you sure?');
    if (!isConfirmed) return;
    setBooks((prev) => prev.filter((book) => book.id !== idToRemove));
  }

  function handleResetBooks() {
    if (
      typeof window !== 'undefined' &&
      typeof window.localStorage?.removeItem === 'function'
    ) {
      window.localStorage.removeItem('myBooks');
    }
    setRetryCount((c) => c + 1);
  }

  function toggleInfo(idToToggle) {
    setBooks((prev) =>
      prev.map((book) =>
        book.id === idToToggle ? { ...book, showInfo: !book.showInfo } : book
      )
    );
  }

  function toggleRating(idToToggle) {
    setBooks((prev) =>
      prev.map((book) =>
        book.id === idToToggle ? { ...book, showRating: !book.showRating } : book
      )
    );
  }

  function bookRate(rate, newRate) {
    setBooks((prev) =>
      prev.map((book) =>
        book.id === rate ? { ...book, rating: newRate, showRating: false } : book
      )
    );
  }

  return (
    <>
      <RouteManager />
      <Nav />
      <main>
        {status === 'loading' && <p role="status">Loading books...</p>}
        {status === 'error' && (
          <div role="alert">
            <p>Error loading books: {errorMsg}</p>
            <button type="button" onClick={() => setRetryCount((c) => c + 1)}>
              Retry
            </button>
          </div>
        )}

        <Routes>
          <Route
            path="/"
            element={
              <Books
                books={books}
                status={status}
                onAddBook={bookAdd}
                onDeleteBook={bookManage}
                onToggleInfo={toggleInfo}
                onToggleRating={toggleRating}
                onRateBook={bookRate}
                onResetBooks={handleResetBooks}
              />
            }
          />
          <Route
            path="/top"
            element={<TopBooks books={books} status={status} />}
          />
          <Route
            path="/books/:id"
            element={<BookFocus books={books} status={status} isFocus={true} />}
          />
          <Route path="/about" element={<About />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
    </>
  );
}