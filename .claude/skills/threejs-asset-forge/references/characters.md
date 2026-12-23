# Players, humanoids, NPCs, modular equipment

## Shape design

Start with height and body ratios, center of mass, shoulder/hip width, arm and leg length, head size, width/depth of hands/feet. Derive all lengths from a style profile; set separate defaults for voxel, stylized heroic, creature-humanoid, chibi or realistic low-poly. Do not mix a realistic torso with random block limbs. Make a measured parts map: skull/jaw, neck, chest, waist/pelvis, upper/lower arms, wrists/hands, thighs/shins, feet, footwear. Clothing follows the body's volumes; jackets have collars, cuffs and overlaps, belts wrap the waist, trousers follow knees, boots have directional silhouettes. Give the nose/face a deliberate silhouette from profile, eyes/brows at consistent level; hair follows skull mass, use grouped locks or voxel patches rather than floating strips.

Create at least 2 silhouette options when the art is still undecided, or use the approved concept. For a voxel adventurer use broad torso/backpack shapes, angled shoulders, coordinated boots and gloves, face texture or recessed feature planes, limited chamfers. Separate hands from cuffs and feet from legs. A single accent on scarf, emblem, shoulder or pack can make it recognizable; no random color noise.

## Modular construction

Use a stable canonical rig (see rig-animation), body presets and palette families. Distinguish silhouette variants from simple material recolors. Make shared compatible equipment attachment sockets: hand_r, hand_l, back, head, belt; add name aliases only if existing project needs them. Fit equipment to hand size and pose, inspect attached from both sides and during locomotion. Place clothing over underlying geometry with small consistent offset, not overlapping coplanar surfaces. Preserve independent body variant controls; no shared mutable color state across NPCs.

Two good architecture choices:
- Rigid voxel/segmented: joint Object3D hierarchy; one parent pivot per anatomical joint; geometry local offset down the limb. Rigid parts need deliberate seams/coverage and clear joints; use this when style wants visible segmentation.
- Smooth/organic: one or a few SkinnedMesh instances, shared bind skeleton, weights normalized, stable bone names. Model body surface across joint region, avoid abrupt skinning; add rings around elbows/knees, weight blend neighboring bones. Armor can remain rigid child of bones. Joint topology and weight checks matter more than dense meshes.

## Character family

Use a seeded spec with ranges bounded by role: head/torso proportions, height, garment silhouette, hair/face, pack/accessories and palette. Keep roles readable independently of seed. Do not mutate the rig layout per cosmetic variant; derive meshes and joint positions from the same measurements, share clip semantics. If two bodies need distinct motion, use a remapped clip or separate locomotion params rather than pretending one size fits all.

Test bare rig, costume, held prop, actual third-person camera and if applicable first-person hands. Verify feet touch ground; shoulder/elbow bends preserve outline; hands are not floating outside attachments; no invisible or back-facing faces; idle/walk/run/jump/land/interact states transition without sudden stretching. If game only has first person, still supply full external character for multiplayer when requested.
