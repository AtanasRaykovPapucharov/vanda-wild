-- =====================================================================
-- Петата книга: „Рибаря – Царят на Тиха вода“
-- =====================================================================

insert into public.books
  (slug, art, title, title_en, subtitle, subtitle_en, description, description_en,
   url, accent_color, tags, tags_en, sort_order, is_published)
values
  ('ribarya', 'fisher',
   'Рибаря', 'The Angler',
   'Царят на Тиха вода', 'King of Quiet Water',
   'Книга-игра за риболов: зарове, карти, избори, мистерия и 100-часов маратон.',
   'A fishing gamebook: dice, cards, choices, a mystery and a 100-hour marathon.',
   'https://kingofquietwater.vercel.app', '#1f8fb0', array['риболов'], array['fishing'], 5, true)
on conflict (slug) do update set
  art            = excluded.art,
  title          = excluded.title,
  title_en       = excluded.title_en,
  subtitle       = excluded.subtitle,
  subtitle_en    = excluded.subtitle_en,
  description    = excluded.description,
  description_en = excluded.description_en,
  url            = excluded.url,
  accent_color   = excluded.accent_color,
  tags           = excluded.tags,
  tags_en        = excluded.tags_en,
  sort_order     = excluded.sort_order,
  is_published   = excluded.is_published;
