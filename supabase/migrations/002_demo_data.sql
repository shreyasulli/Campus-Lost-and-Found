-- OPTIONAL demo records (clearly marked). Needs at least one registered user. Remove later with: delete from items where is_demo;
insert into items (user_id, report_type, title, description, category, location, event_date, is_demo)
select id, 'found', '[DEMO] Black water bottle', 'Demo record. Found near the library steps.', 'Other', 'Library', current_date - 1, true from profiles limit 1;
insert into items (user_id, report_type, title, description, category, location, event_date, is_demo)
select id, 'lost', '[DEMO] Blue backpack', 'Demo record. Lost after afternoon lecture.', 'Bag', 'Main Canteen', current_date - 2, true from profiles limit 1;
