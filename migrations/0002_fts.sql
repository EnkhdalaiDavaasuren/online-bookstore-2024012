CREATE VIRTUAL TABLE books_fts USING fts5(
    title, author, content='books', content_rowid='book_id'
);

CREATE TRIGGER books_fts_insert AFTER INSERT ON books BEGIN
    INSERT INTO books_fts(rowid, title, author) VALUES (new.book_id, new.title, new.author);
END;

CREATE TRIGGER books_fts_delete AFTER DELETE ON books BEGIN
    INSERT INTO books_fts(books_fts, rowid, title, author)
    VALUES ('delete', old.book_id, old.title, old.author);
END;

CREATE TRIGGER books_fts_update AFTER UPDATE OF book_id, title, author ON books BEGIN
    INSERT INTO books_fts(books_fts, rowid, title, author)
    VALUES ('delete', old.book_id, old.title, old.author);
    INSERT INTO books_fts(rowid, title, author) VALUES (new.book_id, new.title, new.author);
END;

INSERT INTO books_fts(books_fts) VALUES ('rebuild');
