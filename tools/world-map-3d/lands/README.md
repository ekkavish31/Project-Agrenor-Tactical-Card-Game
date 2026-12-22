# Lands of the 3D world map (v5.9 – v6.3)

Scripts that paint the 1 km world skin and shape the land. They keep the paths of the session that made them (`/tmp/rc`, `/tmp/v58`, `/tmp/v63`), so set those before a rerun. Inputs come from `Agrenor-World-15360x8102.png` (project files) and the v5.8 map.

| Step | Script | What it does |
|---|---|---|
| 1 | `run_ne.py` (`ne.py`) | snow of the north |
| 2 | `west.py`, `west_col.py` | western islands |
| 3 | `south2.py` (`flow.py`) | Chel'Koranor: ranges and basins, worn down by running water |
| 4 | `scol.py` | Chel'Koranor: nine lands, lava rivers, lake and streams |
| 5 | `east2.py` | Aeth'Va-Paelas: whole woods, clearings of the 2D picture, three rivers meeting at Elu'Aetharas |
| 6 | `heights.py` | writes both back into the 3 km world heights |

`shot.cjs` takes pictures of given views; `prof.cjs` measures triangles and frame cost.
The names of the nine southern lands are working names, not canon.
