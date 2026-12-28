-- Seed the genres used by the movie dataset.
-- The name constraint lets this script be safely re-run.
INSERT INTO public.genres (name)
VALUES
    ('Action'),
    ('Adventure'),
    ('Animation'),
    ('Comedy'),
    ('Crime'),
    ('Drama'),
    ('Horror'),
    ('Musical'),
    ('Mystery'),
    ('Sci-Fi'),
    ('Thriller')
ON CONFLICT (name) DO NOTHING;
