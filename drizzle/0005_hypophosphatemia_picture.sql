-- December 2026: card picture for the hypophosphatemia case report (Sept 2026).
-- Issues already loaded are not reloaded from src/db/content, so set it here.
-- A picture chosen in the editor panel is kept.
UPDATE "articles" SET "image_url" = '/issues/2026-09/fig/a04-card.jpg'
WHERE "slug" = 'severe-hypophosphatemia-following-multi-dose-intravenous-iron-sucrose-therapy' AND coalesce("image_url", '') = '';
