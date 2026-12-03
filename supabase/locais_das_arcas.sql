-- Importa as localizações confirmadas nas arcas Natural e Frio.
-- Requer a migração de localizações da garrafeira. Pode ser executado novamente.
do $import_arcas$
declare
  item record;
  matches text[];
  wine_id text;
begin
  for item in
    select * from jsonb_to_recordset($inventario$
[
{"name":"Fiúza — Ikon Touriga Nacional","category":"tinto","region":"Ribatejo","volume":750,"vintage":2020,"review":false,"insert_key":null,"locations":[{"area":"fridge","shelf":"Arca 1","position":"Prateleira 1","quantity":1,"vintage":2020}]},
{"name":"HO — Reserva","category":"tinto","region":"Douro","volume":750,"vintage":2017,"review":false,"insert_key":null,"locations":[{"area":"fridge","shelf":"Arca 1","position":"Prateleira 1","quantity":1,"vintage":2017,"label":"Horta Osório Reserva"}]},
{"name":"Cantando","category":"tinto","region":"Alentejo","volume":750,"vintage":null,"review":false,"insert_key":null,"locations":[{"area":"fridge","shelf":"Arca 1","position":"Prateleira 1","quantity":1,"vintage":2020,"label":"Herdade da Figueirinha — Cantando"}]},
{"name":"Quinta do Arcossó — Grande Reserva","category":"tinto","region":"Trás-Os-Montes","volume":750,"vintage":2020,"review":false,"insert_key":null,"locations":[{"area":"fridge","shelf":"Arca 1","position":"Prateleira 1","quantity":1,"vintage":2020}]},
{"name":"Parapente — Vinhas Velhas","category":"tinto","region":"Trás-Os-Montes","volume":750,"vintage":2021,"review":false,"insert_key":null,"locations":[{"area":"fridge","shelf":"Arca 1","position":"Prateleira 1","quantity":1,"vintage":2021}]},
{"name":"Fiúza — Marquês de Alvito","category":"tinto","region":"Ribatejo","volume":750,"vintage":2017,"review":false,"insert_key":null,"locations":[{"area":"fridge","shelf":"Arca 1","position":"Prateleira 1","quantity":1,"vintage":2017}]},
{"name":"Fiúza — Reserva Alicante Bouschet","category":"tinto","region":"Ribatejo","volume":750,"vintage":2022,"review":false,"insert_key":null,"locations":[{"area":"fridge","shelf":"Arca 1","position":"Prateleira 1","quantity":1,"vintage":2022,"label":"Reserva Premium Alicante Bouschet"}]},
{"name":"Trindade","category":"tinto","region":"Alentejo","volume":750,"vintage":2022,"review":false,"insert_key":null,"locations":[{"area":"fridge","shelf":"Arca 1","position":"Prateleira 2","quantity":2,"vintage":null,"label":"Trindades Tinto"}]},
{"name":"Indigente — Touriga Nacional","category":"tinto","region":"Beira Interior","volume":750,"vintage":2021,"review":false,"insert_key":null,"locations":[{"area":"fridge","shelf":"Arca 1","position":"Prateleira 2","quantity":2,"vintage":2021,"label":"INDIEgente Touriga Nacional"}]},
{"name":"Quinta do Casal Branco — Touriga Nacional","category":"tinto","region":"Ribatejo","volume":750,"vintage":2020,"review":false,"insert_key":null,"locations":[{"area":"fridge","shelf":"Arca 1","position":"Prateleira 2","quantity":2,"vintage":2020}]},
{"name":"Titã — Vale dos Mil","category":"tinto","region":"Douro","volume":750,"vintage":null,"review":true,"insert_key":"arca-titan","locations":[{"area":"fridge","shelf":"Arca 1","position":"Prateleira 2","quantity":2,"vintage":null,"label":"Titan Vale dos Mil Tinto"}]},
{"name":"Casa Cadaval — Reserva","category":"tinto","region":"Ribatejo","volume":750,"vintage":null,"review":false,"insert_key":null,"locations":[{"area":"fridge","shelf":"Arca 1","position":"Prateleira 2","quantity":2,"vintage":null}]},
{"name":"Casa Cadaval — Colheita","category":"tinto","region":"Ribatejo","volume":750,"vintage":null,"review":false,"insert_key":null,"locations":[{"area":"fridge","shelf":"Arca 1","position":"Prateleira 2","quantity":2,"vintage":null}]},
{"name":"Quinta do Paral — Colheita","category":"tinto","region":"Alentejo","volume":750,"vintage":null,"review":false,"insert_key":null,"locations":[{"area":"fridge","shelf":"Arca 1","position":"Prateleira 2","quantity":2,"vintage":2023,"label":"Quinta do Paral Tinto"}]},
{"name":"Ballet","category":"por_confirmar","region":"Sem região","volume":750,"vintage":2023,"review":true,"insert_key":"arca-ballet","locations":[{"area":"fridge","shelf":"Arca 1","position":"Prateleira 2","quantity":1,"vintage":2023},{"area":"fridge","shelf":"Arca 1","position":"Prateleira 3","quantity":1,"vintage":2023}]},
{"name":"Quinta do Pessegueiro — Reserva","category":"tinto","region":"Douro","volume":750,"vintage":null,"review":false,"insert_key":null,"locations":[{"area":"fridge","shelf":"Arca 1","position":"Prateleira 3","quantity":2,"vintage":2021}]},
{"name":"Fiúza — Merlot","category":"tinto","region":"Ribatejo","volume":750,"vintage":2022,"review":false,"insert_key":null,"locations":[{"area":"fridge","shelf":"Arca 1","position":"Prateleira 3","quantity":2,"vintage":2022}]},
{"name":"Lobo de Vasconcelos — Reserva","category":"tinto","region":"Alentejo","volume":750,"vintage":null,"review":false,"insert_key":null,"locations":[{"area":"fridge","shelf":"Arca 1","position":"Prateleira 3","quantity":2,"vintage":2019,"label":"LV Reserva Tinto"}]},
{"name":"Badula — Tinto","category":"tinto","region":"Alentejo","volume":750,"vintage":null,"review":false,"insert_key":null,"locations":[{"area":"fridge","shelf":"Arca 1","position":"Prateleira 3","quantity":2,"vintage":2020,"label":"Badula Colheita Selecionada"}]},
{"name":"Quinta do Casal Branco — Falcoaria Clássico","category":"tinto","region":"Ribatejo","volume":750,"vintage":2022,"review":false,"insert_key":null,"locations":[{"area":"fridge","shelf":"Arca 1","position":"Prateleira 3","quantity":2,"vintage":2022}]},
{"name":"Quinta da Badula — Grande Reserva","category":"tinto","region":"Tejo","volume":750,"vintage":2015,"review":false,"insert_key":null,"locations":[{"area":"fridge","shelf":"Arca 1","position":"Prateleira 3","quantity":2,"vintage":2015}]},
{"name":"Parapente — Vinhas Velhas — 1,5 L","category":"branco","region":"Trás-os-Montes","volume":1500,"vintage":2021,"review":false,"insert_key":"arca-parapente","locations":[{"area":"fridge","shelf":"Arca 2","position":"Prateleira 1","quantity":1,"vintage":2021,"label":"Parapente Branco"}]},
{"name":"Somnium — Granito — 1,5 L","category":"branco","region":"Douro","volume":1500,"vintage":2019,"review":false,"insert_key":"arca-somnium","locations":[{"area":"fridge","shelf":"Arca 2","position":"Prateleira 1","quantity":1,"vintage":2019}]},
{"name":"Casa dos Miguéis — Três Vindimas — 1,5 L","category":"branco","region":"Douro","volume":1500,"vintage":null,"review":false,"insert_key":"arca-migueis","locations":[{"area":"fridge","shelf":"Arca 2","position":"Prateleira 1","quantity":1,"vintage":null,"label":"Casa dos Migueis 3 Vindimas Branco"}]},
{"name":"Lobo de Vasconcellos — Touriga Nacional","category":"rose","region":"Alentejo","volume":1500,"vintage":2025,"review":false,"insert_key":null,"locations":[{"area":"fridge","shelf":"Arca 2","position":"Prateleira 1","quantity":1,"vintage":2025,"label":"LV Rosé"}]},
{"name":"Vales do Marão","category":"rose","region":"Douro","volume":750,"vintage":2021,"review":false,"insert_key":null,"locations":[{"area":"fridge","shelf":"Arca 2","position":"Prateleira 2","quantity":2,"vintage":2021}]},
{"name":"Titã — Reserva","category":"rose","region":"Douro","volume":750,"vintage":null,"review":false,"insert_key":null,"locations":[{"area":"fridge","shelf":"Arca 2","position":"Prateleira 2","quantity":2,"vintage":2025,"label":"Titan of Douro Reserva Rosé"}]},
{"name":"Herdade da Comporta — Rosé","category":"rose","region":"Alentejo","volume":750,"vintage":null,"review":false,"insert_key":null,"locations":[{"area":"fridge","shelf":"Arca 2","position":"Prateleira 2","quantity":2,"vintage":2024,"label":"Herdade da Comporta Micro Terroir Rosé"}]},
{"name":"Chícharo","category":"rose","region":"Ribatejo","volume":750,"vintage":null,"review":false,"insert_key":null,"locations":[{"area":"fridge","shelf":"Arca 2","position":"Prateleira 2","quantity":2,"vintage":2022}]},
{"name":"Quinta de Arcosso — Grande Reserva Pinot Noir","category":"rose","region":"Trás-Os-Montes","volume":750,"vintage":null,"review":false,"insert_key":null,"locations":[{"area":"fridge","shelf":"Arca 2","position":"Prateleira 3","quantity":2,"vintage":2023,"label":"Quinta de Arcossó Pinot Noir Rosé"}]},
{"name":"Titã — Vale dos Mil","category":"rose","region":"Douro","volume":750,"vintage":null,"review":false,"insert_key":null,"locations":[{"area":"fridge","shelf":"Arca 2","position":"Prateleira 3","quantity":2,"vintage":2022,"label":"Titan of Douro Vale dos Mil Single Vineyard Rosé"}]},
{"name":"Almeida Garrett — Pet Nat Rosé","category":"espumante","region":"Beira Interior","volume":750,"vintage":null,"review":false,"insert_key":null,"locations":[{"area":"fridge","shelf":"Arca 2","position":"Prateleira 3","quantity":2,"vintage":2024,"label":"Almeida Garrett Pét-Nat Rosé"}]},
{"name":"Daemon (produtor a confirmar)","category":"branco","region":"Dão","volume":750,"vintage":2024,"review":false,"insert_key":null,"locations":[{"area":"fridge","shelf":"Arca 2","position":"Prateleira 4","quantity":2,"vintage":2024,"label":"Titan of Távora-Varosa Daemon Branco"}]},
{"name":"INDIEgente — Síria","category":"branco","region":"Beira Interior","volume":750,"vintage":2024,"review":false,"insert_key":"arca-indigente","locations":[{"area":"fridge","shelf":"Arca 2","position":"Prateleira 4","quantity":2,"vintage":2024}]},
{"name":"Quinta da Alorna — Colheita Tardia","category":"sobremesa","region":"Ribatejo","volume":750,"vintage":null,"review":false,"insert_key":null,"locations":[{"area":"fridge","shelf":"Arca 2","position":"Prateleira 4","quantity":2,"vintage":2019,"label":"Quinta da Alorna Colheita Tardia Fernão Pires"}]},
{"name":"Rui Reguinga — Talisca","category":"branco","region":"Ribatejo","volume":750,"vintage":null,"review":false,"insert_key":null,"locations":[{"area":"fridge","shelf":"Arca 2","position":"Prateleira 4","quantity":2,"vintage":2022}]},
{"name":"Almeida Garrett — Folhas Caídas Chardonnay Reserva","category":"branco","region":"Beira Interior","volume":750,"vintage":2020,"review":false,"insert_key":null,"locations":[{"area":"fridge","shelf":"Arca 2","position":"Prateleira 4","quantity":2,"vintage":null,"note":"Rótulo laranja"}]},
{"name":"Lobo de Vasconcelos — Branco Regional Alentejano","category":"branco","region":"Alentejo","volume":750,"vintage":null,"review":false,"insert_key":null,"locations":[{"area":"fridge","shelf":"Arca 2","position":"Prateleira 5","quantity":2,"vintage":2025,"label":"Lobo de Vasconcellos LV Branco"},{"area":"fridge","shelf":"Arca 2","position":"Prateleira 7","quantity":1,"vintage":2025,"label":"Lobo de Vasconcellos LV Branco"}]},
{"name":"Fora de Estrada — Granítico","category":"branco","region":"Dão","volume":750,"vintage":2020,"review":false,"insert_key":null,"locations":[{"area":"fridge","shelf":"Arca 2","position":"Prateleira 5","quantity":2,"vintage":null}]},
{"name":"Quinta da Ribeirinha — Vale de Lobos Reserva","category":"branco","region":"Ribatejo","volume":750,"vintage":2012,"review":false,"insert_key":null,"locations":[{"area":"fridge","shelf":"Arca 2","position":"Prateleira 5","quantity":2,"vintage":null},{"area":"fridge","shelf":"Arca 2","position":"Prateleira 7","quantity":1,"vintage":null}]},
{"name":"Trindade","category":"branco","region":"Alentejo","volume":750,"vintage":2023,"review":false,"insert_key":null,"locations":[{"area":"fridge","shelf":"Arca 2","position":"Prateleira 5","quantity":2,"vintage":null,"label":"Trindades Branco"}]},
{"name":"Lagoalva — Arinto & Chardonnay Reserva","category":"branco","region":"Ribatejo","volume":750,"vintage":null,"review":false,"insert_key":null,"locations":[{"area":"fridge","shelf":"Arca 2","position":"Prateleira 5","quantity":2,"vintage":2025}]},
{"name":"Casa Albuquerque — Encruzado","category":"branco","region":"Dão","volume":750,"vintage":2023,"review":false,"insert_key":null,"locations":[{"area":"fridge","shelf":"Arca 2","position":"Prateleira 6","quantity":2,"vintage":2023}]},
{"name":"Quinta do Casal Branco — Falcoaria Fernão Pires Vinhas Velhas","category":"branco","region":"Ribatejo","volume":750,"vintage":null,"review":false,"insert_key":null,"locations":[{"area":"fridge","shelf":"Arca 2","position":"Prateleira 6","quantity":2,"vintage":2022}]},
{"name":"Quinta do Pessegueiro — Vinha da Afurada","category":"branco","region":"Douro","volume":750,"vintage":2023,"review":false,"insert_key":null,"locations":[{"area":"fridge","shelf":"Arca 2","position":"Prateleira 6","quantity":2,"vintage":2023}]},
{"name":"Almeida Garrett — Exilado Grande Reserva Bruto Natural","category":"espumante","region":"Beira Interior","volume":750,"vintage":2014,"review":false,"insert_key":null,"locations":[{"area":"fridge","shelf":"Arca 2","position":"Prateleira 6","quantity":2,"vintage":2014}]},
{"name":"Quinta da Alorna — Marquesa da Alorna Grande Reserva","category":"branco","region":"Ribatejo","volume":750,"vintage":null,"review":false,"insert_key":null,"locations":[{"area":"fridge","shelf":"Arca 2","position":"Prateleira 6","quantity":2,"vintage":2022}]},
{"name":"Quinta da Pedragosa","category":"branco","region":"Algarve","volume":750,"vintage":2023,"review":false,"insert_key":null,"locations":[{"area":"fridge","shelf":"Arca 2","position":"Prateleira 6","quantity":2,"vintage":2025,"label":"Pedragosa Family Estate Branco"}]},
{"name":"Quinta da Alorna — Sauvignon Blanc","category":"branco","region":"Ribatejo","volume":750,"vintage":null,"review":false,"insert_key":null,"locations":[{"area":"fridge","shelf":"Arca 2","position":"Prateleira 6","quantity":2,"vintage":2024}]},
{"name":"Lobo de Vasconcellos — Reserva","category":"branco","region":"Alentejo","volume":750,"vintage":2021,"review":false,"insert_key":"arca-lvreserva","locations":[{"area":"fridge","shelf":"Arca 2","position":"Prateleira 7","quantity":1,"vintage":2021,"label":"LV Reserva Branco"}]},
{"name":"Rocim — O Estrangeiro","category":"branco","region":"Dão","volume":750,"vintage":2023,"review":false,"insert_key":null,"locations":[{"area":"fridge","shelf":"Arca 2","position":"Prateleira 7","quantity":1,"vintage":2023}]},
{"name":"Rocim — Olho do Mocho Reserva","category":"branco","region":"Alentejo","volume":750,"vintage":2023,"review":false,"insert_key":null,"locations":[{"area":"fridge","shelf":"Arca 2","position":"Prateleira 7","quantity":1,"vintage":2023,"label":"Olho de Mocho Single Vineyard Reserva Branco"}]},
{"name":"Van Zellers & Co. — VZ","category":"branco","region":"Douro","volume":750,"vintage":2024,"review":false,"insert_key":"arca-vz","locations":[{"area":"fridge","shelf":"Arca 2","position":"Prateleira 7","quantity":1,"vintage":2024,"label":"VZ Douro Branco"}]},
{"name":"Terrenus — Vinha da Ammaia Amphorae","category":"branco","region":"Alentejo","volume":750,"vintage":2022,"review":false,"insert_key":null,"locations":[{"area":"fridge","shelf":"Arca 2","position":"Prateleira 7","quantity":1,"vintage":2022,"label":"Terrenus Vinha da Ammaia Vinho de Talha Branco"}]},
{"name":"Vale de Lobos — Espumante Branco Brut","category":"espumante","region":"Ribatejo","volume":750,"vintage":null,"review":false,"insert_key":null,"locations":[{"area":"fridge","shelf":"Arca 2","position":"Prateleira 7","quantity":1,"vintage":2018,"label":"Vale de Lobos Grande Reserva Espumante Branco Bruto"}]},
{"name":"Quinta do Paral — Reserva","category":"branco","region":"Alentejo","volume":750,"vintage":2021,"review":false,"insert_key":null,"locations":[{"area":"fridge","shelf":"Arca 2","position":"Prateleira 7","quantity":2,"vintage":2021}]},
{"name":"Quinta de Arcossó — Grande Reserva","category":"branco","region":"Trás-Os-Montes","volume":750,"vintage":2021,"review":false,"insert_key":null,"locations":[{"area":"fridge","shelf":"Arca 2","position":"Prateleira 7","quantity":1,"vintage":2021}]},
{"name":"Luís Pato — Vinhas Velhas","category":"branco","region":"Bairrada","volume":750,"vintage":2023,"review":false,"insert_key":null,"locations":[{"area":"fridge","shelf":"Arca 2","position":"Prateleira 7","quantity":1,"vintage":2023}]},
{"name":"Vales do Marão — Vinha do Marco","category":"branco","region":"Douro","volume":750,"vintage":2021,"review":false,"insert_key":null,"locations":[{"area":"fridge","shelf":"Arca 2","position":"Prateleira 7","quantity":1,"vintage":2021}]},
{"name":"Quinta Vale d’Aldeia — Grande Reserva","category":"branco","region":"Douro","volume":750,"vintage":2020,"review":false,"insert_key":null,"locations":[{"area":"fridge","shelf":"Arca 2","position":"Prateleira 7","quantity":1,"vintage":2022}]}
]
$inventario$::jsonb) as input(
      name text, category text, region text, volume integer, vintage integer,
      review boolean, insert_key text, locations jsonb
    )
    order by name, category, volume, vintage
  loop
    select array_agg(w.id) into matches
    from public.wines w
    where w.name = item.name
      and w.category = item.category
      and w.volume_ml = item.volume
      and w.vintage_on_menu is not distinct from item.vintage
      and not w.archived;

    if coalesce(cardinality(matches), 0) > 1 then
      raise exception 'Mais de uma ficha corresponde a % (% ml, %).', item.name, item.volume, item.vintage;
    end if;

    wine_id := matches[1];
    if wine_id is null then
      if item.insert_key is null then
        raise exception 'Ficha existente em falta: % (% ml, %).', item.name, item.volume, item.vintage;
      end if;
      insert into public.wines (
        id, name, category, region, volume_ml, vintage_on_menu, menu, catalog_review, cellar_locations
      )
      values (
        item.insert_key, item.name, item.category, item.region, item.volume,
        item.vintage, false, item.review, item.locations
      )
      on conflict (id) do nothing
      returning id into wine_id;

      if wine_id is null then
        raise exception 'Identificador já usado para outra ficha: %.', item.insert_key;
      end if;
    else
      -- Preserva as coordenadas da garrafeira e as restantes localizações.
      perform 1 from public.wines where id = wine_id for update;
      update public.wines w
      set cellar_locations = merged.locations, updated_at = now()
      from (
        select coalesce(jsonb_agg(existing.location order by existing.ordinality), '[]'::jsonb)
          || item.locations as locations
        from public.wines current_wine
        cross join lateral jsonb_array_elements(current_wine.cellar_locations)
          with ordinality as existing(location, ordinality)
        where current_wine.id = wine_id
          and not exists (
            select 1
            from jsonb_array_elements(item.locations) imported(location)
            where imported.location->>'area' = existing.location->>'area'
              and imported.location->>'shelf' = existing.location->>'shelf'
              and imported.location->>'position' = existing.location->>'position'
          )
      ) merged
      where w.id = wine_id and w.cellar_locations is distinct from merged.locations;
    end if;
  end loop;
end
$import_arcas$;
