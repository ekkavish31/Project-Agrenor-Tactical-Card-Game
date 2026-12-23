# Lands of the 3D world map (v5.9 – v6.6)

Scripts that paint the 1 km world skin and shape the land. They keep the paths of the session that made them (`/tmp/rc`, `/tmp/rcs`, `/tmp/v63`, `/tmp/v66`), so set those before a rerun. Their inputs are in the project files: `world-map-3d/v6.6-lands/inputs/`.

| Step | Script | What it does |
|---|---|---|
| 1 | `run_ne.py` (`ne.py`) | snow of the north |
| 2 | `west.py`, `west_col.py` | western islands: mountains, small volcanoes, the islet chain to the World Tree |
| 3 | `south2.py` (`flow.py`) | Chel'Koranor: ranges and basins, worn down by running water |
| 4 | `scol3.py` | Chel'Koranor: green north, burnt south, lava rivers, lake and streams |
| 5 | `east3.py` | Aeth'Va-Paelas: woods, clearings, rivers meeting at Elu'Aetharas, less water in the far east |
| 6 | `heights.py` | writes both back into the 3 km world heights |
| 7 | `range.py` | Nor'Qrad as one modelled range |
| 8 | `mount.py` | puts the range and the south-east island's mountain into heights, normals and all three skins |
| 9 | `masks.py`, `dtex.py` | tree cover, heat, dunes and crust; the detail tile |
| 10 | `build66.py` (`range66.py`, `perf.py`, `detail65.py`) | patches the v5.9 page into v6.6 |

Checks:
- `lim.cjs`: acts like a graphics card that reads 16 pictures per material. Run it before every delivery; the ground uses all 16.
- `pass.py`, `prof.py`: lowest way across Nor'Qrad, and its width, old against new.
- `shot.cjs` takes pictures of given views; `prof.cjs` measures triangles and frame cost.

The names of the ten southern lands are working names, not canon.
