
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useParams } from "react-router-dom";
import { toast } from "react-toastify";
import { BookOpen, CalendarDays, Clock3, FileText, Video, Code } from "lucide-react";
import axiosInstance from "../../services/axiosInstance.js";

export default function CurriculumPage() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const { register, handleSubmit, reset } = useForm();

  const load = () =>
    axiosInstance.get(`/courses/mine/${id}`)
      .then((r) => setData(r.data.data))
      .catch((e) =>
        toast.error(e.response?.data?.message || "Unable to load course")
      );

  useEffect(() => {
    load();
  }, [id]);

  const add = async (v) => {
    try {
      await axiosInstance.post(`/courses/${id}/modules`, v);
      reset();
      load();
      toast.success("Module added");
    } catch (e) {
      toast.error(e.response?.data?.message || "Unable to add module");
    }
  };

  const lesson = async (mid) => {
    const title = window.prompt("Lesson title");
    if (!title) return;

    try {
      await axiosInstance.post(`/courses/${id}/modules/${mid}/lessons`, {
        title,
        contentType: "text",
        content: "Add lesson content",
      });
      load();
      toast.success("Lesson added");
    } catch (e) {
      toast.error(e.response?.data?.message || "Unable to add lesson");
    }
  };

  if (!data) return <p>Loading curriculum…</p>;

  const schedule = [
    { week: "Week 01", title: "Introduction & Fundamentals", detail: "Understand the basic concepts and foundations." },
    { week: "Week 02", title: "Core Concepts", detail: "Learn important topics with examples and theory." },
    { week: "Week 03", title: "Practical Learning", detail: "Practice concepts through exercises and coding." },
    { week: "Week 04", title: "Revision & Mini Project", detail: "Revise topics and complete a practical project." },
  ];

  return (
    <section className="space-y-8">

      {/* Course Header */}
      <div className="rounded-2xl bg-gradient-to-r from-primary-700 to-primary-500 p-7 text-white shadow-lg">
        <p className="text-sm font-semibold uppercase tracking-wider text-primary-100">
          Course Management
        </p>
        <h1 className="mt-2 text-3xl font-bold">
          {data.course.title}
        </h1>
        <p className="mt-2 text-sm text-primary-100">
          Manage your course modules, lessons and learning schedule.
        </p>
        <div className="mt-5 flex flex-wrap gap-3 text-sm">
          <span className="rounded-full bg-white/15 px-4 py-2">
            <BookOpen className="mr-2 inline" size={16} />
            {data.modules.length} Modules
          </span>
          <span className="rounded-full bg-white/15 px-4 py-2">
            <Video className="mr-2 inline" size={16} />
            {data.modules.reduce((total, m) => total + (m.lessons?.length || 0), 0)} Lessons
          </span>
        </div>
      </div>

      {/* Add Module */}
      <div className="card">
        <h2 className="mb-4 text-xl font-bold">Course Curriculum</h2>
        <form onSubmit={handleSubmit(add)} className="flex flex-col gap-3 sm:flex-row">
          <input
            className="input-field flex-1"
            placeholder="Enter new module title"
            {...register("title", { required: true })}
          />
          <button className="btn-primary">+ Add Module</button>
        </form>
      </div>

      {/* Modules */}
      <div className="space-y-4">
        {data.modules.length ? (
          data.modules.map((m, index) => (
            <div className="card" key={m._id}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-primary-100 font-bold text-primary-700 dark:bg-primary-900 dark:text-primary-200">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <h3 className="font-bold text-slate-900 dark:text-white">
                      {m.title}
                    </h3>
                    <p className="text-xs text-slate-500">
                      {m.lessons?.length || 0} lessons
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => lesson(m._id)}
                  className="btn-secondary"
                >
                  + Add Lesson
                </button>
              </div>

              <div className="mt-4 space-y-2 border-t border-slate-200 pt-4 dark:border-slate-700">
                {m.lessons?.length ? (
                  m.lessons.map((l, i) => (
                    <div
                      key={l._id}
                      className="flex items-center justify-between gap-3 rounded-lg bg-slate-50 p-3 dark:bg-slate-800"
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-sm text-slate-400">
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        <span className="text-sm font-medium text-slate-800 dark:text-slate-200">
                          {l.title}
                        </span>
                      </div>
                      <span className="rounded-full bg-primary-100 px-3 py-1 text-xs font-semibold capitalize text-primary-700 dark:bg-primary-900 dark:text-primary-200">
                        {l.contentType}
                      </span>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-slate-500">
                    No lessons added yet.
                  </p>
                )}
              </div>
            </div>
          ))
        ) : (
          <div className="card text-center text-slate-500">
            No modules yet. Add your first module above.
          </div>
        )}
      </div>

      {/* Schedule Planning */}
      <div className="card">
        <div className="mb-5 flex items-center gap-3">
          <span className="rounded-xl bg-accent-100 p-3 text-accent-700 dark:bg-accent-900 dark:text-accent-200">
            <CalendarDays size={23} />
          </span>
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              Schedule Planning
            </h2>
            <p className="text-sm text-slate-500">
              Suggested 4-week learning roadmap
            </p>
          </div>
        </div>

        <div className="space-y-4">
          {schedule.map((item, index) => (
            <div key={item.week} className="flex gap-4">
              <div className="flex flex-col items-center">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-primary-100 text-primary-700 dark:bg-primary-900 dark:text-primary-200">
                  {index + 1}
                </span>
                {index !== schedule.length - 1 && (
                  <span className="my-1 w-px flex-1 bg-slate-200 dark:bg-slate-700" />
                )}
              </div>
              <div className="flex-1 rounded-xl bg-slate-50 p-4 dark:bg-slate-800">
                <p className="text-xs font-bold uppercase tracking-wide text-primary-600 dark:text-primary-300">
                  {item.week}
                </p>
                <h3 className="mt-1 font-semibold text-slate-900 dark:text-white">
                  {item.title}
                </h3>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  {item.detail}
                </p>
              </div>
            </div>
          ))}
        </div>

        <p className="mt-5 flex items-center gap-2 text-xs text-slate-500">
          <Clock3 size={15} />
          This is a suggested learning schedule. Actual progress depends on the learner.
        </p>
      </div>

      {/* Publish */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 p-4 dark:border-slate-700">
        <div>
          <p className="font-semibold text-slate-900 dark:text-white">
            Course Publishing
          </p>
          <p className="text-sm text-slate-500">
            {data.course.isPublished
              ? "Your course is currently published."
              : "Your course is currently unpublished."}
          </p>
        </div>

        <button
          onClick={async () => {
            try {
              await axiosInstance.patch(`/courses/${id}/publish`, {
                published: !data.course.isPublished,
              });
              load();
              toast.success("Publishing status updated");
            } catch (e) {
              toast.error(e.response?.data?.message || "Unable to update");
            }
          }}
          className="btn-primary"
        >
          {data.course.isPublished ? "Unpublish Course" : "Publish Course"}
        </button>
      </div>
    </section>
  );
}
