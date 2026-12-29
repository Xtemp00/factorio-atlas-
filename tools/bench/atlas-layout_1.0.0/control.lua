local text=require("tests")
local function place(n)
 local cfg=helpers.json_to_table(text)
 local side=game.forces.player
 local s=game.surfaces.nauvis
 local inv=game.create_inventory(1)
 local stack=inv[1]
 if stack.import_stack(cfg.book)~=0 then error("book") end
 local page=stack.get_inventory(defines.inventory.item_main)[n]
 assert(page.blueprint_absolute_snapping and page.blueprint_snap_to_grid.x==256 and page.blueprint_snap_to_grid.y==256)
 local bookobjs=page.get_blueprint_entities()
 local exported=helpers.json_to_table(helpers.decode_string(string.sub(page.export_stack(),2)))
 assert(defines.wire_connector_id.pole_copper==5)
 local nw=exported.blueprint.wires or {}
 log("wire count "..#nw)
 helpers.write_file("layout-copper"..n..".json",helpers.table_to_json(nw))
 stack.clear()
 if stack.import_stack(cfg.codes[n])~=0 then error("import "..n)end
 local objs=stack.get_blueprint_entities()
 assert(stack.blueprint_absolute_snapping and #bookobjs==#objs)
 for j,o in ipairs(objs) do
  local t=bookobjs[j]
  assert(t.name==o.name and t.position.x==o.position.x and t.position.y==o.position.y and t.direction==o.direction)
 end
 local obstacles={}
 for i,o in ipairs(objs) do
  local t={name=o.name,position=o.position, direction=o.direction or 0,force=side,create_build_effect_smoke=false}
  local x,y=o.position.x,o.position.y
  if i<=#storage.objects then
    local prev=storage.objects[i]
    if prev.name~=t.name or prev.position.x~=x or prev.position.y~=y then error("moved "..i) end
  else
   if o.type then t.type=o.type end
   if not s.can_place_entity(t) then
    for _,obj in pairs(s.find_entities_filtered{position={x,y},radius=3.5,type={"tree","simple-entity"}}) do
     table.insert(obstacles,{obj.position.x,obj.position.y,obj.type})
     obj.destroy()
    end
    if not s.can_place_entity(t) then
     for _,di in ipairs({0,4,8,12}) do t.direction=di;if s.can_place_entity(t) then log("OK dir "..di)end end
     error("Bad position "..n.." "..o.name.." "..x.." "..y.." "..(o.direction or 0))
    end
   end
   local e=s.create_entity(t)
   if not e then error("cannot build "..i)end
   if e.type=="underground-belt" and e.belt_to_ground_type~=o.type then error("type mismatch")end
   storage.objects[i]=e
   if e.name=="wooden-chest" then
     local bag=e.get_inventory(defines.inventory.chest)
     if o.bar then bag.set_bar(o.bar+1) end
     if x<73 and x~=34.5 then e.insert{name="coal",count=150} end
   end
  end
 end
 inv.destroy()
 local links={}
 local bad={}
 for j,e in ipairs(storage.objects) do
  if (e.name=="electric-mining-drill" or e.name=="inserter" or e.type=="lab") and not e.is_connected_to_electric_network() then table.insert(bad,{j,e.position.x,e.position.y}) end
  if e.type=="electric-pole" then
   local c=e.get_wire_connector(defines.wire_connector_id.pole_copper,false)
   if c then for _,con in pairs(c.connections) do local p=con.target.owner.position;if e.position.x<p.x or (e.position.x==p.x and e.position.y<p.y) then table.insert(links,{e.position.x,e.position.y,p.x,p.y}) end end end
  end
 end
 log("ATLAS "..n.." total "..#storage.objects.." obstacles "..#obstacles.." bad "..helpers.table_to_json(bad))
 helpers.write_file("layout-"..n..".json",helpers.table_to_json({links=links,obstacles=obstacles,bad=bad}))
end
script.on_init(function()
 local s=game.surfaces.nauvis
 s.request_to_generate_chunks({64,32},5)
 s.force_generate_chunk_requests()
 storage.objects={}
 for i=1,4 do place(i) end
end)
local function report(tick)
 local ch={} local bad={} local smelt={} local fuels={} local prod={0,0,0} local plates={0,0,0}
 for i,e in ipairs(storage.objects)do
  local x,y=e.position.x,e.position.y
  local id=(y<50 and 1 or y<69 and 2 or 3)
  if e.type=="furnace" then
   table.insert(smelt,{i,e.products_finished,e.status,e.energy})
   prod[id]=prod[id]+e.products_finished
  elseif e.type=="container" then
   if x>73 then plates[id]=plates[id]+e.get_inventory(defines.inventory.chest).get_item_count() else table.insert(fuels,e.get_item_count("coal")) end
  end
  if e.status==defines.entity_status.no_power or e.status==defines.entity_status.low_power or e.status==defines.entity_status.no_fuel then table.insert(bad,{i,x,y,e.status}) end
 end
 log("ATLAS t"..tick.." prod "..helpers.table_to_json(prod).." chests "..helpers.table_to_json(plates).." fuels "..helpers.table_to_json(fuels).." bad "..#bad)
 helpers.write_file("layout-t"..tick..".json",helpers.table_to_json({bad=bad,smelt=smelt,prod=prod,chests=plates,fuels=fuels}))
end
script.on_event(defines.events.on_tick,function(event)
 local t=event.tick
 if t%3600==0 or t==1 then report(t) end
 if t==32400 then
  for _,e in ipairs(storage.objects) do
    if e.type=="container" and e.position.x<73 then e.insert{name="coal",count=150}end
  end
  place(5)
 end
 if t==57600 then place(6) end
end)
