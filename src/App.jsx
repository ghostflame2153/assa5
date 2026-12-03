import { useState, useEffect } from 'react';
import "./styles.css";
import initialBooks from '../data/books.json';

function SearchBar ({submittedSearch, onSearch}) {
  const [search, setSearch] = useState('');
  function handleSearchSubmit(e){
    e.preventDefault();
    if(!search.trim()) {
      onSearch('','all');
      return
    }
   const choice = window.prompt(
  "Choose the type you would like to search: Title, Author, Genre, or Rating!"
);

if (choice === null) return;

const formattedWindow = choice.toLowerCase().trim();
const validType = ['title', 'author', 'genre', 'rating'];

if (!validType.includes(formattedWindow)) {
  alert("Sorry, please try again (invalid)");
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

function AddBook({ onAddBook }){
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [genre, setGenre] = useState('');
  const [info, setInfo] = useState('');
  const [error, setError] = useState('');

  function handleSubmit(e) {
    e.preventDefault();
    if(!title.trim()){
      setError("Title Missing");
      return;
    }
    if(!author.trim()){
      setError("Author Missing");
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
      onChange={(e) =>{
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
      {error && <p style={{ color : 'red'}}>Error adding a new book!</p>}
      </form>


  );
}

  function EmptyBooks({ onReset, isSearching }) {
  return (
    <div style={{ marginTop: '16px' }}>
      <p>
        {isSearching
          ? "No books match the search."
          : "No Books Available"}
      </p>
      <button type="button" onClick={onReset}>
        {isSearching ? "Clear Search" : "Refresh Books"}
      </button>
    </div>
  );
}

//Opens a new tab using the book as a new tab focus. 
function BookFocus({ book, isFocus = false }) {
  function handleOpenNewTab() {
    const newTab = `${window.location.origin}${window.location.pathname}?bookId=${book.id}`;
    window.open(newTab, '_blank');
  }

  if (isFocus) {
    if (!book) {
      return (
        <div>
          <h2>Book not found</h2>
          <button type="button" onClick={() => window.close()}>
            Close Tab
          </button>
        </div>
      );
    }

    return (
      <div className="bookFocustab">
        <h1>{book.title}</h1>
        <h3>by {book.author}</h3>
        <hr />
        <p>Genre: {book.genre || 'N/A'}</p>
        <p>Rating: {book.rating ? `${book.rating}/5` : 'Not rated!'}</p>
        <p>Additional Info: {book.info || 'N/A'}</p>
        <button type="button" onClick={() => window.close()}>
          Close Tab
        </button>
      </div>
    );
  }

  return (
    <button type="button" onClick={handleOpenNewTab}>
      Open in New Tab
    </button>
  );
}

  function Books() {

  const [books, setBooks] = useState(() => {
    if (typeof window !== 'undefined' && typeof window.localStorage?.getItem === 'function'){
  const savedBooks = window.localStorage.getItem('myBooks');
  return savedBooks ? JSON.parse(savedBooks) : initialBooks;
    }
    return initialBooks;
});

useEffect(() => {
  if (typeof window !== 'undefined' && typeof window.localStorage?.setItem === 'function'){

  localStorage.setItem('myBooks', JSON.stringify(books));}
}, [books]);
  const [submittedSearch, setSubmittedSearch] = useState('');
  const [searchType, setSearchType] = useState('all');
  

  function handleApplySearch (query, type) {
    setSubmittedSearch(query);
    setSearchType(type);
  }

function bookAdd(newBookInput) {

    const bookIdCreater = books.length > 0 ? Math.max(...books.map(b => b.id)) + 1 : 1;
    
    const newBook = {
      id: bookIdCreater,
      title: newBookInput.title,
      author: newBookInput.author,
      rating: null,
      showRating: false,
      info: newBookInput.info,
      genre: newBookInput.genre,
    };

    setBooks([...books, newBook])
}
function bookManage(idToRemove){
  if (idToRemove <= 2) return;

   const isConfirmed = window.confirm("Are you sure?");
  if (!isConfirmed) return;
  setBooks(books.filter((book) => book.id !== idToRemove));
}
function handleResetBooks() {
  setBooks(initialBooks);
  setSubmittedSearch('');
  setSearchType('all');
}
function toggleInfo(idToToggle){
  setBooks(
    books.map((book) =>
      book.id === idToToggle ? { ...book, showInfo: !book.showInfo} : book
  )
);
}
function  toggleRating(idToToggle){
  setBooks(
    books.map((book) =>
    book.id === idToToggle ? { ...book, showRating: !book.showRating } : book
    )
  )
}
function bookRate(rate, newRate){
  setBooks(
    books.map((book) =>
      book.id === rate ? {...book, rating: newRate, showRating: false} : book
  )
);
}
function displayRate(dRate){
  return dRate === null ? 'There is no rating' : `Rating: ${dRate}/5`
}

function bookId(book){
  const slot = books.indexOf(book) +1; 
  return books.length > 2 ? slot - 2: slot;
}
function bookButtons(book) {
  if (book.id <= 2) return null;

  return (
    <>
      <button type="button" onClick={() => bookManage(book.id)}>
        Delete Book
      </button>{' '}
      <button type="button" onClick={() => toggleRating(book.id)}>
        {book.showRating ? 'Hide Rating' : 'Rate'}
      </button>{' '}
      <button type="button" onClick={() => toggleInfo(book.id)}>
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
              onClick={() => bookRate(book.id, num)}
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

const focus = new URLSearchParams(window.location.search);
const focusedBookId = focus.get('bookId');

if (focusedBookId) {
    const selectedBook = books.find((b) => String(b.id) === focusedBookId);
    return <BookFocus book = {selectedBook} isFocus={true} />;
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
      return book.genre.toLowerCase().includes(query);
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
      <h1>My Books: </h1>
      <AddBook onAddBook={bookAdd} />

      {books.length <= 2 ? (
        <EmptyBooks onReset={handleResetBooks} isSearching={false} />
      ) : searchBooks.length === 0 ? (
        <EmptyBooks onReset={() => handleApplySearch('', 'all')} isSearching={true} />
      ) : (
        <ul>
          {searchBooks.map((book) => (
            <li key={book.id}>
              #{bookId(book)}- "{book.title}" by {book.author}{' '} <br />
              {bookButtons(book)}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

export default function App() {
  return (
    <main>
      <Books />
    </main>
  );
}