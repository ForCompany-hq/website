# Courses

One folder per course. Folder names match `hq/academy/` and the `academy-videos` repo
(English, lowercase, hyphen-separated).

```
content/courses/<course-slug>/
  course.json        metadata, read by lib/content/courses.ts
  01-<lesson>.mdx    lessons (added when course pages are built)
```

`course.json`:

```json
{
  "title": { "ar": "…", "en": "…" },
  "summary": { "ar": "…", "en": "…" },
  "status": "in-preparation"
}
```

No courses yet: the first one is being prepared.
