-- December 2026: the editor supplied new texts for these policy pages. Any saved
-- copy of the old text is set aside (kept under a different key, not deleted) so
-- the new text shows. Other policy pages and all other settings are untouched.
UPDATE "site_settings" SET "key" = 'replaced-2026-12:' || "key"
WHERE "key" IN ('policy:author-guidelines', 'policy:note-on-style', 'policy:publisher', 'policy:publishing-operations', 'policy:peer-review', 'policy:open-access');
--> statement-breakpoint
-- The journal has not adopted a Creative Commons licence (author guidelines, section 14).
-- CC BY-NC 4.0 was only the settings form's starting value; clear it where the form saved it.
UPDATE "site_settings" SET "value" = jsonb_set("value", '{licence}', '"none"')
WHERE "key" = 'journal' AND "value"->>'licence' = 'CC BY-NC 4.0';
