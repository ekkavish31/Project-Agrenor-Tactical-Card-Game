// v98.1655 · unpacks clay models away from the main thread (js/town3d/clay-pack.js clayAway)
import { decodeClay } from './clay-pack.js';
onmessage = e => { const { id, buf, metres } = e.data; try { const d = decodeClay(buf, metres); postMessage({ id, d }, [d.P.buffer, d.U.buffer, d.N.buffer, d.C.buffer, d.I.buffer]) } catch (err) { postMessage({ id, error: String(err?.message || err) }) } };
