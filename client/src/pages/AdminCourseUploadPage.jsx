
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  createCourse,
  publishCourse,
  getCategories,
  uploadCourseThumbnail,
} from "../services/courseService.js";

export default function AdminCourseUploadPage() {
  const [categories, setCategories] = useState([]);
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    getCategories()
      .then(setCategories)
      .catch(() => setMessage("Unable to load categories."));
  }, []);

  useEffect(() => {
    if (!image) {
      setPreview("");
      return;
    }

    const url = URL.createObjectURL(image);
    setPreview(url);

    return () => URL.revokeObjectURL(url);
  }, [image]);

  const handleImageChange = (event) => {
    const file = event.target.files?.[0];

    if (!file) {
      setImage(null);
      return;
    }

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      setMessage("Only JPEG, PNG, and WebP images are allowed.");
      event.target.value = "";
      setImage(null);
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setMessage("Image size must be less than 5 MB.");
      event.target.value = "";
      setImage(null);
      return;
    }

    setMessage("");
    setImage(file);
  };

  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setMessage("");

    try {
      const form = event.currentTarget;
      const values = Object.fromEntries(new FormData(form));

      const course = await createCourse({
        title: values.title,
        description: values.description,
        category: values.category,
        price: Number(values.price || 0),
        level: values.level.toLowerCase(),
      });

      if (image) {
        await uploadCourseThumbnail(course._id, image);
      }

      await publishCourse(course._id);

      setMessage("Course uploaded and published successfully!");

      form.reset();
      setImage(null);

      setTimeout(() => navigate("/admin"), 1000);
    } catch (error) {
      setMessage(
        error.response?.data?.message ||
        error.message ||
        "Unable to upload course."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="mx-auto max-w-2xl px-6 py-10">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-accent-600">
            Admin tools
          </p>
          <h1 className="mt-1 text-3xl font-bold text-slate-900">
            Upload a course
          </h1>
          <p className="mt-2 text-slate-600">
            Publish courses for students.
          </p>
        </div>

        <Link className="btn-secondary" to="/admin">
          Back
        </Link>
      </div>

      <form className="card mt-6 space-y-4" onSubmit={submit}>
        <label className="block text-sm font-medium">
          Course title
          <input className="input-field mt-1" required name="title" />
        </label>

        <label className="block text-sm font-medium">
          Description
          <textarea
            className="input-field mt-1 min-h-32"
            required
            name="description"
          />
        </label>

        <label className="block text-sm font-medium">
          Category
          <select
            className="input-field mt-1"
            name="category"
            required
            defaultValue=""
          >
            <option value="" disabled>Select category</option>

            {categories.map((category) => (
              <option key={category._id} value={category._id}>
                {category.name}
              </option>
            ))}
          </select>
        </label>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm font-medium">
            Price
            <input
              className="input-field mt-1"
              type="number"
              min="0"
              defaultValue="0"
              name="price"
            />
          </label>

          <label className="block text-sm font-medium">
            Level
            <select className="input-field mt-1" name="level">
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </select>
          </label>
        </div>

        <label className="block text-sm font-medium">
          Course Thumbnail Image
          <input
            className="input-field mt-1"
            type="file"
            name="thumbnail"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleImageChange}
          />
          <span className="mt-1 block text-xs text-slate-500">
            JPEG, PNG or WebP. Maximum size: 5 MB.
          </span>
        </label>

        {preview && (
          <div>
            <p className="mb-2 text-sm font-medium">Image Preview</p>
            <img
              src={preview}
              alt="Course thumbnail preview"
              className="h-48 w-full rounded-xl object-cover"
            />
          </div>
        )}

        <button
          disabled={saving || categories.length === 0}
          className="btn-primary w-full"
          type="submit"
        >
          {saving ? "Uploading..." : "Save and publish course"}
        </button>

        {message && (
          <p className="rounded-xl bg-success-500/10 p-3 text-sm text-success-600">
            {message}
          </p>
        )}
      </form>
    </main>
  );
}
