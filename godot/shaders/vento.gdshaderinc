// O balanço de VT_TERRENO, num lugar só: a copa que se vê, a sombra dela e os feixes têm de andar juntos. Quem inclui já declarou uTempo.
vec3 vento(vec3 w, float a) { float t = uTempo; vec2 r = vec2(sin(t * 1.3 + w.x * .35 + w.z * .22), cos(t * 1.1 + w.z * .4 - w.x * .17)) + .45 * vec2(sin(t * 3.7 + w.z * 1.9 + w.y), cos(t * 3.1 + w.x * 2.1)); float g = .55 + .45 * sin(t * .37 + w.x * .05 + w.z * .04); return vec3(r.x, -abs(r.x * r.y) * .25, r.y) * a * g; }
vec3 balanco(int b, vec3 w) {
	if (b == 1) return vento(w, .055);
	if (b == 6) return vento(w, .045);
	if (b == 2) return vento(w, .13);
	// Árvores: o balanço grande usa ondas largas, para a copa ir inteira; o miúdo faz as folhas tremerem.
	if (b >= 8) { float k = float(b - 8) / 15.; return vento(w * vec3(.25, 0., .25), .42 * k * k) + vento(w, .05 * k); }
	return vec3(0.);
}
