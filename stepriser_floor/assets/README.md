# 3D Assets for 2-Floor House Visualizer

Place `.glb` or `.gltf` models here to add realistic interior objects. All assets are **optional**; if a file is missing, the visualizer skips it without errors.

## Supported filenames and placement

| Filename         | Placement     | Suggested size      |
|------------------|---------------|---------------------|
| `tvunit.glb`     | Back wall center, ground floor | TV unit (~2 m) |
| `sofa.glb`       | Ground floor, in front of TV   | Living area (~2 m)  |
| `plant.glb`      | Ground floor  | Small (~0.6 m)      |
| `lamp.glb`       | Ground floor  | Table lamp (~0.5 m)|
| `wall_decor.glb` | Back wall     | Wall art (~0.8 m)   |
| `bed.glb`        | Upper floor   | Bed area (~2 m)     |
| `wardrobe.glb`   | Upper floor   | Wardrobe (~1.2 m)   |
| `study_table.glb`| Upper floor   | Desk (~1 m)         |
| `armchair.glb`   | Upper floor, beside stairs, near right wall, facing left | Armchair (~0.9 m) |
| `balcony_plant.glb` | Balcony    | Small (~0.4 m)      |

## Requirements

- Format: **GLB** or **GLTF**
- Models are scaled automatically to fit the room
- Position and scale are computed from `roomLength`, `roomWidth`, and `roomHeight`, so they adapt when you change room dimensions or regenerate the room

## Notes

- Models cast and receive shadows
- They are added to the room group and are removed when you click **Generate Room**
- Use low-poly models for better performance
