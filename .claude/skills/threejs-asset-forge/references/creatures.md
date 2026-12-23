# Mobs, animals, monsters and non-humanoid rigs

## Design the anatomy family first

Describe behavior/role and biome, then silhouette and motion identity. Build different body plans, not recolored humanoids. Quadruped: pelvis/chest/neck/skull, spine, shoulder and hip offsets, four legs with species-appropriate lengths and foot shapes, secondary ears/tail. Birds: body, neck, head, wings with multiple named pivots, tail and feet. Insects: thorax/abdomen, segment joints, repeated leg pairs with distinct front/mid/rear trajectories. Serpents: linked spine and taper/radius profile. Floating mobs: clear body and orientation cue, fins or orbiting masses with independent pivots. Fantasy mobs: choose anatomy and functional structures first; distinctive silhouettes from exoskeleton, asymmetry or growths, not a pile of unrelated spikes.

## Model methods

- Voxel fauna: stepped angular head/muzzle, neck and body profiles with species-specific ratios; layered fur/feathers as sparse silhouette fragments; not a rectangular dog with arbitrary feet.
- Smooth low-poly fauna: loft cross-sections, fused organic shapes, simplified SDF/implicit surface for larger continuous volumes. Build enough geometry at bends, keep eye/mouth/ear/mane details readable and restrained. Use body-local material regions, seeded coat patterns and values that agree with habitat.
- Skeleton first for multi-legged models: explicit joint graph in rest pose, symmetry and named pivots, mesh volumes attached from the same anatomical measurements. Store ground reference and body dimensions.
- Wings, tails and antennae should have segmented control, decreasing amplitude outward, plausible bend ranges, and deterministic loop phase. Do not generate a separate geometry every animation frame.

## Motion identity

Define distinct idle, locomotion, action, reaction, death/despawn where game needs them. Quadrupeds: select gait and timing per species; left/right diagonal phases for trot, slower walk footfall order; scale stride to entity speed and clip duration. Use foot-ground samples and simple two-bone IK only if environment and animation warrant it; clamp unreachable targets and define knee bend direction. Flying motion uses lift/hover/land states and controlled root movement. Insects use foot phase groups and enough contact points to keep silhouette grounded. A creature's purposeful anticipatory pose, action, follow-through and recovery should read at game distance.

## Variation and crowds

Seed size/coat/pattern/horn shape within a known profile. Keep colliders and navigation independent of art and ensure scaling is communicated to gameplay if allowed. Share immutable data, instantiate unique joints. Test one calm and one fast state in the actual lighting, then several simultaneous mobs at expected counts. Adopt LOD by detail density and distance/hysteresis; preserve face and main outline, reduce fine appendage layers. Do not import the entire animal library merely to use one method; design original creatures and only reuse permitted code with explicit license.
