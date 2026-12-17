
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { CalendarDays, Clock3, BookOpen, FileText, Video } from "lucide-react";
import CategoryBadge from "../../components/CategoryBadge.jsx";
import Rating from "../../components/Rating.jsx";
import { getCourse } from "../../services/courseService.js";
import {
  createPaymentOrder,
  verifyPayment,
  enrollFreeCourse,
} from "../../services/learningService.js";

const loadRazorpay = () =>
  new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);

    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });

export default function CourseDetailsPage() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [enrolled, setEnrolled] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    getCourse(id)
      .then(setData)
      .catch((e) =>
        setError(
          e.response?.data?.message || e.message || "Unable to load course"
        )
      );
  }, [id]);

  if (error)
    return <main className="mx-auto max-w-4xl px-6 py-12 text-red-600">{error}</main>;

  if (!data)
    return <main className="grid min-h-screen place-items-center text-primary-600">Loading course...</main>;

  const { course, modules = [] } = data;

  const schedule = [
    { week: "Week 01", title: "Introduction & Fundamentals", detail: "Understand the basic concepts and foundations." },
    { week: "Week 02", title: "Core Concepts", detail: "Learn important topics with theory and examples." },
    { week: "Week 03", title: "Practical Learning", detail: "Practice concepts through exercises and activities." },
    { week: "Week 04", title: "Revision & Project", detail: "Revise topics and complete a practical project." },
  ];

  const enroll = async () => {
    if (loading || enrolled) return;
    setLoading(true);
    setMessage("");

    try {
      if (Number(course.price) <= 0) {
        await enrollFreeCourse(course._id);
        setEnrolled(true);
        setMessage("Enrollment successful! Your course has been added to your learning dashboard.");
        return;
      }

      const loaded = await loadRazorpay();
      if (!loaded) throw new Error("Unable to load Razorpay Checkout. Please try again.");

      const order = await createPaymentOrder(course._id);

      const options = {
        key: order.keyId,
        amount: order.amount,
        currency: order.currency,
        name: "LMS Platform",
        description: course.title,
        order_id: order.orderId,
        handler: async (response) => {
          try {
            const result = await verifyPayment(response);
            setEnrolled(true);
            setMessage(result.message || "Payment successful! You are now enrolled in this course.");
          } catch (e) {
            setMessage(e.response?.data?.message || "Payment verification failed. Please contact support.");
          } finally {
            setLoading(false);
          }
        },
        modal: {
          ondismiss: () => {
            setLoading(false);
            setMessage("Payment cancelled.");
          },
        },
        theme: { color: "#4f46e5" },
      };

      const razorpay = new window.Razorpay(options);

      razorpay.on("payment.failed", (response) => {
        setMessage(response.error?.description || "Payment failed. Please try again.");
        setLoading(false);
      });

      razorpay.open();
    } catch (e) {
      setMessage(e.response?.data?.message || e.message || "Something went wrong. Please try again.");
      setLoading(false);
    }
  };

  return (
    <main className="mx-auto max-w-4xl px-6 py-12">
      <Link className="text-sm text-primary-600 hover:underline" to="/courses">
        Back to all courses
      </Link>

      <div className="mt-5">
        {course.thumbnail?.url && (
          <img
            src={course.thumbnail.url}
            alt={course.title}
            className="mb-6 h-64 w-full rounded-2xl object-cover"
          />
        )}
      </div>

      <CategoryBadge category={course.category} />

      <h1 className="mt-4 font-display text-4xl font-bold text-slate-900 dark:text-white">
        {course.title}
      </h1>

      <p className="mt-4 text-lg text-slate-600 dark:text-slate-300">
        {course.description}
      </p>

      <div className="mt-5 flex flex-wrap gap-5">
        <Rating value={course.averageRating || 0} count={course.ratingCount || 0} />
        <span className="text-sm">By {course.instructor?.name || "Instructor"}</span>
        <span className="text-sm capitalize">{course.level}</span>
      </div>

      <div className="mt-8 flex flex-wrap gap-3">
        <button
          onClick={enroll}
          disabled={loading || enrolled}
          className="btn-primary disabled:cursor-not-allowed disabled:opacity-60"
        >
          {enrolled ? "Enrolled" : loading ? "Processing..." : Number(course.price) ? `Buy for ₹${course.price}` : "Enroll for free"}
        </button>

        {enrolled && course.material?.dataUrl && (
          <a className="btn-secondary" href={course.material.dataUrl} download={course.material.name}>
            Download course PDF
          </a>
        )}
      </div>

      {message && (
        <p className="mt-4 rounded-xl bg-success-500/10 p-3 text-success-600">{message}</p>
      )}

      {/* Curriculum */}
      <section className="mt-12">
        <div className="mb-5">
          <p className="text-sm font-semibold uppercase tracking-wider text-primary-600">What you will learn</p>
          <h2 className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">Course Curriculum</h2>
          <p className="mt-2 text-sm text-slate-500">
            Explore the modules and lessons included in this course.
          </p>
        </div>

        <div className="space-y-4">
          {modules.map((module, index) => (
            <div className="card" key={module._id}>
              <div className="flex items-center gap-3">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary-100 font-bold text-primary-700 dark:bg-primary-900 dark:text-primary-200">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div>
                  <h3 className="font-bold text-slate-900 dark:text-white">{module.title}</h3>
                  <p className="text-xs text-slate-500">{module.lessons?.length || 0} lessons</p>
                </div>
              </div>

              {module.lessons?.length > 0 && (
                <div className="mt-4 space-y-2 border-t border-slate-200 pt-3 dark:border-slate-700">
                  {module.lessons.map((lesson, i) => (
                    <div key={lesson._id} className="flex items-center justify-between gap-3 rounded-lg bg-slate-50 p-3 dark:bg-slate-800">
                      <span className="text-sm text-slate-700 dark:text-slate-200">
                        {i + 1}. {lesson.title}
                      </span>
                      <span className="flex items-center gap-1 rounded-full bg-primary-100 px-3 py-1 text-xs capitalize text-primary-700 dark:bg-primary-900 dark:text-primary-200">
                        {lesson.contentType === "video" ? <Video size={13} /> : <FileText size={13} />}
                        {lesson.contentType}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}

          {!modules.length && (
            <p className="card text-slate-500">Course material is being prepared.</p>
          )}
        </div>
      </section>

      {/* Schedule Planning */}
      <section className="mt-10">
        <div className="card">
          <div className="mb-6 flex items-center gap-3">
            <span className="rounded-xl bg-primary-100 p-3 text-primary-700 dark:bg-primary-900 dark:text-primary-200">
              <CalendarDays size={23} />
            </span>
            <div>
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Schedule Planning</h2>
              <p className="text-sm text-slate-500">Suggested 4-week learning roadmap</p>
            </div>
          </div>

          <div className="space-y-4">
            {schedule.map((item, index) => (
              <div key={item.week} className="flex gap-4">
                <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-primary-100 font-bold text-primary-700 dark:bg-primary-900 dark:text-primary-200">
                  {index + 1}
                </div>
                <div className="flex-1 rounded-xl bg-slate-50 p-4 dark:bg-slate-800">
                  <p className="text-xs font-bold uppercase tracking-wide text-primary-600 dark:text-primary-300">{item.week}</p>
                  <h3 className="mt-1 font-semibold text-slate-900 dark:text-white">{item.title}</h3>
                  <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{item.detail}</p>
                </div>
              </div>
            ))}
          </div>

          <p className="mt-5 flex items-center gap-2 text-xs text-slate-500">
            <Clock3 size={15} />
            Suggested learning plan. Study at your own pace.
          </p>
        </div>
      </section>
    </main>
  );
}
