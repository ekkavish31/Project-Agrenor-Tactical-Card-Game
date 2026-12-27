// v98.1718 · how long the graphics card works on each part of a 3D picture, for the speed report (js/speed-check.js). It costs nothing until start().
//   const K = gpuClock(gl);  K.go('scene') … K.go('lens') … K.go(null)     K.start() · K.stop() → { parts: { scene: ms, … } per picture, n } or null (the browser does not tell)
export function gpuClock(gl) {
  const ext = gl.getExtension('EXT_disjoint_timer_query_webgl2'); let on = false, now = null, sum = {}, n = 0, wait = [];
  const collect = () => { while (wait.length && gl.getQueryParameter(wait[0][1], gl.QUERY_RESULT_AVAILABLE)) { const [name, q] = wait.shift(); if (!gl.getParameter(ext.GPU_DISJOINT_EXT)) { const e = sum[name] ||= [0, 0]; e[0] += gl.getQueryParameter(q, gl.QUERY_RESULT) / 1e6; e[1]++ } gl.deleteQuery(q) } };
  return {
    go(name, more = 0) { if (now) { gl.endQuery(ext.TIME_ELAPSED_EXT); now = null } if (!on) return; if (!name) { if (!more) { n++; collect() } return } if (wait.length > 60) return; now = gl.createQuery(); gl.beginQuery(ext.TIME_ELAPSED_EXT, now); wait.push([name, now]) },
    start() { if (!ext) return; sum = {}; n = 0; on = true },
    stop() { if (!on) return null; on = false; if (now) { gl.endQuery(ext.TIME_ELAPSED_EXT); now = null } collect(); const parts = {}; for (const k in sum) parts[k] = sum[k][0] / sum[k][1]; return Object.keys(parts).length ? { parts, n } : null },
  };
}
