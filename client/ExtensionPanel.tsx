import { useEffect, useState } from "react";
import type { Course, CourseTextbooks } from "../src/courses";
import { FeatureResults, useFeatureRequest } from "./FeatureResults";

export function ExtensionPanel({ onSelect }: { onSelect: (id: number) => void }) {
  const [code, setCode] = useState("");
  const [courseId, setCourseId] = useState("");
  const courses = useFeatureRequest<Course[]>();
  const { state, run } = useFeatureRequest<CourseTextbooks>();

  useEffect(() => {
    void courses.run("/api/courses");
  }, []);

  return <section aria-label="Course textbooks">
    <form onSubmit={event => {
      event.preventDefault();
      if (!code.trim()) return;
      setCourseId("");
      void run(`/api/courses/textbooks?code=${encodeURIComponent(code.trim())}`);
    }}>
      <label>Course code
        <input value={code} onChange={event => setCode(event.target.value)} />
      </label>
      <button disabled={!code.trim()}>Find textbooks</button>
    </form>
    {courses.state.status === "loading" && <p role="status">Loading courses…</p>}
    {courses.state.status === "error" && <p role="alert">{courses.state.message}</p>}
    {courses.state.status === "ok" && <label>Browse courses
      <select value={courseId} onChange={event => {
        const id = event.target.value;
        setCourseId(id);
        if (id) {
          setCode("");
          void run(`/api/courses/${id}/books`);
        }
      }}>
        <option value="">Select a course</option>
        {courses.state.data.map(course => <option key={course.course_id} value={course.course_id}>
          {course.course_code} · {course.title}
        </option>)}
      </select>
    </label>}
    {state.status === "loading" && <p role="status">Loading textbooks…</p>}
    {state.status === "error" && <p role="alert">{state.message}</p>}
    {state.status === "ok" && <>
      <h2>{state.data.course.title}</h2>
      {state.data.books.length > 0 ? <FeatureResults books={state.data.books} onSelect={onSelect} />
        : <p role="status">No textbooks assigned.</p>}
    </>}
  </section>;
}
