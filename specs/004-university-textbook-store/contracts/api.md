# Course API

| Route | Input | Response |
| --- | --- | --- |
| GET /api/courses | None | List of course IDs, codes and titles. |
| GET /api/courses/:id/books | Positive integer course ID | Course and all assigned books with requirement_type. |
| GET /api/courses/textbooks | Nonempty code | Same result matched by course code. |

A valid lookup for an unknown course returns 404. A known course without assignments returns 200 with an empty books array. Invalid inputs return 400.
