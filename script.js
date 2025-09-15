// IndexedDB setup
let db;
const request = indexedDB.open("eLibraryDB", 1);

request.onupgradeneeded = function(event) {
  db = event.target.result;
  const store = db.createObjectStore("books", { keyPath: "id", autoIncrement: true });
  store.createIndex("title", "title", { unique: false });
  store.createIndex("author", "author", { unique: false });
  store.createIndex("genre", "genre", { unique: false });
};

request.onsuccess = function(event) {
  db = event.target.result;
  displayBooks();
};

request.onerror = function() {
  console.error("Error opening IndexedDB");
};

// Add Book
document.getElementById("bookForm").addEventListener("submit", function(e) {
  e.preventDefault();
  const newBook = {
    title: document.getElementById("title").value,
    author: document.getElementById("author").value,
    genre: document.getElementById("genre").value,
    year: document.getElementById("year").value,
    status: document.getElementById("status").value
  };

  const tx = db.transaction("books", "readwrite");
  tx.objectStore("books").add(newBook);
  tx.oncomplete = () => displayBooks();
  this.reset();
});

// Display Books
function displayBooks(query = "") {
  const bookList = document.getElementById("bookList");
  bookList.innerHTML = "";

  const tx = db.transaction("books", "readonly");
  const store = tx.objectStore("books");

  store.openCursor().onsuccess = function(event) {
    const cursor = event.target.result;
    if (cursor) {
      const book = cursor.value;
      if (
        book.title.toLowerCase().includes(query) ||
        book.author.toLowerCase().includes(query) ||
        book.genre.toLowerCase().includes(query)
      ) {
        const card = document.createElement("div");
        card.className = "card bg-white p-4 rounded-lg shadow-md";
        card.innerHTML = `
          <h3 class="text-lg font-bold">${book.title}</h3>
          <p><b>Author:</b> ${book.author}</p>
          <p><b>Genre:</b> ${book.genre}</p>
          <p><b>Year:</b> ${book.year || "N/A"}</p>
          <p><b>Status:</b> ${book.status}</p>
          <div class="mt-2 flex gap-2">
            <button class="bg-green-500 text-white px-3 py-1 rounded" onclick="toggleStatus(${book.id}, '${book.status}')">Toggle Status</button>
            <button class="bg-red-500 text-white px-3 py-1 rounded" onclick="deleteBook(${book.id})">Delete</button>
          </div>
        `;
        bookList.appendChild(card);
      }
      cursor.continue();
    }
  };
}

// Toggle Status
function toggleStatus(id, currentStatus) {
  const tx = db.transaction("books", "readwrite");
  const store = tx.objectStore("books");
  const request = store.get(id);

  request.onsuccess = function() {
    const book = request.result;
    book.status = currentStatus === "Read" ? "Unread" : "Read";
    store.put(book);
    tx.oncomplete = () => displayBooks(document.getElementById("search").value.toLowerCase());
  };
}

// Delete Book
function deleteBook(id) {
  const tx = db.transaction("books", "readwrite");
  tx.objectStore("books").delete(id);
  tx.oncomplete = () => displayBooks(document.getElementById("search").value.toLowerCase());
}

// Search
document.getElementById("search").addEventListener("input", function() {
  displayBooks(this.value.toLowerCase());
});

// Clear Search
document.getElementById("clearSearch").addEventListener("click", function() {
  document.getElementById("search").value = "";
  displayBooks();
});
