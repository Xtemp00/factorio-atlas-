script.on_init(function()
 local s=game.surfaces.nauvis
 local conf=s.map_gen_settings
 s.request_to_generate_chunks({0,0},12)
 s.force_generate_chunk_requests()
 local data={settings=conf,entities={},water={}}
 for _,e in pairs(s.find_entities_filtered{area={{-384,-384},{384,384}},type={"tree","simple-entity","resource","unit-spawner","turret","cliff"}}) do
  table.insert(data.entities,{e.type=="resource" and e.name or e.type,e.position.x,e.position.y,e.type=="resource" and e.amount or 0})
 end
 for _,e in pairs(s.find_tiles_filtered{area={{-384,-384},{384,384}},collision_mask="water_tile"}) do table.insert(data.water,{e.position.x,e.position.y}) end
 helpers.write_file("scan"..conf.seed..".json",helpers.table_to_json(data))
 log("Atlas "..conf.seed.." objects "..#data.entities.." water "..#data.water)
end)
