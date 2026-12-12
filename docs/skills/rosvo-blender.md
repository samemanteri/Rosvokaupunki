---
name: rosvo-blender
description: Rosvokaupunki • use Blender MCP or isolated Blender 5.3 CLI for authored
  meshes, character rig and GLB export.
---

Inspect src/actors.js and art/actor.py first. Only actor.glb drives the people. Vehicles are currently procedural in vehicle(). Old player/ped/car GLBs are retained for compatibility. Avoid editing unused files by mistake.
For a live session select Blender in Studio MCP. Use the actual offered tool schema. Call get_objects_summary, then get_object_detail_summary if needed. Inspect a 3D view with get_screenshot_of_area_as_image. Only run scoped bpy snippets via execute_blender_code. Never open a socket, clear the scene, overwrite the user's open file or grant new permissions. If MCP is absent, use an isolated background task for standalone builds.
To regenerate the rig after backing up, use the project root and run Blender with --background --factory-startup --python-exit-code 1 --python art/actor.py. The installed binary is C:\Program Files\Blender Foundation\Blender 5.3\blender.exe. In PowerShell invoke a quoted executable path with &. The script writes art/actor.glb only. Do not execute it interactively. Use a separate script for props.
The script converts (x,y,z) to Blender (x,-z,y). Export Y up, metres, forward −Z. Preserve vertex COLOR_0, lowercase hips, chest, head and paired l/r Arm, Elbow, Leg, Knee, Foot nodes. Check pivots and geometry centres. If lengths change update pose() segment lengths too. Preview the staged export before copying it into assets/actor.glb. Run .\factory.cmd pack actor and .\factory.cmd all. Check feet, knees, arms and ground contact from side and rear. New models require an explicit runtime consumer.
