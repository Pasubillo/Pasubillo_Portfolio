UPDATE portfolio_content
SET content = jsonb_set(
      content,
      '{menu}',
      jsonb_build_array(jsonb_build_object('id', 'about', 'label', 'ABOUT', 'href', '#top'))
        || COALESCE(content->'menu', '[]'::jsonb),
      true
    ),
    updated_at = NOW()
WHERE id = 'main'
  AND NOT EXISTS (
    SELECT 1
    FROM jsonb_array_elements(COALESCE(content->'menu', '[]'::jsonb)) AS menu_item
    WHERE menu_item->>'href' IN ('#top', '#about')
  );
