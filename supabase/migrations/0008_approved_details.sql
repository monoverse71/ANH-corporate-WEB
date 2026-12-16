-- ANH website: the project details approved on 16 December 2026, and the three original drawing sets.
-- A field is updated when it is blank or still holds the value written by 0006.
-- Anything edited in the dashboard since then is kept. Nothing is deleted.

begin;

-- Brahmaputra Arch Lake View
update public.projects set
  category = case when category is null or category = 'Mixed use: residential and commercial' then 'Mixed-Use Residential & Commercial' else category end,
  land_area = case when land_area is null or land_area = '120 decimals' then '120 Decimal' else land_area end,
  total_floors = case when total_floors is null or total_floors = '20 floors' then '20 Floors' else total_floors end,
  unit_size = case when unit_size is null then '1,456 sq ft residential' else unit_size end,
  specifications = case when specifications in ('[]'::jsonb, '[{"label":"Commercial unit size","value":"Mostly 1,000 sq ft"},{"label":"Lifts","value":"12 residential, 6 commercial"},{"label":"Bedrooms","value":"3, including a master bedroom"},{"label":"Bathrooms","value":"3"},{"label":"Verandas","value":"2"},{"label":"Living space","value":"Living, dining and kitchen"}]'::jsonb) then '[{"label":"Developer","value":"Apon Niketon Holdings"},{"label":"Commercial unit size","value":"1,000 sq ft"},{"label":"Lifts","value":"12 residential, 6 commercial"},{"label":"Bedrooms","value":"3, including a master bedroom"},{"label":"Bathrooms","value":"3"},{"label":"Verandas","value":"2"},{"label":"Living space","value":"Living, dining and kitchen"}]'::jsonb else specifications end,
  drawing = coalesce(drawing, '{"path":"/drawings/brahmaputra-arch-lake-view.pdf","size":11386995,"pages":[{"src":"/drawings/brahmaputra-arch-lake-view/01.webp","w":1061,"h":1500,"title":"Ground floor plan, commercial"},{"src":"/drawings/brahmaputra-arch-lake-view/02.webp","w":1061,"h":1500,"title":"1st to 6th floor plan, commercial"},{"src":"/drawings/brahmaputra-arch-lake-view/03.webp","w":1061,"h":1500,"title":"Typical floor plan"},{"src":"/drawings/brahmaputra-arch-lake-view/04.webp","w":1061,"h":1500,"title":"Typical floor plan, Building 01"},{"src":"/drawings/brahmaputra-arch-lake-view/05.webp","w":1500,"h":1061,"title":"Typical floor plan, Building 02"},{"src":"/drawings/brahmaputra-arch-lake-view/06.webp","w":1500,"h":1061,"title":"Typical floor plan, Building 03"},{"src":"/drawings/brahmaputra-arch-lake-view/07.webp","w":1061,"h":1500,"title":"Typical floor plan, Building 04"},{"src":"/drawings/brahmaputra-arch-lake-view/08.webp","w":1061,"h":1500,"title":"Typical floor plan, Building 05"},{"src":"/drawings/brahmaputra-arch-lake-view/09.webp","w":1061,"h":1500,"title":"Typical floor plan, Building 06"}]}'::jsonb)
where slug = 'brahmaputra-arch-lake-view';

-- Maskanda Garden City
update public.projects set
  location = case when location is null or location = '285, Ganasar Mor (Ward 15), Maskanda, Mymensingh' then '285 Gongsar Moor, Ward No. 15, Maskanda, Mymensingh' else location end,
  land_area = case when land_area is null or land_area = '28 decimals' then '28 Decimal' else land_area end,
  total_floors = case when total_floors is null or total_floors = '16 floors' then '16 Floors' else total_floors end,
  expected_completion = case when expected_completion is null then '2028' else expected_completion end,
  specifications = case when specifications in ('[]'::jsonb, '[{"label":"Lifts","value":"2"},{"label":"Bedrooms","value":"3, including a master bedroom"},{"label":"Bathrooms","value":"3"},{"label":"Verandas","value":"2"},{"label":"Living space","value":"Living, dining and kitchen"}]'::jsonb) then '[{"label":"Developer","value":"Apon Niketon Holdings"},{"label":"Parking","value":"Ground Floor"},{"label":"Lifts","value":"4"},{"label":"Rooftop","value":"Special Rooftop Planned"},{"label":"Bedrooms","value":"3, including a master bedroom"},{"label":"Bathrooms","value":"3"},{"label":"Verandas","value":"2"},{"label":"Living space","value":"Living, dining and kitchen"}]'::jsonb else specifications end,
  floor_usage = case when floor_usage in ('[]'::jsonb, '[]'::jsonb) then '[{"floors":"Rooftop","usage":"Special rooftop planned","detail":"","levels":"1"},{"floors":"Upper floors","usage":"Residential","detail":"8 apartments on each floor","levels":""},{"floors":"Ground Floor","usage":"Parking","detail":"","levels":"1"}]'::jsonb else floor_usage end,
  features = case when features = '{}' or features = array['Car parking', 'Lifts', '24-hour generator', 'Uninterrupted water supply', 'Modern fire safety system', '24-hour CCTV monitoring', 'Security staff', 'Emergency stairs', 'Electricity connection', 'Waste management', 'Round-the-clock maintenance'] then array['CCTV Surveillance', 'Security', 'Fire Protection', 'Generator', 'Parking', 'Rooftop', 'Garden', 'Prayer Space', 'Children''s Playground', 'Swimming Pool', 'Walking Area'] else features end
where slug = 'maskanda-garden-city';
insert into public.project_gallery (project_id, path, alt, sort_order)
select p.id, g.path, g.alt, g.n from public.projects p, (values ('/images/maskanda-garden-city.webp', 'The full street facade of Maskanda Garden City', 0), ('/images/maskanda-garden-city-roofline.webp', 'Upper balconies and planted roofline of Maskanda Garden City', 1), ('/images/maskanda-garden-city-entrance.webp', 'The gated entrance and lower floors of Maskanda Garden City', 2)) as g (path, alt, n)
where p.slug = 'maskanda-garden-city' and not exists (select 1 from public.project_gallery where project_id = p.id);

-- Bonoful Tower
update public.projects set
  land_area = case when land_area is null or land_area = '12.49 decimals' then '12.49 Decimal' else land_area end,
  total_floors = case when total_floors is null then '16 Floors' else total_floors end,
  unit_size = case when unit_size is null then '1,360 sq ft' else unit_size end,
  specifications = case when specifications in ('[]'::jsonb, '[{"label":"Lifts","value":"2"},{"label":"Bedrooms","value":"3, including a master bedroom"},{"label":"Bathrooms","value":"3"},{"label":"Verandas","value":"2"},{"label":"Living space","value":"Living, dining and kitchen"}]'::jsonb) then '[{"label":"Developer","value":"Apon Niketon Holdings"},{"label":"Lifts","value":"2"},{"label":"Bedrooms","value":"3, including a master bedroom"},{"label":"Bathrooms","value":"3"},{"label":"Verandas","value":"2"},{"label":"Living space","value":"Living, dining and kitchen"}]'::jsonb else specifications end,
  drawing = coalesce(drawing, '{"path":"/drawings/bonoful-tower.pdf","size":9509159,"pages":[{"src":"/drawings/bonoful-tower/01.webp","w":1500,"h":1062,"title":"Cover sheet"},{"src":"/drawings/bonoful-tower/02.webp","w":1500,"h":1062,"title":"Ground floor plan"},{"src":"/drawings/bonoful-tower/03.webp","w":1500,"h":1062,"title":"Typical floor plan"},{"src":"/drawings/bonoful-tower/04.webp","w":1500,"h":1062,"title":"Typical floor furniture layout"},{"src":"/drawings/bonoful-tower/05.webp","w":1061,"h":1500,"title":"Front elevation"},{"src":"/drawings/bonoful-tower/06.webp","w":1061,"h":1500,"title":"East elevation"},{"src":"/drawings/bonoful-tower/07.webp","w":1061,"h":1500,"title":"South elevation"},{"src":"/drawings/bonoful-tower/08.webp","w":1061,"h":1500,"title":"North elevation"},{"src":"/drawings/bonoful-tower/09.webp","w":1061,"h":1500,"title":"Section A-A"},{"src":"/drawings/bonoful-tower/10.webp","w":1061,"h":1500,"title":"Section B-B and lift section"}]}'::jsonb)
where slug = 'bonoful-tower';
insert into public.project_gallery (project_id, path, alt, sort_order)
select p.id, g.path, g.alt, g.n from public.projects p, (values ('/images/bonoful-tower.webp', 'Bonoful Tower at night, seen from the street', 0), ('/images/bonoful-tower-facade.webp', 'Planted balconies and brickwork on the upper floors of Bonoful Tower', 1), ('/images/bonoful-tower-entrance.webp', 'The lit, landscaped entrance of Bonoful Tower', 2)) as g (path, alt, n)
where p.slug = 'bonoful-tower' and not exists (select 1 from public.project_gallery where project_id = p.id);

-- Maison One
update public.projects set
  commercial_floors = case when commercial_floors is null or commercial_floors = 'Ground–3rd Floor' then 'Ground Floor to 3rd Floor' else commercial_floors end,
  residential_floors = case when residential_floors is null or residential_floors = '4th–12th Floor (9 floors)' then '4th Floor to 12th Floor (9 floors)' else residential_floors end,
  drawing = coalesce(drawing, '{"path":"/drawings/maison-one.pdf","size":69483387,"pages":[{"src":"/drawings/maison-one/01.webp","w":1057,"h":1500,"title":"Cover"},{"src":"/drawings/maison-one/02.webp","w":1057,"h":1500,"title":"Location map"},{"src":"/drawings/maison-one/03.webp","w":1119,"h":1500,"title":"Front view"},{"src":"/drawings/maison-one/04.webp","w":1116,"h":1500,"title":"View from the street"},{"src":"/drawings/maison-one/05.webp","w":1120,"h":1500,"title":"Corner view at dusk"},{"src":"/drawings/maison-one/06.webp","w":1115,"h":1500,"title":"Aerial view"},{"src":"/drawings/maison-one/07.webp","w":1064,"h":1500,"title":"Balcony detail"},{"src":"/drawings/maison-one/08.webp","w":1113,"h":1500,"title":"Arrival view"},{"src":"/drawings/maison-one/09.webp","w":1051,"h":1500,"title":"Semi-basement plan"},{"src":"/drawings/maison-one/10.webp","w":1052,"h":1500,"title":"Ground floor plan"},{"src":"/drawings/maison-one/11.webp","w":1157,"h":1500,"title":"1st floor plan"},{"src":"/drawings/maison-one/12.webp","w":1041,"h":1500,"title":"Typical floor plan"},{"src":"/drawings/maison-one/13.webp","w":1152,"h":1500,"title":"Unit A"},{"src":"/drawings/maison-one/14.webp","w":1161,"h":1500,"title":"Unit B"},{"src":"/drawings/maison-one/15.webp","w":1160,"h":1500,"title":"Unit C"},{"src":"/drawings/maison-one/16.webp","w":1156,"h":1500,"title":"Unit D"},{"src":"/drawings/maison-one/17.webp","w":1118,"h":1500,"title":"Rooftop"},{"src":"/drawings/maison-one/18.webp","w":1052,"h":1500,"title":"Building information"},{"src":"/drawings/maison-one/19.webp","w":1500,"h":845,"title":"Exterior view"}]}'::jsonb)
where slug = 'maison-one';

-- questions settled by the approved details
update public.project_notes set is_resolved = true
where project_id in (select id from public.projects where slug in ('brahmaputra-arch-lake-view', 'maskanda-garden-city', 'bonoful-tower', 'maison-one'))
  and topic in ('Total floors: 16 or 17', 'Apartment size', 'Total units: 60 or 64', 'Main image and 20 floors', '390 apartments', 'Spelling of the name', 'Land area and total units', 'Address spelling', 'Total area of 8,640 sq ft', 'Asian City or Ashiyan City', 'Lifts, bedrooms and swimming pool', 'Semi-basement parking');

commit;
