# Tools, equipment, props, resources, environment details

Design around use in a virtual game: identify primary function, hand size, held orientation, silhouette at inventory and gameplay distances, and materials. Start with a mesh hierarchy and origin for spawn/interaction, a distinct grip/pivot for held tools, and optional attachment or display markers. Use the same world scale in UI icon preview, ground drop and held view. Gameplay IDs, hit logic and stats are separate from model code.

- Pickaxe, shovel, hoe and harvesting tools: recognizable head silhouette, taper, socket/junction and grip; use angular extruded profiles for stone/metal and elongated shaped handle. Inspect where player hands meet the handle. Cosmetic tiers share a coherent silhouette but change material quality and purposeful ornaments, not indiscriminate size or glow.
- Lantern, backpack, crate, bed, workbench: form follows construction. Thick borders around cavities, distinct frame and functional panels, hinge/pivot when it matters, meaningful signs of use, no decorative clutter occluding interaction.
- Resource drops and food: recognizable colored lobes/clusters, broad material distinctions and asymmetry within palette. Keep size/readability consistent with icon.
- Modular crafting: one factory per asset family, with material profiles, tier and seed passed in; keep metadata separate. Cache common handle/head geometry and atlas slots. Use geometry variation only when silhouette or interaction demands it.
- For held items, attach to canonical hand socket in local coordinates with known forward and up; test left/right, idle, moving, tool-use, stow and equip. Align world-space prop preview to gameplay rotation without modifying collision rules. Do not approximate grip by guessing offset in camera coordinates.

A 2D inventory icon may come from rendering the actual model with transparent background, consistent orthographic angle, neutral lighting and readable silhouette; maintain padding, use current icon UI conventions and compare thumbnails in the inventory grid. Preserve existing earned items and the icon mapping. Model render evidence should include front, profile, rotated view, target distance and held/placed preview.

Avoid modeling real-world weapon internals or real-world actionable engineering; this reference concerns fictional game art and virtual tools.
