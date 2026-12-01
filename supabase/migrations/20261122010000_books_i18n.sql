-- =====================================================================
-- Game Book Hub – английски полета за книгите + каталог с 4-те книги
-- =====================================================================

alter table public.books
  add column if not exists art            text,   -- илюстрация: atlas | ledger | guitar | dawn
  add column if not exists title_en       text,
  add column if not exists subtitle_en    text,
  add column if not exists description_en text,
  add column if not exists tags_en        text[] not null default '{}';

insert into public.books
  (slug, art, title, title_en, subtitle, subtitle_en, description, description_en,
   url, accent_color, tags, tags_en, sort_order, is_published)
values
  ('scischool', 'atlas',
   'Атласът на знанието', 'The Atlas of Knowledge',
   'Научна книга-игра', 'A science gamebook',
   'Интерактивно приключение през математика, физика, химия, астрономия и информатика.',
   'An interactive adventure through mathematics, physics, chemistry, astronomy and computer science.',
   'https://scischool.vercel.app', '#6b7bff', array['наука'], array['science'], 1, true),

  ('tefter', 'ledger',
   'Тефтерът', 'The Ledger',
   'Книга-игра за пари', 'A gamebook about money',
   'Помогни на Мира да спаси книжарницата на дядо си – и научи как работят парите, инвестициите и търговията.',
   'Help Mira save her grandfather''s bookshop – and learn how money, investing and trading work.',
   'https://tefter-seven.vercel.app', '#2fb38a', array['пари'], array['money'], 2, true),

  ('kitarista', 'guitar',
   'Китариста', 'Kitarista',
   'Докато слушаш звездите', 'While You Listen to the Stars',
   'Томи получава китара и глас от дълбините на космоса. Зарове, избори, уроци и твоя собствена песен.',
   'Tommy receives a guitar – and a voice from the depths of space. Dice, choices, lessons and a song of your own.',
   'https://kitarista-book.vercel.app', '#c86bff', array['музика'], array['music'], 3, true),

  ('04am', 'dawn',
   'Четири сутринта', 'Four in the Morning',
   'Книга-игра за оцеляване', 'A survival gamebook',
   'Оцеляване по време на война: зарове, избори, съвети от наръчника и твой собствен семеен план.',
   'Surviving in wartime: dice, choices, handbook tips and a family plan of your own.',
   'https://04am.vercel.app', '#ff7a45', array['оцеляване'], array['survival'], 4, true)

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
