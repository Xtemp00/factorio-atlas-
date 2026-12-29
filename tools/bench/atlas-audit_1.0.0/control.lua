local text=require("tests")
local function at(s,x,y,t)
 local e=s.create_entity(t)
 if not e then error("failed building "..t.name.." at "..x.." "..y) end
 return e
end
script.on_init(function()
 local cfg=helpers.json_to_table(text)
 local side=game.forces.player
 for _,r in pairs(side.recipes) do r.enabled=true end
 local s=game.surfaces.nauvis
 s.request_to_generate_chunks({0,0},12)
 s.force_generate_chunk_requests()
 local bounds={{-128,-335},{128,335}}
 for _,e in pairs(s.find_entities(bounds)) do if e.valid and e.type~="character" then e.destroy() end end
 local tiles={}
 for x=-128,128 do for y=-335,335 do tiles[#tiles+1]={name="grass-1",position={x,y}} end end
 s.set_tiles(tiles,true)
 local inv=game.create_inventory(1)
 local stack=inv[1]
 local imports={}
 log("ATLAS "..helpers.table_to_json({furn=defines.inventory.furnace_modules,am=defines.inventory.assembling_machine_modules,silo=defines.inventory.rocket_silo_modules}))
 for id,code in pairs(cfg.extra) do
  stack.clear()
  local status=stack.import_stack(code)
  local info={status=status}
  if id:match("^rack") and status==0 then
    local objs=stack.get_blueprint_entities()
    info.entries=#objs
    local rec=objs[1]
    info.q=rec.quality
    info.items=rec.items
    info.recipe=rec.recipe
  end
  imports[id]=info
 end
 helpers.write_file('bp-results.json',helpers.table_to_json(imports))
 storage.tests={}
 for j,v in ipairs(cfg.tests) do
  stack.clear()
  local status=stack.import_stack(v.code)
  if status~=0 then error("import "..v.id.." "..status) end
  local t={id=v.id,prod=v.output[1],products={},entries={},count=0,devices={}}
  local px,py=-75,15*j-307
  if j==1 then py=py-4 end
  local function pos(x,y)return {px+x,py+y}end
  local function obj(x,y,name,dir)
   local settings={name=name,force=side,position=pos(x,y),direction=dir or 0,create_build_effect_smoke=false}
   if not s.can_place_entity(settings) then error("Bad position "..v.id.." "..name.." "..x.." "..y) end
   return at(s,x,y,settings)
  end
  for _,o in ipairs(stack.get_blueprint_entities()) do
   local e=obj(o.position.x,o.position.y,o.name,o.direction)
   if o.recipe then e.set_recipe(o.recipe) end
   if e.type=="assembling-machine" or e.type=="furnace" then table.insert(t.devices,e) end
  end
  if t.id=="vapeur" then
   t.water=s.find_entity("pipe",pos(1.5,11.5))
   t.coal=s.find_entity("wooden-chest",pos(3.5,13.5))
   t.coal.insert{name="coal",count=795}
   t.coalstart=t.coal.get_item_count("coal")
   local load=obj(7,7,"electric-energy-interface")
   load.electric_buffer_size=100000000
   load.power_production=0
   load.power_usage=3000000/60
   t.load=load
   t.devices=s.find_entities_filtered{type="generator",area={pos(0,0),pos(6,11)}}
  else
   local p=obj(2,7,"electric-energy-interface")
   p.electric_buffer_size=100000000
   p.power_usage=0
   p.power_production=20000000/60
   for _,inlet in pairs(v.inputs) do
    local h=s.find_entity("transport-belt",pos(inlet[2]+0.5,inlet[3]+0.5))
    if not h then error("bad inlet "..v.id) end
    for lane=1,2 do table.insert(t.entries,{line=h.get_transport_line(lane),name=inlet[1]}) end
   end
   local exit=s.find_entity("transport-belt",pos(v.output[2]+0.5,v.output[3]+0.5))
   if not exit then error("no exit "..v.id) end
   t.ends={exit.get_transport_line(1),exit.get_transport_line(2)}
  end
  table.insert(storage.tests,t)
 end
 inv.destroy()
 log("ATLAS "..#storage.tests.." built")
end)
script.on_event(defines.events.on_tick,function(event)
 local tick=event.tick
 for _,v in ipairs(storage.tests) do
  if v.water then
   if tick%60==0 then v.water.insert_fluid{name="water",amount=100} end
   if tick>10800 then v.count=v.count+v.load.energy/1000000;v.load.energy=0 end
  else
   if tick%4==0 then
    for _,z in pairs(v.entries)do z.line.insert_at_back{name=z.name,count=1} end
    for _,z in pairs(v.ends)do
     local n=z.remove_item{name=v.prod,count=50}
     if tick>10800 then v.count=v.count+n end
    end
   end
  end
 end
 if tick==10800 or tick==28800 or tick==82800 then
  local out={}
  for _,v in ipairs(storage.tests)do
   local acts={}
   for _,e in ipairs(v.devices)do table.insert(acts,{status=e.status,q=v.water and e.energy or e.products_finished}) end
   out[v.id]={count=v.count,states=acts,coal=v.water and (v.coalstart-v.coal.get_item_count("coal")) or nil}
  end
  helpers.write_file("lines-"..tick..".json",helpers.table_to_json(out))
  log("ATLAS output "..tick)
 end
end)
