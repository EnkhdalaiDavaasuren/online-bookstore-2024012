# Data model

| Field | Definition |
| --- | --- |
| Course.course_id | Integer primary key. |
| Course.course_code | Required unique text. |
| Course.title | Required text. |
| CourseBook.course_id | Required FK to courses.course_id and part of the primary key. |
| CourseBook.book_id | Required FK to books.book_id and part of the primary key. |
| CourseBook.requirement_type | Required, either required or recommended. |

Both relationships to the junction are one-to-many. Book details are read from books through the existing book_id key.
