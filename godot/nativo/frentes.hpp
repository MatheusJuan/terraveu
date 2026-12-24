// Os lugares das frentes, dentro da classe Gerador: porte de src/frentes/20-chefes.nucleo.js, 60-fenix.nucleo.js e 80-guardiao.nucleo.js.
	template <class F> static double doTunel(const Sala &s, F dist) { double ex = s.ent[0], ez = s.ent[2], bx = s.pe[0], bz = s.pe[2]; int n = (int)std::ceil(hipot(bx - ex, bz - ez) / 4); double m = 1e9; for (int i = 0; i <= n; i++) m = std::min(m, dist(ex + (bx - ex) * i / n, ez + (bz - ez) * i / n)); return m; }
	void semArvore(Obrando &o, int x, double h, int z) const { for (int y = 1; y <= 12; y++) o.por(x, h + y, z, 0, [](int id) { return TRONCO[id] != 0; }); }

	/* ---------- o sino das Dunas ---------- */
	static const int REG_S = 160;
	const Sino *sino(i64 rx, i64 rz) {
		i64 k_ = par(rx, rz); { auto it = sinos.find(k_); if (it != sinos.end()) return it->second.v.get(); } auto guarda = [&](std::shared_ptr<Sino> s) { auto &t = sinos[k_]; t.feito = true; t.v = s; return s.get(); };
		if (Sorteio(mistura(seed ^ 0x6b1e, rx, rz))() > .35) return guarda(nullptr); Sorteio r(mistura(seed ^ 0x6b1d, rx, rz)); const int D = BIO::DUNAS; static const int V[6][2] = { { -4, -7 }, { 4, -7 }, { -4, 7 }, { 4, 7 }, { 0, 9 }, { 0, -6 } };
		for (int i = 0; i < 16; i++) {
			int x = (int)rx * REG_S + 12 + inteiro(r() * (REG_S - 24)), z = (int)rz * REG_S + 12 + inteiro(r() * (REG_S - 24)); Col c0 = coluna(x, z); double h = c0.h; if (c0.bio != D || h < MAR + 4 || c0.mesa || c0.oasis > 0) continue;
			bool ruim = false; for (auto &v : V) { Col c = coluna(x + v[0], z + v[1]); if (c.bio != D || std::fabs(c.h - h) > 2) { ruim = true; break; } } if (ruim) continue;
			int boa = 0, gruta = 0, veneno = 0; for (int k = 0; k < 24; k++) { double a = k * .7854 + (k >> 3) * .39, d = 12 + (k >> 3) * 8, X = arred(x + std::cos(a) * d), Z = arred(z + std::sin(a) * d); Col c = coluna(X, Z); if (c.bio == BIO::TOXICO || c.mancha_t) veneno++; if (c.bio == D && std::fabs(c.h - h) < 7) boa++; if (cavado(X, c.h, Z) || cavado(X, c.h - 3, Z)) gruta++; } if (boa < 17 || gruta > 1 || veneno) continue;
			if (!livre(CHEFES, x, z, 12) || cavado(x, h, z)) continue; for (auto m : minasPerto(x, z)) if (std::abs(m->x - x) < 26 && std::abs(m->z - z) < 26) ruim = true; for (auto e : estruturasPerto(x, z)) if (std::abs(e->x - x) < 26 && std::abs(e->z - z) < 26) ruim = true; if (ruim) continue;
			for (auto s : cavernasPerto(x, z)) if (hipot(s->ent[0] - x, s->ent[2] - z) < 30 || doTunel(*s, [&](double X, double Z) { return hipot(X - x, Z - z); }) < 16) { ruim = true; break; } if (ruim) continue;
			for (int k = 0; k < 16 && !ruim; k++) { Col c = coluna(arred(x + std::cos(k * .3927) * 36), arred(z + std::sin(k * .3927) * 36)); if (c.bio == BIO::TOXICO || c.mancha_t) ruim = true; } if (ruim) continue;
			return guarda(std::make_shared<Sino>(Sino{ x, z, h }));
		}
		return guarda(nullptr);
	}
	std::vector<const Sino *> sinosPerto(double x, double z, int raio = 1) { i64 rx = (i64)std::floor(x / REG_S), rz = (i64)std::floor(z / REG_S); std::vector<const Sino *> l; for (int a = -raio; a <= raio; a++) for (int b = -raio; b <= raio; b++) if (auto s = sino(rx + a, rz + b)) l.push_back(s); return l; }
	double erguerSino(const Sino &s, Obrando &o) {
		const int x = s.x, z = s.z, h = (int)s.h, x0 = o.x0, z0 = o.z0; auto falta = [&](int a, int b, double c) { return acaso(seed + 61, a, b) < c; }; auto por = [&](int X, int Y, int Z, int id) { o.por(X, Y, Z, id); };
		for (int X = std::max(x - 7, x0); X <= std::min(x + 7, x0 + 15); X++) for (int Z = std::max(z - 11, z0); Z <= std::min(z + 12, z0 + 15); Z++) semArvore(o, X, coluna(X, Z).h, Z);
		for (int a = -4; a <= 4; a++) for (int b = -8; b <= 9; b++) { for (int y = 1; y <= 9; y++) por(x + a, h + y, z + b, 0); for (int y = -3; y <= 0; y++) o.por(x + a, h + y, z + b, B::areia, [](int id) { return !id || id == B::espinheiro; }); }
		for (int b = -7; b <= 6; b++) if (!falta(x, z + b, .12) || b % 3 == 0) por(x, h + 6, z + b, B::costela);
		static const int C[8][2] = { { 4, 0 }, { 4, 1 }, { 4, 2 }, { 4, 3 }, { 3, 4 }, { 3, 5 }, { 2, 5 }, { 1, 6 } };
		for (int b = -6; b <= 6; b += 3) for (int l : { -1, 1 }) { int quebra = b && falta(x + l * 7, z + b, .3) ? 2 + inteiro(acaso(seed + 62, x + l, z + b) * 2) : 9; for (int i = 0; i < 8; i++) if (i < quebra) por(x + l * C[i][0], h + C[i][1], z + b, B::costela); }
		por(x, h + 5, z, B::corda); por(x, h + 4, z, B::corda); por(x, h + 3, z, B::corda); por(x, h + 2, z, B::sino_areia); por(x, h, z, B::barro); static const int E[6][2] = { { 1, 0 }, { -1, 0 }, { 0, 1 }, { 0, -1 }, { 1, 1 }, { -1, -1 } }; for (auto &e : E) por(x + e[0], h, z + e[1], B::barro);
		for (int a = -4; a <= 4; a++) for (int y = 0; y <= 7; y++) { double d = hipot(a, y - 3); if (d > 3.3 && d < 4.4) por(x + a, h + y, z + 8, B::barro); else if (d > 2.4 && d <= 3.3 && (a + y) % 2 && y) por(x + a, h + y, z + 8, B::costela); }
		return h + 7;
	}

	/* ---------- a toca do Urso-coruja ---------- */
	static const int REG_T = 224; static constexpr double SALAO_A = 16, SALAO_B = 14, SALAO_ALTO = 13, TUNEL = 3.4;
	struct NaToca { double u, v, e; };
	static NaToca naToca(const Toca &t, double x, double z) { double X = x - t.x, Z = z - t.z, u = X * t.dx + Z * t.dz, v = -X * t.dz + Z * t.dx; return { u, v, hipot(u / SALAO_A, v / SALAO_B) }; }
	static double longeDa(const Toca &t, double x, double z) { NaToca n = naToca(t, x, z); return hipot(std::max(0.0, std::max(-n.u - SALAO_A, n.u - t.d - 14)), std::max(0.0, std::fabs(n.v) - SALAO_B)); }
	const Toca *toca(i64 rx, i64 rz) {
		i64 k_ = par(rx, rz); { auto it = tocas.find(k_); if (it != tocas.end()) return it->second.v.get(); } auto guarda = [&](std::shared_ptr<Toca> s) { auto &t = tocas[k_]; t.feito = true; t.v = s; return s.get(); };
		if (Sorteio(mistura(seed ^ 0x2f7d, rx, rz))() > .45) return guarda(nullptr); Sorteio r(mistura(seed ^ 0x2f7c, rx, rz)); auto alt = [&](double x, double z) { return coluna(arred(x), arred(z)); };
		for (int i = 0; i < 60; i++) {
			int x = (int)rx * REG_T + inteiro(r() * REG_T), z = (int)rz * REG_T + inteiro(r() * REG_T); Col topo = coluna(x, z); double h = topo.h; if (topo.bio != BIO::PICO || h < 69 || !(topo.neve >= 0 ? topo.neve != 0 : h > MAR + 36)) continue;
			double menor = h; for (int k = 0; k < 24; k++) { double a = k * .5236, q = k < 12 ? 9 : 17; menor = std::min(menor, alt(x + std::cos(a) * q, z + std::sin(a) * q).h); } double y = menor - SALAO_ALTO - 3; if (y < 50) continue;
			bool tem = false; double md = 0, mdx = 0, mdz = 0; for (int k = 0; k < 16; k++) { double dx = std::cos(k * .3927), dz = std::sin(k * .3927); for (int d = 20; d <= 38; d++) { double q = alt(x + dx * d, z + dz * d).h; if (q > y + 1) continue; if (q > y - 4 && alt(x + dx * (d + 7), z + dz * (d + 7)).h > y - 9 && (!tem || d < md)) { tem = true; md = d; mdx = dx; mdz = dz; } break; } }
			if (!tem || !livre(CHEFES, x, z, 58)) continue; bool ruim = false;
			for (int k = 0; k < 36 && !ruim; k++) { double q = 20 + (k / 12) * 19; if (alt(x + std::cos(k * .5236) * q, z + std::sin(k * .5236) * q).bio == BIO::SUMIDOURO) ruim = true; } if (ruim) continue;
			for (int d = 10; d <= md - 8 && !ruim; d += 2) for (int v : { -4, 0, 4 }) if (alt(x + mdx * d - mdz * v, z + mdz * d + mdx * v).h < y + 9) ruim = true; if (ruim) continue;
			Toca t{ x, z, y, h, md, mdx, mdz }; if (alt(x + mdx * (md + 4), z + mdz * (md + 4)).neve == 0) continue;
			for (auto q : minasPerto(x, z)) if (longeDa(t, q->x, q->z) < 12) ruim = true; for (auto q : estruturasPerto(x, z)) if (longeDa(t, q->x, q->z) < 8) ruim = true; if (ruim) continue;
			for (auto s : cavernasPerto(x, z)) if (longeDa(t, s->x, s->z) < std::max(s->ax, s->az) + 6 || doTunel(*s, [&](double X, double Z) { return longeDa(t, X, Z); }) < 9) ruim = true; if (ruim) continue; return guarda(std::make_shared<Toca>(t));
		}
		return guarda(nullptr);
	}
	const Toca *tocaDaRegiao(double x, double z) { return toca((i64)std::floor(x / REG_T), (i64)std::floor(z / REG_T)); }
	std::vector<const Toca *> tocasPerto(double x, double z, int raio = 1) { i64 rx = (i64)std::floor(x / REG_T), rz = (i64)std::floor(z / REG_T); std::vector<const Toca *> l; for (int a = -raio; a <= raio; a++) for (int b = -raio; b <= raio; b++) if (auto s = toca(rx + a, rz + b)) l.push_back(s); return l; }
	static double arcoT(double e) { double q = std::min(1.0, std::max(0.0, e)); return 4.5 + (SALAO_ALTO - 4.5) * std::sqrt(1 - q * q); }
	double cavarToca(const Toca &t, Obrando &o) {
		static const double PILARES[4][2] = { { 6.5, 7.5 }, { 6.5, -7.5 }, { -5.5, 8.5 }, { -5.5, -8.5 } }; double topo = 0; auto por = [&](int x, double y, int z, int id) { o.por(x, y, z, id); };
		auto gelo = [&](int x, double y, int z) { double q = R.n3(x / 7., y / 6, z / 7.), s = acaso(seed + 71 + (i64)y, x, z); return s < .05 ? B::lume : q < -.2 && s < .75 ? B::rocha : B::gelo; };
		auto chao = [&](int x, int z, double e) { return x % (e > .6 ? 4 : 5) == 0 && z % (e > .6 ? 3 : 5) == 0 ? B::lume : R.n2(x / 5. + 7, z / 5.) > .34 ? B::gelo : B::relva_neve; };
		for (int z = o.z0; z < o.z0 + 16; z++) for (int x = o.x0; x < o.x0 + 16; x++) {
			NaToca n = naToca(t, x, z); const double u = n.u, v = n.v, e0 = n.e, av = std::fabs(v); if (u > t.d - 7 && u < t.d + 18 && av < 12) semArvore(o, x, coluna(x, z).h, z); if (e0 > 1.35 && !(u > 0 && u < t.d + 14 && av < 9)) continue;
			double e = e0 + R.n2(x / 6. + 90, z / 6.) * .07, h = coluna(x, z).h, teto = e < 1 ? arcoT(e) + R.n2(x / 4., z / 4. + 50) * .9 : 0, boca = std::max(0.0, u - t.d + 8) * .24, larg = TUNEL + boca, tunel = u > 8 && av < larg ? 6.4 + boca * 1.3 - std::max(0.0, av - 1.6 - boca) * 1.1 : 0, alto = std::max(teto, tunel);
			if (u > t.d - 1 && e0 > 1.35) {
				double l = av; if (l < 6) { double y = t.y - std::max(0.0, std::floor(u - t.d - 3)); if (y > h + 1 || u < t.d + 5) { for (double q = y; q < t.y + 10 && q < H; q++) por(x, q, z, 0); if (l < 5) for (double q = std::min(y - 1, h + 9); q > std::min(h - 1, y - 2) && q > y - 9; q--) por(x, q, z, q == y - 1 ? B::relva_neve : B::rocha); } }
				for (int q = -4; q < 11; q++) { double m = 6.2 - std::max(0, q - 3) * .32, g = 1.7 - std::max(0, q) * .13; if (hipot(l - m, (u - t.d - 1.2) * .9) < g && t.y + q >= h - 1) { por(x, t.y + q, z, q > 6 || acaso(seed + 73 + q, x, z) < .16 ? B::lume : B::gelo); topo = std::max(topo, t.y + q); } } continue;
			}
			bool casca = e < 1.16 || (u > 8 && av < larg + 1.6); if (!casca) continue; double cima = std::max(std::max(alto, 4.5), e < 1.16 ? arcoT(e - .16) + .9 : 0) + 2;
			for (int q = -3; q < cima; q++) { double y = t.y + q; if (y >= h - (alto ? 0 : 1) && u < t.d - 3) break; if (y > h + 1 && u >= t.d - 3 && q >= alto) break; por(x, y, z, q >= 0 && q < alto ? 0 : q < 0 ? (q == -1 ? chao(x, z, e) : B::gelo) : gelo(x, y, z)); }
			if (!alto) continue; double s = acaso(seed + 77, x, z); bool pilar = false; for (auto &p : PILARES) if (hipot(u - p[0], v - p[1]) < 1.35) pilar = true;
			if (pilar && e < .98) { for (int q = 0; q < alto + 1; q++) por(x, t.y + q, z, (q + inteiro(s * 3)) % 4 == 2 ? B::lume : B::gelo); continue; }
			if (teto && s < .025 && e < .93) por(x, t.y + std::ceil(alto) - 1, z, B::pendente_c); double nd = hipot(u + 9.5, v); if (nd < 3.6) por(x, t.y - 1, z, nd < .8 ? B::lume : B::relva_neve); else if (e > .84 && e < .95 && s > .8 && !(tunel > 0)) por(x, t.y, z, s > .93 ? B::lume : B::gelo);
		}
		return topo;
	}

	/* ---------- a cratera da Fênix ---------- */
	static constexpr double PISO_F = 26, TERCO = PI * 2 / 3, FOLGA = 54, CELA = 480, R_NINHO = 2.9, R_PONTA = 4.4, R_LAGO = 8.6, R_BEIRA = 10.2, R_ANEL = 19, R_BORDA = 22.4, R_RAMPA = 47, RAMPA = TERCO / 4, POUSO_R = 14.6, POUSO_ALTO = 3.3, POUSO_DEGRAU = 4.7, PILAR_R = 16.4, PILAR_RAIO = 1.4, CHIFRE = 17;
	static double LINGUA(int i) { return i == 0 ? 0 : i == 1 ? TERCO : 2 * TERCO; }
	struct UV { double u, v; };
	static UV naRampa(const Cratera &l, double x, double z) { double a = l.giro + RAMPA, X = x - l.x, Z = z - l.z; return { X * std::cos(a) + Z * std::sin(a), Z * std::cos(a) - X * std::sin(a) }; }
	static double descida(double u) { return std::max(0.0, std::floor((u - R_ANEL - .5) * .8)); }
	const Cratera *cratera(double x, double z) {
		i64 k = par((i64)x, (i64)z); { auto it = crateras.find(k); if (it != crateras.end()) return it->second.v.get(); } auto l = std::make_shared<Cratera>(); l->x = x; l->z = z; l->y = MAR + PISO_F + 1; l->giro = 1.9 + PI + (acaso(seed + 0x3f2, (i64)x, (i64)z) - .5) * 1.6 - RAMPA;
		auto bate = [&](double X, double Z) { UV q = naRampa(*l, X, Z); return hipot(X - x, Z - z) < R_BORDA + 8 || (q.u > 0 && q.u < FOLGA + 6 && std::fabs(q.v) < 11); };
		l->tem = acaso(seed + 0x3f1, (i64)x, (i64)z) < 1. / 6; if (l->tem) for (auto m : minasPerto(x, z)) if (bate(m->x, m->z)) l->tem = false; if (l->tem) for (auto m : estruturasPerto(x, z)) if (bate(m->x, m->z)) l->tem = false; l->anel = l->tem && livre(FENIX, (i64)x, (i64)z, (i64)FOLGA);
		for (int i = 0; i < 3; i++) { double a = LINGUA(i) + TERCO / 2; l->pousos[i] = { arred(l->x + std::cos(l->giro + a) * POUSO_R) + .5, arred(l->z + std::sin(l->giro + a) * POUSO_R) + .5, l->giro + a }; } auto &t = crateras[k]; t.feito = true; t.v = l; return l.get();
	}
	const Cratera *crateraEm(double x, double z) { Col c = coluna(std::floor(x), std::floor(z)); return c.centro && c.bio == BIO::VULCAO ? cratera(c.cx, c.cz) : nullptr; }
	std::vector<const Cratera *> craterasPerto(double x, double z, int raio = 1) {
		i64 I = (i64)std::floor(x / CELA), J = (i64)std::floor(z / CELA); std::vector<const Cratera *> l;
		for (i64 i = I - raio; i <= I + raio; i++) for (i64 j = J - raio; j <= J + raio; j++) { i64 k_ = par(i, j); auto it = celas.find(k_); const Cratera *c = nullptr; if (it != celas.end()) c = it->second.v.get(); else { for (int k = 0; k < 9 && !c; k++) c = crateraEm(i * CELA + 146 + (k % 3) * 100, j * CELA + 146 + (k / 3) * 100); auto &t = celas[k_]; t.feito = true; if (c) t.v = crateras[par((i64)c->x, (i64)c->z)].v; } if (c) l.push_back(c); } return l;
	}
	struct Bola { double x, y, z, r; };
	static std::vector<Bola> chifres(const Cratera &l) { std::vector<Bola> v; for (int p = 0; p < 3; p++) for (int i = 0; i < 27; i++) { double k = i / 26., a = LINGUA(p) + TERCO / 2 + .4 + .26 * k * k, r = 20.9 + 2.5 * std::sin(k * 2.7) - k * k * 1.2; v.push_back({ l.x + std::cos(l.giro + a) * r + .5, l.y - 3 + k * (CHIFRE + 2), l.z + std::sin(l.giro + a) * r + .5, 2.6 * std::pow(1 - k, .75) + .5 }); } return v; }
	// O que se vê de longe: coluna(), com o cume da cratera rebaixado.
	Col relevo(double x, double z) {
		Col c = coluna(x, z); if (!(c.vul >= 0 && c.vul < .4)) return c; const Cratera &l = *cratera(c.cx, c.cz); double r = hipot(x - l.x, z - l.z), P_ = l.y - 1; if (!l.anel || r >= R_BORDA) return c;
		if (r < R_LAGO) { c.h = P_ - 1; c.brasa = true; } else { c.h = r < R_ANEL ? P_ : std::max(std::min(c.h, P_ + 6), P_ + 3); c.brasa = false; } return c;
	}
	double abrirCratera(const Cratera &l, Obrando &o) {
		const double P_ = l.y - 1; double topo = 0; const int x0 = o.x0, z0 = o.z0; auto por = [&](int x, double y, int z, int id) { o.por(x, y, z, id); };
		for (int z = z0; z < z0 + 16; z++) for (int x = x0; x < x0 + 16; x++) {
			double X = x - l.x, Z = z - l.z, r = hipot(X, Z); if (r > R_RAMPA) continue; double h = coluna(x, z).h; UV q_ = naRampa(l, x, z); double u = q_.u, v = q_.v, av = std::fabs(v), n = R.n2(x / 5. + 31, z / 5. - 17); bool rampa_ = u > R_BEIRA && av < 2.7, fora = r >= R_BORDA + n * .8;
			double a = std::atan2(Z, X) - l.giro; auto perto_ = [&](double b, double R_) { return hipot(r * std::cos(a - b) - R_, r * std::sin(a - b)); }; int chao = R.n2(x / 6. - 70, z / 6. + 9) > .12 ? B::cinza : B::escoria;
			if (fora) {
				double y = P_ - descida(u); if (u < 0 || av > 3.7 || (u > 38 && y <= h && av > 2.7)) continue; if (av >= 2.7) { if (std::fmod(arred(u), 6) == 0 && u < 45) for (double q = std::min(h, y); q <= y + 2; q++) por(x, q, z, B::basalto); continue; }
				for (double q = y + 1; q <= h + 1; q++) por(x, q, z, 0); for (double q = std::min(h, y) - 3; q <= y; q++) por(x, q, z, q == y ? B::basalto : B::escoria); continue;
			}
			double y = P_; int id = chao; bool lago = r < R_LAGO + n * .7, lingua = false; for (int i = 0; i < 3; i++) { double b = LINGUA(i), f = r * std::cos(a - b), l_ = std::fabs(r * std::sin(a - b)); if (f > R_PONTA && l_ < 1.6 + f * .07) lingua = true; }
			if (lago && r > R_NINHO && !lingua) { for (double q = P_ - 6; q <= std::max(h, MAR + 38.); q++) por(x, q, z, q < P_ - 4 ? B::escoria : q < P_ ? B::magma : 0); continue; }
			if (lago || r < R_BEIRA) id = B::basalto; if (r < R_BEIRA + n * .3) y = P_ - 1; if (r >= R_BEIRA) for (int i = 0; i < 3; i++) { double d = perto_(LINGUA(i) + TERCO / 2, POUSO_R); if (d < POUSO_DEGRAU) { id = B::basalto; y = P_ + (d < POUSO_ALTO ? 2 : 1); } }
			for (int i = 0; i < 3; i++) if (perto_(LINGUA(i), PILAR_R) < PILAR_RAIO) { id = B::basalto; y = P_ + 3 + inteiro(acaso(seed + 0x3f4, x, z) * 2.4); break; }
			if (r >= R_ANEL + n * .5 && !rampa_) { id = B::escoria; y = std::max(std::min(h, P_ + 6), P_ + 2 + arred((R.n2(x / 3.1, z / 3.1 + 40) + .6) * 2.4)); } else if (rampa_ && r >= R_ANEL - 1) { id = B::basalto; y = P_ - descida(u); }
			for (double q = y + 1; q <= std::max(h, MAR + 38.); q++) por(x, q, z, 0); for (double q = std::min(h, P_ - 6); q <= y; q++) por(x, q, z, q >= y - 1 ? id : B::escoria); topo = std::max(topo, y);
		}
		for (const Bola &c : chifres(l)) for (int x = (int)std::max((double)x0, std::floor(c.x - c.r)); x <= std::min(x0 + 15., c.x + c.r); x++) for (int z = (int)std::max((double)z0, std::floor(c.z - c.r)); z <= std::min(z0 + 15., c.z + c.r); z++) for (double y = std::floor(c.y - c.r); y <= c.y + c.r; y++) if (hipot({ x + .5 - c.x, y + .5 - c.y, z + .5 - c.z }) <= c.r && hipot(x - l.x, z - l.z) > R_ANEL) { por(x, y, z, B::basalto); topo = std::max(topo, y); }
		return topo;
	}

	/* ---------- o Observatório do Guardião ---------- */
	static const int REG_O = 448; static constexpr double PISO_O = 15.6, MURO = 17.4, PATIO = 23;
	// A entrada precisa se vencer a pé: refaz, só com as alturas, o chão que erguerObs() vai deixar e recusa o lado em que algum passo passa de um bloco ou cai numa boca de gruta.
	bool sobeAPe(int x, int z, double y, int dx, int dz) {
		for (int v : { -2, 0, 2 }) {
			bool tem = false; double antes = 0;
			for (int u = 36; u >= 16; u--) {
				const int X = x + u * dx - v * dz, Z = z + u * dz + v * dx; const double h = coluna(X, Z).h, t = std::max(0.0, u - PATIO), falta = 2 * std::fabs(h - y); const bool natural = u >= 35 || (t > 0 && t >= falta); const double chao = natural ? h + 1 : y + 1 + (h > y ? .5 : -.5) * std::min(t, falta);
				if ((natural && cavado(X, h, Z)) || (tem && std::fabs(chao - antes) > 1)) return false; antes = chao; tem = true;
			}
			if (antes != y + 1) return false;
		}
		return true;
	}
	const Obs *lugarObs(i64 rx, i64 rz) {
		i64 k_ = par(rx, rz); { auto it = observatorios.find(k_); if (it != observatorios.end()) return it->second.v.get(); } auto guarda = [&](std::shared_ptr<Obs> s) { auto &t = observatorios[k_]; t.feito = true; t.v = s; return s.get(); };
		if (Sorteio(mistura(seed ^ 0x51ac, rx, rz))() > .5) return guarda(nullptr); Sorteio r(mistura(seed ^ 0x51ab, rx, rz)); auto bom = [](const Col &c) { return c.bio == BIO::CAMPINA || c.bio == BIO::RUBRO || c.bio == BIO::GEADA; };
		for (int i = 0; i < 26; i++) {
			int x = (int)rx * REG_O + 40 + inteiro(r() * (REG_O - 80)), z = (int)rz * REG_O + 40 + inteiro(r() * (REG_O - 80)); Col c = coluna(x, z); if (!bom(c) || c.h < MAR + 4) continue; double lo = c.h, hi = c.h, soma = 0; bool ok = true;
			for (int k = 0; k < 24 && ok; k++) { double a = k * .5236 + (k > 11 ? .26 : 0), d = k > 11 ? 17 : 9; Col q = coluna(arred(x + std::cos(a) * d), arred(z + std::sin(a) * d)); lo = std::min(lo, q.h); hi = std::max(hi, q.h); soma += q.h; if (!bom(q) || q.h <= MAR || hi - lo > 5) ok = false; } if (!ok) continue;
			for (int k = 0; k < 40 && ok; k++) { double a = k * .7854 + (k >> 3) * .4, d = 26 + (k >> 3) * 12; Col q = coluna(arred(x + std::cos(a) * d), arred(z + std::sin(a) * d)); if ((!bom(q) && !(q.bio == BIO::PRAIA && k > 15)) || q.mancha_t) ok = false; } if (!ok) continue;
			if (!livre(GUARDIAO, x, z, 64)) continue; for (auto m : minasPerto(x, z)) if (hipot(m->x - x, m->z - z) < 40) ok = false; for (auto e : estruturasPerto(x, z)) if (hipot(e->x - x, e->z - z) < 34) ok = false; if (!ok) continue;
			for (auto s : cavernasPerto(x, z)) if (hipot(s->ent[0] - x, s->ent[2] - z) < 44 || doTunel(*s, [&](double X, double Z) { return hipot(X - x, Z - z); }) < 24) ok = false; if (!ok) continue;
			double y = arred(soma / 24), me = 0; int mx = 0, mz = 0; bool tem = false; static const int V[4][2] = { { 1, 0 }, { 0, 1 }, { -1, 0 }, { 0, -1 } }; for (auto &v : V) { double e = 0; for (int d = 20; d <= 32; d += 3) e = std::max(e, std::fabs(coluna(x + v[0] * d, z + v[1] * d).h - y)); if (e <= 5 && (!tem || e < me) && sobeAPe(x, z, y, v[0], v[1])) { tem = true; me = e; mx = v[0]; mz = v[1]; } } if (!tem) continue;
			return guarda(std::make_shared<Obs>(Obs{ x, z, y, mx, mz }));
		}
		return guarda(nullptr);
	}
	std::vector<const Obs *> observatoriosPerto(double x, double z, int raio = 1) { i64 rx = (i64)std::floor(x / REG_O), rz = (i64)std::floor(z / REG_O); std::vector<const Obs *> l; for (int a = -raio; a <= raio; a++) for (int b = -raio; b <= raio; b++) if (auto s = lugarObs(rx + a, rz + b)) l.push_back(s); return l; }
	double erguerObs(const Obs &o_, Obrando &o) {
		const int x = o_.x, z = o_.z, dx = o_.dx, dz = o_.dz, x0 = o.x0, z0 = o.z0; const double y = o_.y; double topo = 0; auto S = [&](i64 a, i64 b, i64 k) { return acaso(seed + 201 + k, a, b); }; auto por = [&](int X, double Y, int Z, int id) { o.por(X, Y, Z, id); }; auto vazio = [](int id) { return !id; };
		auto alvenaria = [&](int X, i64 Y, int Z) { double s = S(X + Y * 7, Z - Y * 3, 1); return s < .5 ? B::tijolo : s < .72 ? B::pedra : s < .88 ? B::rocha_musgo : B::rocha; }; double PIL[6][2]; for (int i = 0; i < 6; i++) { double a = 30 + i * 60; PIL[i][0] = std::cos(a * PI / 180) * 10.5; PIL[i][1] = std::sin(a * PI / 180) * 10.5; } static const int ALT[6] = { 5, 4, 6, 6, 3, 5 };
		for (int X = std::max(x - 37, x0); X <= std::min(x + 37, x0 + 15); X++) for (int Z = std::max(z - 37, z0); Z <= std::min(z + 37, z0 + 15); Z++) {
			double a_ = X - x, b_ = Z - z, u = a_ * dx + b_ * dz, v = -a_ * dz + b_ * dx, d = hipot(a_, b_), av = std::fabs(v); bool rampa_ = u > 16 && u < 35 && av <= 3; if (d > 21 && !rampa_ && !(u > 14 && u < 36 && av < 7)) continue; double h = coluna(X, Z).h; semArvore(o, X, h, Z);
			if (d <= MURO) {
				for (double q = std::min(h, y - 5); q < y; q++) o.por(X, q, Z, B::pedra, vazio); for (double q = y + 1; q < std::min(H - 1., std::max(h + 9, y + 22)); q++) por(X, q, Z, 0);
				double g = std::atan2(v, u) / (PI / 4); bool raio = std::fabs(g - arred(g)) * d * .785 < .5, anel = std::fabs(d - 1.6) < .5 || std::fabs(d - 5) < .5 || std::fabs(d - 10) < .5 || std::fabs(d - 15) < .5; double s = S(X, Z, 2);
				por(X, y, Z, d < 1 || anel || (raio && d > 1.6) ? B::basalto : s < .8 ? B::tijolo : s < .9 ? B::pedra : s < .96 ? B::rocha_musgo : B::cascalho); topo = std::max(topo, y);
			} else if (d < 20 && h > y) for (double q = y + 1; q <= h + 2; q++) por(X, q, Z, 0);
			if (rampa_ && d > PISO_O) {
				double t = std::max(0.0, std::floor(u) - PATIO); int sobe = h > y ? 1 : -1; double H2 = 2 * (y + 1) + sobe * std::min(t, 2 * std::fabs(h - y)), cheio = std::floor(H2 / 2); if (t && t >= 2 * std::fabs(h - y)) { if (t < 5 && S(X, Z, 12) < .6 - t * .1) por(X, h, Z, B::cascalho); continue; }
				for (double q = std::min(h, cheio - 4); q < cheio; q++) { bool cima = q == cheio - 1; int id = cima ? (av > 2 ? B::basalto : S(X, Z, 3) < .7 ? B::tijolo : B::cascalho) : B::pedra; if (cima) por(X, q, Z, id); else o.por(X, q, Z, id, vazio); } for (double q = cheio; q < std::max(h + 3, cheio + 5); q++) por(X, q, Z, 0); if (std::fmod(H2, 2)) por(X, cheio, Z, B::degrau_pedra); topo = std::max(topo, cheio);
				if (u >= 21 && u < 22 && av < .5) por(X, y + 1, Z, B::basalto);
			}
			if (d > PISO_O && d <= MURO) { bool porta = u > 0 && av <= 2.5; if (!porta) { double alto = 2.4 - u / MURO * 2.2 + S(X >> 1, Z >> 1, 4) * 2.6 - (S(X, Z, 5) < .16 ? 2 : 0); for (int q = 1; q <= alto; q++) por(X, y + q, Z, alvenaria(X, (i64)y + q, Z)); } }
			double ang = std::atan2(v, u) / (PI / 4) - .5, k = arred(ang), fora = std::fabs(ang - k) * d * .785; bool atras = std::fabs(std::fmod(std::fmod(k, 8) + 8, 8) + .5 - 4) < 2; double quebra = atras ? 80 : 26 + S((i64)k, 7, 6) * 26;
			if (d > 15 && d < 18.4 && fora < 1.1) { double alto = atras ? 9 : 5 + S((i64)k, 3, 7) * 3; for (double q = std::min(0.0, h - y); q <= alto; q++) por(X, y + q, Z, q > alto - 1 ? B::tijolo : B::basalto); topo = std::max(topo, y + 9); if (d > 16.2 && d < 17.2 && fora < .5 && !atras) por(X, y + std::floor(alto) + 1, Z, B::cristalao_v); }
			if (d < 17) for (int q = 6; q < 19; q++) { double R_ = hipot(d, (q - 1) / 1.02), el = std::atan2(q - 1., d) * 57.3; if (std::fabs(R_ - 16.6) > .8) continue; bool aro = el > 66 && el < 74 && u < 3; if ((fora < .8 && el < quebra && el < 74) || aro) { if (S(X + q, Z, 8) > .06) por(X, y + q, Z, q % 4 ? B::basalto : B::tijolo); } else if (u < -3 && el < 62 && S(X >> 1, (Z >> 1) + q, 9) < .42) por(X, y + q, Z, B::vidro); topo = std::max(topo, y + q); }
			for (int i = 0; i < 6; i++) if (std::fabs(u - PIL[i][0]) <= 1 && std::fabs(v - PIL[i][1]) <= 1 && d < 13) { int alto = ALT[i]; for (int q = 1; q <= alto - (S(X, Z, 11) < .3 ? 1 : 0); q++) por(X, y + q, Z, q == 1 || q == alto ? B::basalto : alvenaria(X, (i64)y + q, Z)); }
			if (std::fabs(av - 3) < .6 && u > 16.4 && u < 18.6) { int alto = v > 0 ? 7 : 5; for (int q = 0; q <= alto; q++) por(X, y + q, Z, B::basalto); topo = std::max(topo, y + 8); } if (v > .4 && v < 3 && u > 16.4 && u < 18.6) por(X, y + 7, Z, B::tijolo);
		}
		for (int k = 0; k < 16; k++) { double a = (k + .5) * PI / 8, u = std::cos(a) * 14.1, v = std::sin(a) * 14.1; int X = chao_(x + .5 + u * dx - v * dz), Z = chao_(z + .5 + u * dz + v * dx); if (X >= x0 && X < x0 + 16 && Z >= z0 && Z < z0 + 16) o.por(X, y + 1, Z, B::cristalao_v, vazio); }
		return topo;
	}

	/* ---------- blocos de paisagem (90-blocos) ---------- */
	// O terreno é o mesmo; só troca de que ele é feito. Chunk que já tinha obra antes destes blocos fica como estava.
	void paisagem(Obrando &o) {
		const int x0 = o.x0, z0 = o.z0; const Bl *b = o.b; if (!livre(BLOCOS, x0 + 8, z0 + 8, 7)) return;
		for (int z = 0; z < 16; z++) for (int x = 0; x < 16; x++) {
			const int X = x0 + x, Z = z0 + z, i = x | z << 4; const Col c = coluna(X, Z); const int h = (int)c.h, bio = c.bio; if (h < 2 || h >= H - 1) continue;
			auto troca = [&](int y, int novo, int v1, int v2) { o.por(X, y, Z, novo, [=](int id) { return id == v1 || id == v2; }); }; auto mancha = [&](double s, double k) { return R.n2(X / s + k, Z / s - k); }; const bool livreEmCima = !b[i | (h + 1) << 8];
			if (bio == BIO::DUNAS) { for (int y = std::max(2, h - 14); y < h; y++) troca(y, B::arenito, B::areia, B::rocha); }
			else if (bio == BIO::RUBRO) { if (livreEmCima && mancha(9, 41) + acaso(seed + 901, X, Z) * .25 > .3) troca(h, B::folhico, B::relva_ouro, B::relva); }
			else if (bio == BIO::PICO) { for (int y = std::max(MAR + 26, h - 24); y <= h; y++) if (std::sin((y + mancha(23, 7) * 5) * .7) > .25) troca(y, B::ardosia, B::rocha, B::rocha); }
			else if (bio == BIO::GEADA) { for (int y = std::max(2, h - 3); y < h; y++) troca(y, B::neve_dura, B::terra, B::rocha); if (livreEmCima && mancha(14, 87) > .38) troca(h, B::neve_dura, B::relva_neve, B::relva_neve); }
			else if (bio == BIO::VULCAO) { if (livreEmCima && mancha(11, 133) + acaso(seed + 902, X, Z) * .15 > .42) troca(h, B::obsidiana, B::escoria, B::rocha); }
		}
	}
