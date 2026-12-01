-- Английски заглавия: "The Guitarist" → "Kitarista", "The Fisherman" → "The Angler"
-- (за бази, в които по-ранните миграции вече са пуснати)
update public.books set title_en = 'Kitarista'  where slug = 'kitarista';
update public.books set title_en = 'The Angler' where slug = 'ribarya';
