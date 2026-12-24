// gerar(cx, cz), de src/nucleo.js: um chunk inteiro, na mesma ordem de sorteios e de trocas de bloco.
#pragma once
inline int Gerador::gerar(int cx, int cz, Bl *b) {
	std::fill(b, b + CELULAS, (Bl)0); const int x0 = cx * 16, z0 = cz * 16; std::vector<Col> cols; cols.reserve(256); Sorteio r(mistura(seed, cx, cz)); Obrando o{ b, x0, z0 }; auto por = [&](double x, double y, double z, int id) { o.por(x, y, z, id); };
	static thread_local float G[5 * 5 * 37 * 3]; { double v[3]; for (int y = 0; y < 37; y++) for (int z = 0; z < 5; z++) for (int x = 0; x < 5; x++) { bruto(x0 + x * 4, y * 4, z0 + z * 4, v); float *g = G + (x + z * 5 + y * 25) * 3; g[0] = (float)v[0]; g[1] = (float)v[1]; g[2] = (float)v[2]; } }
	auto amostra = [&](int x, int y, int z, int k) { int X = x >> 2, Y = y >> 2, Z = z >> 2; double u = (x & 3) / 4., v = (y & 3) / 4., w = (z & 3) / 4.; const float *g = G + (X + Z * 5 + Y * 25) * 3 + k; return lerp_(lerp_(lerp_(g[0], g[3], u), lerp_(g[15], g[18], u), w), lerp_(lerp_(g[75], g[78], u), lerp_(g[90], g[93], u), w), v); };
	for (int z = 0; z < 16; z++) for (int x = 0; x < 16; x++) cols.push_back(coluna(x0 + x, z0 + z));
	static const int CLIMA[4] = { B::relva, B::relva_ouro, B::areia, B::relva_neve };
	for (int z = 0; z < 16; z++) for (int x = 0; x < 16; x++) {
		const Col &c = cols[x + z * 16]; const double h = c.h; const int bio = c.bio, wx = x0 + x, wz = z0 + z; const bool mar = h <= MAR + 2;
		int topo = bio == 2 || bio == 5 ? B::areia : bio == 3 ? B::relva_neve : bio == 4 ? ((c.neve >= 0 ? c.neve != 0 : h > MAR + 36) ? B::relva_neve : B::rocha) : bio == 1 ? B::relva_ouro : B::relva, sub = bio == 2 || bio == 5 ? B::areia : bio == 4 ? B::rocha : B::terra, chao = topo;
		if (bio < 4 && c.mis > .06) { int dose = (int)std::min(2.0, std::max(0.0, arred((c.mis + R.n2(wx / 9. + 41, wz / 9. - 8) * .16 + (acaso(seed + 77, wx, wz) - .5) * .03) * 4))); if (dose) { int m = std::min(c.de, c.para), n = std::max(c.de, c.para); chao = MIX[m][n][c.de == m ? dose : 4 - dose]; } }
		double ruido9 = R.n2(wx / 11. - 5, wz / 11. + 23);
		if (bio == BIO::TOXICO) { sub = B::rocha_toxica; chao = c.poca ? B::lodo_toxico : ruido9 > .02 || std::fabs(R.n2(wx / 29. + 200, wz / 29.)) < .07 ? B::rocha_toxica : B::limo; }
		else if (bio == BIO::SUMIDOURO) { sub = ruido9 > .08 ? B::rocha_musgo : B::rocha; chao = c.agua ? (ruido9 > 0 ? B::lodo : B::cascalho) : ruido9 > .3 ? B::rocha_musgo : B::relva; }
		else if (bio == BIO::VULCAO) { sub = B::escoria; chao = c.brasa ? B::magma : c.solo; }
		else if (c.mancha_t && ruido9 + c.mancha_t * .9 > .75) chao = ruido9 > .2 ? B::rocha_toxica : B::limo;
		double grao = (acaso(seed + 21, wx, wz) - .5) * .2, mancha = R.n2(wx / 27. + 311, wz / 27. - 57) + grao;
		if ((bio == 0 || bio == 1) && h <= MAR + 16) { if (mancha > .46) { chao = B::barro; sub = B::barro; } else if (mancha > .36) chao = B::terra; } else if (bio == 4 && chao == B::rocha && mancha > .05) chao = B::rocha_musgo;
		if (h < MAR && bio != BIO::SUMIDOURO) { double d = MAR - h, w = R.n2(wx / 23. - 130, wz / 23. + 88) + grao; if (d >= 9) chao = w > .28 ? B::basalto : B::lodo; else if (d >= 5) chao = w > .2 ? B::cascalho : w < -.18 ? B::lodo : w < -.02 ? B::barro : B::areia; else if (d >= 3) chao = w > .26 ? B::cascalho : w < -.34 ? B::barro : B::areia; }
		if (bio == 5 && c.frio && h >= MAR) { chao = B::relva_neve; sub = B::terra; } if (c.mesa && h > MAR + 3) { chao = B::areia; sub = B::terra; } if (c.oasis > .01 && h >= MAR && h <= MAR + 7 && acaso(seed + 79, wx, wz) < .35 + c.oasis * 2) chao = B::relva;
		if (v3 && c.serra > .1 && h > MAR + 12 && bio < 6) { double incl = std::max(std::max(std::fabs(cols[std::max(0, x - 1) + z * 16].h - h), std::fabs(cols[std::min(15, x + 1) + z * 16].h - h)), std::max(std::fabs(cols[x + std::max(0, z - 1) * 16].h - h), std::fabs(cols[x + std::min(15, z + 1) * 16].h - h))); if (incl >= 3) { chao = ruido9 > .18 ? B::rocha_musgo : B::rocha; sub = B::rocha; } }
		// Degradê da pedra nos picos e nas encostas: cascalho e musgo embaixo, pedra bruta no alto, veios raros de basalto. A neve fica.
		if ((bio == BIO::PICO || (v3 && c.serra > .1 && bio < 6 && h > MAR + 12)) && (chao == B::rocha || chao == B::rocha_musgo)) {
			const double alto = passo(MAR + 26, MAR + 80, h) + R.n2(wx / 17. + 51, wz / 17. - 23) * .3 + grao * .5, p = R.n2(wx / 10. - 91, wz / 10. + 37) + grao;
			if (R.n2(wx / 5. + 133, wz / 5. - 147) > .68) chao = B::basalto;
			else if (alto < .35) chao = p > -.02 ? B::rocha_musgo : p < -.3 ? B::cascalho : B::rocha;
			else if (alto < .7) chao = p > .14 ? B::rocha_musgo : p > -.08 ? B::cascalho : p < -.34 ? B::pedra : B::rocha;
			else chao = p > .36 ? B::rocha_musgo : p > .08 ? B::pedra : p < -.3 ? B::cascalho : B::rocha;
		}
		const bool temFaixa = v3 && c.serra > .15; const int faixaY = temFaixa ? (int)arred(R.n2(wx / 31., wz / 31.) * 4) : 0, fundo = bio == BIO::VULCAO || bio == BIO::TOXICO || bio == BIO::SUMIDOURO ? 40 : c.mesa ? 16 : 3 + inteiro(acaso(seed + 5, wx, wz) * 2), i0 = x | z << 4, ate = (int)std::max(h, bio == BIO::SUMIDOURO ? std::max(c.agua, c.bico - 1) : (double)MAR);
		static const int MESA[5] = { B::barro, B::areia, B::terra, B::areia, B::cascalho }, FAIXA[7] = { B::rocha, B::rocha, B::basalto, B::rocha, B::rocha_musgo, B::rocha, B::cascalho };
		const bool gelado = c.bio == 5 && (v2 ? c.frio && !c.mar : R.n2(wx / 360. + 200, wz / 360.) < -.2);
		for (int y = 0; y <= ate; y++) {
			int id = y > h ? (bio == BIO::SUMIDOURO ? (c.bico ? (y == c.bico - 2 ? B::rocha_musgo : y == c.bico - 1 || y <= c.agua ? B::agua : 0) : B::agua) : y == MAR && gelado ? B::gelo : B::agua) : y == h ? chao : y > h - fundo ? (c.mesa && y > MAR + 2 ? MESA[(y >> 1) % 5] : sub) : temFaixa && y > MAR + 14 ? FAIXA[((y + faixaY) >> 2) % 7] : B::rocha;
			if (y < 1 || (y == 1 && acaso(seed + 6, wx, wz) < .5)) id = B::matriz; else if (y <= h && bio != BIO::SUMIDOURO && oco(amostra(x, y, z, 0), amostra(x, y, z, 1), amostra(x, y, z, 2), y, h, mar)) id = y < 7 ? B::magma : 0; b[i0 | y << 8] = (Bl)id;
		}
	}
	auto veio = [&](int id, int vezes, int tam, int y0, int y1) {
		for (int v = 0; v < vezes; v++) { int x = inteiro(r() * 16), y = y0 + inteiro(r() * (y1 - y0)), z = inteiro(r() * 16); for (int i = 0; i < tam; i++) { Bl &q = b[x | z << 4 | y << 8]; if (q == B::rocha) q = (Bl)id; int d = inteiro(r() * 6); if (d == 0) x = std::min(15, x + 1); else if (d == 1) x = std::max(0, x - 1); else if (d == 2) z = std::min(15, z + 1); else if (d == 3) z = std::max(0, z - 1); else if (d == 4) y = std::min(HA - 1, y + 1); else y = std::max(2, y - 1); } }
	};
	veio(B::cascalho, 3, 22, 6, 60); veio(B::v_carvao, 13, 11, 8, 78); veio(B::v_cobre, 9, 8, 8, 52); veio(B::v_ferro, 8, 7, 4, 38); veio(B::v_prisma, 2, 5, 2, 15);
	if (v3 && std::any_of(cols.begin(), cols.end(), [](const Col &c) { return c.h > MAR + 30; })) { veio(B::v_carvao, 9, 11, 62, 124); veio(B::v_ferro, 6, 7, 52, 108); veio(B::v_cobre, 4, 7, 56, 100); veio(B::v_prisma, 1, 5, 96, 124); }
	{ Sorteio rd(mistura(seed ^ 0x5d1a, cx, cz)); if (rd() < .7) { int x = inteiro(rd() * 16), y = 2 + inteiro(rd() * 11), z = inteiro(rd() * 16); for (int i = 0; i < 3; i++) { Bl &q = b[x | z << 4 | y << 8]; if (q == B::rocha) q = B::v_diamante; int d = inteiro(rd() * 3); if (d == 0) x = std::min(15, x + 1); else if (d == 1) z = std::min(15, z + 1); else y++; } } }
	for (int z = 0; z < 16; z++) for (int x = 0; x < 16; x++) for (int y = 6; y < std::min(HA - 14., cols[x + z * 16].h - 3); y++) {
		int i = x | z << 4 | y << 8; if (b[i] != B::rocha || !(!b[i + 256] || !b[i - 256] || (x && !b[i - 1]) || (x < 15 && !b[i + 1]) || (z && !b[i - 16]) || (z < 15 && !b[i + 16]))) continue;
		int X = x0 + x, Z = z0 + z; double g = (acaso(seed + 22 + y, X, Z) - .5) * .5; if (R.n3(X / 17. + 9, y / 12., Z / 17.) + g > .24) b[i] = B::rocha_musgo; else if (R.n3(X / 21. - 40, y / 14. + 7, Z / 21. + 13) + g > .26) b[i] = B::barro;
	}
	veio(B::barro, 2, 26, 18, 56); auto grandes = cavernasPerto(x0 + 8, z0 + 8); auto perto_ = minasPerto(x0 + 8, z0 + 8);
	for (const Mina *mp : perto_) {
		const Mina &m = *mp;
		for (const Seg &s : m.seg) {
			int px = !s.dx, pz = !s.dz, X = s.x + s.dx * s.n, Z = s.z + s.dz * s.n; if (std::max(s.x, X) < x0 - 2 || std::min(s.x, X) > x0 + 17 || std::max(s.z, Z) < z0 - 2 || std::min(s.z, Z) > z0 + 17) continue;
			for (int i = -1; i <= s.n + 1; i++) for (int l = -1; l <= 1; l++) {
				int x = s.x + s.dx * i + px * l, z = s.z + s.dz * i + pz * l, my = m.y + s.sobe; o.por(x, my - 1, z, acaso(seed + 31, x, z) < .25 ? B::tabua_musgo : B::tabua, [](int id) { return !OP[id] || id == B::magma; }); for (int y = 0; y < 3; y++) por(x, my + y, z, 0);
				if (v3) {
					if (!l && i >= 0 && i <= s.n && acaso(seed + 61, x, z) < .86) por(x, my, z, acaso(seed + 62, x, z) < .025 ? B::vagonete : s.dx ? B::trilho_x : B::trilho_z);
					if (l && i > 1) for (int y = 0; y < 3; y++) { double q = acaso(seed + 63 + y + s.sobe, x, z); if (q < .09) o.por(x + px * l, my + y, z + pz * l, q < .045 ? B::v_carvao : q < .065 ? B::v_cobre : q < .085 ? B::v_ferro : s.sobe ? B::v_prisma : B::v_diamante, [](int id) { return id == B::rocha || id == B::rocha_musgo; }); }
				}
			}
		}
		for (const Seg &s : m.seg) for (int i = 4; i < s.n - 1; i += 5) {
			int px = !s.dx, pz = !s.dz, x = s.x + s.dx * i, z = s.z + s.dz * i, my = m.y + s.sobe; for (int l : { -1, 1 }) for (int y = 0; y < 2; y++) por(x + px * l, my + y, z + pz * l, acaso(seed + 32 + y, x + l, z) < .4 ? B::viga_musgo : B::viga);
			for (int l = -1; l <= 1; l++) por(x + px * l, my + 2, z + pz * l, B::viga); if (acaso(seed + 9, x, z) < .45) por(x + px + s.dx, my, z + pz + s.dz, B::lanterna);
		}
		for (const Seg &s : m.seg) if (s.fim) por(s.x + s.dx * s.n, m.y + s.sobe, s.z + s.dz * s.n, B::bau);
		if (v3) {
			for (int alt : { 0, 8 }) for (int i = -5; i <= 6; i++) for (int j = -5; j <= 5; j++) { int X = m.x + i, Z = m.z + j, y0 = m.y + alt; bool borda = i == -5 || i == 6 || std::abs(j) == 5; por(X, y0 - 1, Z, borda ? B::pedra : B::tabua_musgo); for (int y = 0; y < (alt ? 4 : 5); y++) por(X, y0 + y, Z, 0); if (borda && (i + j + 40) % 5 == 0) for (int y = 0; y < 4; y++) por(X, y0 + y, Z, B::viga); }
			static const int CX_[5][3] = { { -4, -4, 2 }, { -3, -4, 1 }, { -4, -3, 1 }, { 4, 4, 2 }, { 5, 4, 1 } };
			for (int alt : { 0, 8 }) { int y0 = m.y + alt; for (auto &q : CX_) for (int k = 0; k < q[2]; k++) por(m.x + q[0], y0 + k, m.z + q[1], B::caixote); por(m.x - 4, y0, m.z + 4, B::bancada); por(m.x - 3, y0, m.z + 4, B::fornalha); por(m.x + 5, y0, m.z - 4, B::vagonete); por(m.x - 5, y0 + 3, m.z - 5, B::lanterna); por(m.x + 6, y0 + 3, m.z + 5, B::lanterna); }
		}
		if (std::abs(m.x - x0 - 8) < 14 && std::abs(m.z - z0 - 8) < 14) {
			const int mh = (int)m.h; for (int y = m.y; y <= mh + 4; y++) for (int i = -1; i <= 2; i++) for (int j = -1; j <= 1; j++) { bool miolo = i >= 0 && i <= 1 && j == 0; if (y > mh) por(m.x + i, y, m.z + j, 0); else if (y == mh && !miolo) por(m.x + i, y, m.z + j, B::tabua); if (miolo) por(m.x + i, y, m.z + j, i == 0 && y < mh + 4 ? B::corda : 0); }
			for (int i : { -1, 2 }) for (int y = 1; y <= 4; y++) por(m.x + i, mh + y, m.z, B::viga); for (int i = 0; i <= 1; i++) por(m.x + i, mh + 4, m.z, B::viga); por(m.x - 1, mh + 5, m.z, B::lanterna); por(m.x + 2, mh + 5, m.z, B::lanterna);
		}
	}
	for (const Sala *s : grandes) if (std::min(s->x - s->ax, s->ent[0]) - 8 < x0 + 16 && std::max(s->x + s->ax, s->ent[0]) + 8 > x0 && std::min(s->z - s->az - 6, s->ent[2]) - 8 < z0 + 16 && std::max(s->z + s->az, s->ent[2]) + 8 > z0) escavar(*s, o);
	auto obras = estruturasPerto(x0 + 8, z0 + 8); for (const Obra *e : obras) erguer(*e, o);
	auto noPoco = [&](int x, int z) { for (auto s : grandes) if (std::fabs(s->ent[0] - x) < 9 && std::fabs(s->ent[2] - z) < 9) return true; for (auto m : perto_) if (std::abs(m->x - x) < 6 && std::abs(m->z - z) < 6) return true; for (auto e : obras) if (std::abs(e->x - x) < 8 && std::abs(e->z - z) < 8) return true; return false; };
	std::vector<std::pair<int, int>> lumeiras; double copas = 0; static const int BASE[4] = { B::arv_lumeira, B::arv_chorao, B::arv_bulbeira, B::arv_cristalino }, CAULE[4] = { B::caule_mar, B::caule_rubro, B::caule_duna, B::caule_gelo };
	for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) { const std::vector<Arv> l = arvoresDe(cx + i, cz + j); for (const Arv &a : l) { if (noPoco(a.x, a.z)) continue; por(a.x, a.h + 1, a.z, BASE[a.bio]); for (int y = 2; y <= ALTO[BASE[a.bio]]; y++) por(a.x, a.h + y, a.z, CAULE[a.bio]); if (a.bio == 0) lumeiras.push_back({ a.x, a.z }); if (i == 0 && j == 0) copas = std::max(copas, std::min(H - 2., a.h + 11)); } }
	{
		Sorteio s(mistura(seed ^ 0x7a31, cx, cz));
		if (s() < .08) {
			int ox = 2 + inteiro(s() * 9), oz = 2 + inteiro(s() * 9); const Col &c = cols[ox + 1 + (oz + 1) * 16]; const int h = (int)c.h; static const int LISTA[4][3] = { { B::grao3, B::cenoura3, B::abobora3 }, { B::algodao3, B::algodao3, B::grao3 }, { 0, 0, 0 }, { B::batata3, 0, 0 } }, N_[4] = { 3, 3, 0, 1 };
			if (c.bio < 4 && N_[c.bio] && h > MAR + 1 && !noPoco(x0 + ox, z0 + oz)) { int cultura = LISTA[c.bio][inteiro(s() * N_[c.bio])]; for (int z = oz; z < oz + 3; z++) for (int x = ox; x < ox + 4; x++) { int i = x | z << 4; bool falha = s() < .2; int ch = b[i | h << 8], acima = b[i | (h + 1) << 8]; if (cols[x + z * 16].h != h || (ch != B::relva && ch != B::relva_ouro && ch != B::relva_neve) || (acima && TIPOS[acima] != 2)) continue; b[i | h << 8] = B::arada; b[i | (h + 1) << 8] = (Bl)(falha ? 0 : cultura); } }
		}
	}
	for (int z = 0; z < 16; z++) for (int x = 0; x < 16; x++) { const Col &c = cols[x + z * 16]; if (c.lava) for (int y = (int)c.h + 1; y <= c.lava; y++) b[x | z << 4 | y << 8] = B::magma; }
	const int GR = 26;
	if (v2) for (int gi = chao_((x0 - 28) / 26.); gi <= chao_((x0 + 44) / 26.); gi++) for (int gj = chao_((z0 - 28) / 26.); gj <= chao_((z0 + 44) / 26.); gj++) {
		auto s = [&](int k) { return acaso(seed + 500 + k, gi, gj); }; if (s(0) > .78) continue; double cx_ = (gi + .15 + s(1) * .7) * GR, cz_ = (gj + .15 + s(2) * .7) * GR; Col base = coluna(arred(cx_), arred(cz_)); if (base.bio != BIO::TOXICO || base.tox > .85) continue;
		double giro = s(3) * 6.2832, dx = std::cos(giro), dz = std::sin(giro); bool arco = s(4) < .28; double alto = arco ? 9 + s(5) * 7 : 8 + s(5) * s(5) * 26, vao = arco ? 8 + s(6) * 6 : alto * (.25 + s(6) * .3), grosso = arco ? 2.3 : 2 + alto / 9;
		for (int k = 0; k <= 40; k++) {
			double t = k / 40., ang = t * PI, av = arco ? -std::cos(ang) * vao : t * t * vao, sobe = arco ? std::sin(ang) * alto : t * alto, px = cx_ + dx * av, py = base.h - 1 + sobe, pz = cz_ + dz * av, rr = arco ? grosso * (1.25 - std::sin(ang) * .4) : std::max(.7, grosso * (1 - t * .85));
			for (int X = chao_(px - rr); X <= px + rr; X++) for (int Z = chao_(pz - rr); Z <= pz + rr; Z++) { int lx = X - x0, lz = Z - z0; if (lx < 0 || lx > 15 || lz < 0 || lz > 15) continue; for (int Y = chao_(py - rr); Y <= py + rr && Y < HA - 1; Y++) if (hipot({ X - px, Y - py, Z - pz }) <= rr) { bool limo = R.n2(X / 4. + Y / 6., Z / 4. - Y / 3.) > .42 || (Y - py > rr * .6 && acaso(seed + 520 + Y, X, Z) < .6); int i = lx | lz << 4 | Y << 8; if (i >= 0 && i < CELULAS) b[i] = limo ? B::musgo_toxico : B::rocha_toxica; } }
		}
	}
	if (v4) for (int gi = chao_((x0 - 6) / 9.); gi <= chao_((x0 + 21) / 9.); gi++) for (int gj = chao_((z0 - 6) / 9.); gj <= chao_((z0 + 21) / 9.); gj++) {
		auto s = [&](int k) { return acaso(seed + 700 + k, gi, gj); }; if (s(0) > .6) continue; int X = gi * 9 + 2 + inteiro(s(1) * 5), Z = gj * 9 + 2 + inteiro(s(2) * 5); Col k = coluna(X, Z); if (k.bio != BIO::SUMIDOURO || k.agua || k.sumi > .62) continue; por(X, k.h + 1, Z, B::arv_lume); for (int y = 2; y <= ALTO[B::arv_lume]; y++) por(X, k.h + y, Z, B::caule_lume); copas = std::max(copas, k.h + 10);
	}
	if (v3) for (int i = 256; i < CELULAS - 256; i++) { int d = b[i]; if (!ARVORE[d] || TRONCO[d]) continue; int apoio = b[ARVORE[d] >= A::teto_c && ARVORE[d] <= A::teto_a ? i + 256 : i - 256]; if (TIPOS[apoio] != 1 || ARVORE[apoio]) b[i] = 0; }
	int topo = 0;
	for (int z = 0; z < 16; z++) for (int x = 0; x < 16; x++) {
		const Col &c = cols[x + z * 16]; const int h = (int)c.h, bio = c.bio, i = x | z << 4, wx = x0 + x, wz = z0 + z; int chao = b[i | h << 8]; const double a = acaso(seed + 2, wx, wz), w = R.n2(wx / 23., wz / 23. + 70); auto em = [&](int y) -> Bl & { return b[i | y << 8]; };
		if (MIXA[chao] >= 0) { int d = MIXD[chao], q = d > 2 ? MIXC[chao] : d < 2 ? MIXA[chao] : acaso(seed + 78, wx, wz) < .5 ? MIXA[chao] : MIXC[chao]; chao = CLIMA[q]; }
		if (v2 && bio == 3 && h > MAR + 1 && chao == B::relva_neve && a > .9965 && R.n2(wx / 55., wz / 55.) > .15) for (int y = 1, alt = 3 + inteiro(std::fmod(a * 1e5, 7)); y <= alt && h + y < H; y++) if (!em(h + y)) em(h + y) = B::gelo;
		if (bio == BIO::TOXICO && !c.poca && TIPOS[chao] == 1 && !em(h + 1)) { double q = acaso(seed + 530, wx, wz), moita = R.n2(wx / 13. + 8, wz / 13. - 3); if (q < .006) em(h + 1) = B::arv_olho; else if (q < .016) em(h + 1) = B::arv_dedos; else if (q < .045 && moita > .2) em(h + 1) = B::arv_ampola; }
		if ((h > MAR || bio == BIO::SUMIDOURO) && em(h + 1) == 0) {
			int p = 0; if (chao == B::relva) p = a < .1 + w * .25 ? B::capim : a > .985 ? B::flor_ambar : a > .975 ? B::arbusto : a > .97 ? B::flor_lilas : 0; else if (chao == B::relva_ouro) p = a < .08 ? B::capim : a > .985 ? B::flor_lilas : a > .976 ? B::arbusto : 0;
			else if (chao == B::areia && bio == 2 && a > .991) { int n = 1 + inteiro(std::fmod(a * 1e4, 3)); for (int y = 1; y <= n; y++) if (!em(h + y)) em(h + y) = B::espinheiro; }
			double mancha = R.n2(wx / 9. + 31, wz / 9. - 57), solto = acaso(seed + 6, wx, wz);
			if ((!p || p == B::capim) && !em(h + 1)) {
				int m = 0; if (h <= MAR + 2 && (chao == B::relva || chao == B::relva_ouro) && solto < .4) { static const int V[8][2] = { { 3, 0 }, { -3, 0 }, { 0, 3 }, { 0, -3 }, { 6, 0 }, { -6, 0 }, { 0, 6 }, { 0, -6 } }; for (auto &v : V) if (coluna(wx + v[0], wz + v[1]).h <= MAR) { m = B::junco; break; } }
				if (!m && mancha > .22 && solto < .5) { if (chao == B::areia) m = h <= MAR + 2 ? B::grama_praia : bio == 2 ? B::capim_seco : 0; else if (chao == B::relva_neve) m = B::tufo_gelo; else if (bio == 1 && (chao == B::relva || chao == B::relva_ouro)) m = B::samambaia; else if (bio == 0 && chao == B::relva) m = B::trevo; } if (m) p = m;
			}
			if (v4) {
				if (bio == BIO::SUMIDOURO && !c.agua && (chao == B::relva || chao == B::rocha_musgo)) p = solto < .12 ? B::samambaia : solto < .2 ? B::capim : solto < .27 ? B::musgo_lume : solto < .3 ? B::flor_abissal : solto < .32 ? B::cogumelo : p;
				else { int flor = chao == B::relva && bio == 1 ? B::brasa_flor : chao == B::relva_ouro ? B::brasa_flor : chao == B::areia && bio == 2 ? B::sol_seco : chao == B::relva_neve && bio == 3 ? B::estrela_gelo : chao == B::limo && bio == BIO::TOXICO ? B::flor_fel : 0; if (flor && (!p || p == B::capim) && R.n2(wx / 7. - 190, wz / 7. + 44) > .5 && solto < .34) p = flor; }
			}
			if (p) em(h + 1) = (Bl)p;
			else if (!em(h + 1)) { double q = acaso(seed + 5, wx, wz); bool sombra = false; if (bio == 0 && chao == B::relva && q < .07) for (auto &l : lumeiras) if (hipot(l.first - x0 - x, l.second - z0 - z) <= 3.2) { sombra = true; break; } if (sombra) em(h + 1) = B::cogu_pao; else if (bio == 1 && (chao == B::relva || chao == B::relva_ouro) && q < .014) em(h + 1) = B::cogu_amargo; }
		}
		const double nivel_ = bio == BIO::SUMIDOURO ? c.agua : MAR; const bool queda = bio == BIO::SUMIDOURO && nivel_ - h > 4;
		if (!queda && h < nivel_ - 1 && em(h + 1) == B::agua) {
			double d = nivel_ - h, v = acaso(seed + 41, wx, wz), moita = R.n2(wx / 17. + 60, wz / 17. - 9);
			if (d >= 4 && moita < -.25 && v < .14) em(h + 1) = B::coral; else if (v < .03 + std::max(0.0, moita) * .32) { int alto = 1 + inteiro(acaso(seed + 42, wx, wz) * std::min(5.0, d - 1)); for (int y = 1; y <= alto && em(h + y) == B::agua; y++) em(h + y) = B::alga; } else if (v > .86) em(h + 1) = B::capim_mar;
		}
		for (int y = 8; y < std::min(h - 6, 50); y++) if (!em(y) && em(y - 1) == B::rocha) { double q = acaso(seed + 3 + y, wx, wz); if (q <= .985 && R.n2(wx / 7. + y, wz / 7. - y) > .32 && acaso(seed + 7 + y, wx, wz) < .4) em(y) = B::musgo_lume; if (q > .985) em(y) = y < 26 && q > .993 ? B::cristal : y < 22 && q < .987 ? B::cogu_amargo : B::cogumelo; }
		for (int y = H - 1; y > topo; y--) if (em(y)) { topo = y; break; }
	}
	// Degradê da pedra à vista nas cavernas e no sumidouro: só repinta a rocha a até 2 blocos de um vazio.
	{
		auto vazio = [&](int x, int y, int z) { return x >= 0 && x < 16 && z >= 0 && z < 16 && !b[x | z << 4 | y << 8]; };
		for (int z = 0; z < 16; z++) for (int x = 0; x < 16; x++) {
			const Col &c = cols[x + z * 16]; const bool sumi = c.bio == BIO::SUMIDOURO; const double teto = std::min(HA - 14., sumi ? std::max(c.h, c.borda) + 1 : c.h - 3);
			for (int y = 2; y < teto; y++) {
				Bl &q = b[x | z << 4 | y << 8]; if (q != B::rocha) continue; bool visto = false; for (int d = 1; d <= 2 && !visto; d++) visto = vazio(x - d, y, z) || vazio(x + d, y, z) || vazio(x, y, z - d) || vazio(x, y, z + d) || vazio(x, y + d, z) || vazio(x, y - d, z); if (!visto) continue;
				const int X = x0 + x, Z = z0 + z; const double grao = (acaso(seed + 407 + y, X, Z) - .5) * .14, alto = (sumi ? passo(c.fundo, c.borda, y) : passo(8, MAR + 8, y)) + R.n3(X / 19. + 61, y / 13., Z / 19. - 17) * .3 + grao, p = R.n3(X / 9. - 33, y / 8. + 5, Z / 9. + 29) + grao;
				if (R.n3(X / 5. + 71, y / 5., Z / 5. - 53) > .66) q = B::basalto;
				else if (alto < .35) q = p > .24 ? B::pedra : p < -.3 ? B::cascalho : B::rocha;
				else if (alto < .7) q = p > .3 ? B::rocha_musgo : p > .06 ? B::cascalho : p < -.3 ? B::pedra : B::rocha;
				else q = p > .02 ? B::rocha_musgo : p < -.3 ? B::cascalho : B::rocha;
			}
		}
	}
	double t = topo;
	{ double q = 0; for (auto s : sinosPerto(x0 + 8, z0 + 8)) if (std::abs(s->x - x0 - 8) < 16 && std::abs(s->z - z0 - 8) < 21) q = std::max(q, erguerSino(*s, o)); for (auto s : tocasPerto(x0 + 8, z0 + 8)) if (hipot(s->x - x0 - 8, s->z - z0 - 8) < s->d + 32) q = std::max(q, cavarToca(*s, o)); t = std::max(t, q); }
	{ const Cratera *l = crateraEm(x0 + 8, z0 + 8); if (l && l->anel && hipot(l->x - x0 - 8, l->z - z0 - 8) < R_RAMPA + 12) t = std::max(t, abrirCratera(*l, o)); }
	{ double q = 0; for (auto s : observatoriosPerto(x0 + 8, z0 + 8)) if (std::abs(s->x - x0 - 8) < 46 && std::abs(s->z - z0 - 8) < 46) q = std::max(q, erguerObs(*s, o)); t = std::max(t, q); }
	paisagem(o);
	return (int)std::max(t, copas);
}
