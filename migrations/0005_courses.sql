CREATE TABLE courses (
    course_id INTEGER PRIMARY KEY,
    course_code TEXT NOT NULL UNIQUE,
    title TEXT NOT NULL
);

CREATE TABLE course_books (
    course_id INTEGER NOT NULL REFERENCES courses(course_id),
    book_id INTEGER NOT NULL REFERENCES books(book_id),
    requirement_type TEXT NOT NULL CHECK (requirement_type IN ('required', 'recommended')),
    PRIMARY KEY (course_id, book_id)
);

CREATE INDEX idx_course_books_book_id ON course_books(book_id);
