-- Remove only the four readers excluded by the selected catalog. The foreign
-- keys cascade to their chapter audio and verse timing rows.
DELETE FROM wird.reciters
WHERE chapter_reciter_id IN (5, 161, 175, 176);

DELETE FROM wird.resource_sync_state
WHERE resource_group = 'chapter_recitations'
  AND resource_id IN ('5', '161', '175', '176');

UPDATE wird.reciters SET supported_rank = CASE chapter_reciter_id
  WHEN 2 THEN 1 WHEN 6 THEN 2 WHEN 9 THEN 3 WHEN 158 THEN 4
  WHEN 3 THEN 5 WHEN 174 THEN 6 WHEN 4 THEN 7 WHEN 19 THEN 8
  WHEN 160 THEN 9 WHEN 159 THEN 10 WHEN 7 THEN 11 WHEN 13 THEN 12
  WHEN 10 THEN 13 END, updated_at = now()
WHERE chapter_reciter_id IN (2, 6, 9, 158, 3, 174, 4, 19, 160, 159, 7, 13, 10);

INSERT INTO wird.schema_migrations (id) VALUES ('003_remove_unselected_reciters') ON CONFLICT (id) DO NOTHING;
