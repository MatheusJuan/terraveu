// O gerador do mundo: porte de gerador(), em src/nucleo.js, função por função e com os mesmos nomes. A ordem dos sorteios é parte do mundo: não reordene.
// Um Gerador guarda memórias (minas, cavernas, raros), então cada linha de execução usa o seu.
#pragma once
#include "conta.hpp"
#include <memory>
#include <unordered_set>

namespace BIO { enum : int { CAMPINA, RUBRO, DUNAS, GEADA, PICO, PRAIA, TOXICO, VULCAO, SUMIDOURO }; }
struct Col { // o que não foi preenchido vale como undefined no original
	double h = 0; int bio = 0; double serra = 0; int neve = -1; /* -1: não informa */ int de = 0, para = 0; double mis = 0, pesos[4] = { 0, 0, 0, 0 }; bool frio = false, mar = false; double mesa = 0, oasis = 0;
	bool brasa = false; int solo = 0; /* bloco do chão do vulcão; 0: não informa */ double lava = 0, vul = -1; bool centro = false; double cx = 0, cz = 0; bool poca = false; double tox = -1, raioT = 0, mancha_t = 0, fundo = 0, borda = 0, sumi = -1, agua = 0, bico = 0;
};
struct Raro { double x, z, raio, borda = 0, fundo = 0, queda = 0; };
struct Seg { int x, z, dx, dz, n; bool fim; int sobe; };
struct Mina { int x, z; double h; int y; std::vector<Seg> seg; int andar = 0; };
struct Sala { int x, z, y; double ax, az, alto; int cor; /* 0 c, 1 v, 2 a */ int tipo; /* 0 cristal, 1 vila, 2 lago */ double ent[3], pe[3]; i64 sem; };
struct Obra { int x, z; double h; int tipo; /* 0 ruína, 1 fazendeiro, 2 minerador */ };
struct Arv { int x, z; double h; int bio; };
struct Sino { int x, z; double h; };
struct Toca { int x, z; double y, h, d, dx, dz; };
struct Pouso { double x, z, a; };
struct Cratera { double x, z, y, giro; bool tem, anel; Pouso pousos[3]; };
struct Obs { int x, z; double y; int dx, dz; };
template <class T> struct Talvez { bool feito = false; std::shared_ptr<T> v; };

struct Gerador {
	i64 seed; int versao; bool v2, v3, v4; int HA; Ruido R; std::unordered_set<i64> protege[4]; // chefes, fenix, guardiao, blocos
	std::unordered_map<i64, Talvez<Mina>> minas; std::unordered_map<i64, Talvez<Sala>> salas; std::unordered_map<i64, Talvez<Obra>> estruturas; std::unordered_map<i64, Talvez<Raro>> raros[3]; std::unordered_map<i64, std::vector<Arv>> bosques;
	std::unordered_map<i64, Talvez<Sino>> sinos; std::unordered_map<i64, Talvez<Toca>> tocas; std::unordered_map<i64, Talvez<Cratera>> crateras, celas; std::unordered_map<i64, Talvez<Obs>> observatorios;
	enum { CHEFES, FENIX, GUARDIAO, BLOCOS }; enum { VUL, TOX, SUM };
	Gerador(i64 s, int v) : seed((int32_t)s), versao(v), v2(v >= 2), v3(v >= 3), v4(v >= 4), HA(v >= 3 ? H : 96), R((int32_t)s) {}
	static i64 par(i64 a, i64 b) { return (a + (1ll << 31)) << 32 | (uint32_t)(b + (1ll << 31)); }
	bool livre(int f, i64 x, i64 z, i64 raio) const { if (protege[f].empty()) return true; for (i64 a = (x - raio) >> 4; a <= (x + raio) >> 4; a++) for (i64 b = (z - raio) >> 4; b <= (z + raio) >> 4; b++) if (protege[f].count(chave(a, b))) return false; return true; }

	/* ---------- colunas ---------- */
	Col colunaV1(double x, double z) const {
		double cont = R.fbm(x / 330, z / 330, 4), ero = R.n2(x / 270 + 40, z / 270 - 80), crista = 1 - std::fabs(R.fbm(x / 150 - 7, z / 150 + 31, 4)) * 2.6, m = passo(.08, .5, ero + cont * .5), col = R.fbm(x / 62 + 9, z / 62, 3);
		double h = MAR + 5 + cont * 34 + col * 11 + m * std::max(0.0, crista) * 40, temp = R.n2(x / 360 + 200, z / 360) + R.n2(x / 60, z / 60 + 50) * .08, umi = R.n2(x / 300 - 90, z / 300 + 130);
		int bio = temp > .2 && umi < .18 ? BIO::DUNAS : temp < -.2 ? BIO::GEADA : umi > .02 ? BIO::RUBRO : BIO::CAMPINA; if (bio == BIO::DUNAS && h > MAR + 3) h += std::fabs(R.n2(x / 34, z / 21)) * 5;
		h = std::max(6.0, std::min(HA - 12.0, arred(h))); if (h <= MAR + 1) bio = BIO::PRAIA; else if (h > MAR + 29) bio = BIO::PICO; Col c; c.h = h; c.bio = bio; return c;
	}
	static double rampa(double d) { return passo(-.085, .085, d); }
	struct Clima { double terra, seco; };
	Clima climaEm(double x, double z) const {
		double wx = x + R.n2(x / 130 + 7, z / 130) * 55, wz = z + R.n2(x / 130 - 3, z / 130 + 11) * 55, terra = passo(-.2, .02, R.fbm(wx / 900, wz / 900, 4) + .08), temp = R.n2(wx / 950 + 200, wz / 950) * 1.15, umi = R.n2(wx / 850 - 90, wz / 850 + 130) * 1.15; return { terra, rampa(temp - .2) * rampa(.18 - umi) };
	}
	static double TAM(int t) { return t == VUL ? 480 : t == TOX ? 520 : 330; }
	const Raro *raro(int tipo, i64 i, i64 j) {
		i64 k_ = par(i, j); { auto it = raros[tipo].find(k_); if (it != raros[tipo].end()) return it->second.v.get(); }
		auto guarda = [&](std::shared_ptr<Raro> r) { auto &t = raros[tipo][k_]; t.feito = true; t.v = r; return r.get(); };
		if (tipo == TOX && acaso(seed + 302, i, j) > .7) return guarda(nullptr); if (tipo == SUM && acaso(seed + 305, i, j) > .85) return guarda(nullptr);
		double T_ = TAM(tipo), raio = tipo == VUL ? 82 : tipo == SUM ? 36 + acaso(seed + 303, i, j) * 8 : 78 + acaso(seed + 303, i, j) * 24; std::shared_ptr<Raro> r; static const double V[9][2] = { { 0, 0 }, { 1, 0 }, { -1, 0 }, { 0, 1 }, { 0, -1 }, { .7, .7 }, { -.7, .7 }, { .7, -.7 }, { -.7, -.7 } };
		for (int k = 0; k < 14 && !r; k++) {
			double x = arred((i + .2 + acaso(seed + 310 + k, i, j) * .6) * T_), z = arred((j + .2 + acaso(seed + 340 + k, i, j) * .6) * T_); bool todos = true;
			for (int q = 0; q < 9 && todos; q++) { Clima c = climaEm(x + V[q][0] * raio * 1.15, z + V[q][1] * raio * 1.15); todos = tipo == SUM ? c.terra > .9 && c.seco < .25 : tipo == VUL ? c.terra < (q ? .6 : .15) : c.terra > .9 && c.seco > .75; }
			if (!todos) continue;
			if (tipo == SUM) {
				double lo = 1e9, hi = -1e9; for (int q = 0; q < 5; q++) { double h = comum(x + V[q][0] * raio, z + V[q][1] * raio).h; lo = std::min(lo, h); hi = std::max(hi, h); }
				if (lo > MAR + 5 && hi < MAR + 40 && hi - lo < 12) { double prof = std::min(32.0, lo - 14); r = std::make_shared<Raro>(Raro{ x, z, raio, lo, lo - prof, acaso(seed + 304, i, j) * 6.2832 }); }
			} else r = std::make_shared<Raro>(Raro{ x, z, raio });
		}
		return guarda(r);
	}
	struct Perto { const Raro *r = nullptr; double t = 0, a = 0; };
	Perto perto(int tipo, double x, double z) {
		double T_ = TAM(tipo); const Raro *r = raro(tipo, (i64)std::floor(x / T_), (i64)std::floor(z / T_)); if (!r) return {}; double d = hipot(x - r->x, z - r->z); if (d > r->raio * 1.4) return {};
		return { r, d / r->raio * (1 + R.n2(x / 23 + (tipo == VUL ? 5 : 90), z / 23) * .17), std::atan2(z - r->z, x - r->x) };
	}
	Col sumido(double x, double z, const Col &c, const Perto &s) const {
		const Raro &r = *s.r; double t = s.t, P = 7, dx = x - r.x, dz = z - r.z, giro = s.a - r.queda, lado = std::sin(giro) * hipot(dx, dz); bool frente = std::cos(giro) > 0, bica = frente && std::fabs(lado) < 1.9 && t > .52 && t < 1.14;
		if (t >= 1) { Col o = c; o.h = arred(lerp_(r.borda, c.h, passo(1, 1.28, t))); return o; }
		Col o = c; o.bio = BIO::SUMIDOURO; o.mis = 0; o.mar = false; o.mesa = 0; o.oasis = 0; o.frio = false; o.fundo = r.fundo; o.borda = r.borda; o.sumi = t; o.centro = true; o.cx = r.x; o.cz = r.z;
		double prof = r.borda - r.fundo, ang = (s.a + PI) / 6.2832, bruta = std::min(1.0, (1 - t) / .46) * (prof + P), desce = std::max(0.0, std::min(prof, arred(std::floor((bruta - ang * P) / P) * P + ang * P))), h = desce ? r.borda - desce : arred(lerp_(r.borda, c.h, passo(.9, 1, t))), agua = 0;
		bool lago = t < .34 + R.n2(x / 9 + 60, z / 9) * .09; if (desce >= prof && (lago || (frente && std::fabs(lado) < 4.5 && t < .56))) { h = r.fundo - 3; agua = r.fundo - 1; }
		if (frente && std::fabs(lado) < 1.9 && t > .46 && t <= .52) { h = r.fundo - 3; agua = r.borda - 1; }
		if (bica) { if (h > r.borda - 5) { o.h = r.borda - 2; o.agua = r.borda - 1; return o; } o.h = h; o.agua = agua; o.bico = r.borda; return o; } o.h = h; o.agua = agua; return o;
	}
	bool naCratera(double x, double z, double folga) { if (!v4) return false; Perto s = perto(SUM, x, z); return s.r && s.t < 1.1 + folga / s.r->raio; }
	Col especial(double x, double z, const Col &c) {
		if (v4) { Perto s = perto(SUM, x, z); if (s.r && s.t < 1.28) return sumido(x, z, c, s); }
		Perto v = perto(VUL, x, z);
		if (v.r && v.t < 1.18) {
			double t = v.t, h, lava = 0; bool brasa = false, rubro = false, agulha = false;
			if (t < .11) { h = MAR + 33; lava = MAR + 38; brasa = true; }
			else if (t < .56) { h = MAR + 5 + arred(std::pow(1 - (t - .11) / .45, 1.45) * 37 + R.n2(x / 7, z / 7) * 1.6); double veio = std::fabs(std::sin(v.a * 2.5 + R.n2(x / 19, z / 19) * 2.4)), largo = std::cos(v.a - 1.9); if (veio < .1 + t * .12 || (largo > .93 && t > .2)) { h -= 1; brasa = true; } else rubro = veio < .24 + t * .2 || (largo > .86 && t > .2); }
			else if (t < .88) {
				h = MAR + 4; double P_ = 9; i64 ci = (i64)std::floor(x / P_), cj = (i64)std::floor(z / P_); double d1 = 1e9, d2 = 1e9;
				for (int a = -1; a <= 1; a++) for (int b = -1; b <= 1; b++) { double d = hipot(x - (ci + a + acaso(seed + 401, ci + a, cj + b)) * P_, z - (cj + b + acaso(seed + 402, ci + a, cj + b)) * P_); if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) d2 = d; }
				const bool quente = R.n2(x / 40 + 60, z / 40) > -.25; if (d2 - d1 < 1.1 && quente) brasa = true; else rubro = quente && d2 - d1 < 2.1; double G = 17; i64 gi = (i64)std::floor(x / G), gj = (i64)std::floor(z / G);
				if (acaso(seed + 403, gi, gj) < .3) { double d = hipot(x - (gi + .5) * G, z - (gj + .5) * G), larg = 2.5 + acaso(seed + 404, gi, gj) * 2.5; if (d < larg) { h += arred((6 + acaso(seed + 405, gi, gj) * 13) * std::pow(1 - d / larg, .8)); brasa = false; agulha = true; } }
			} else h = arred(lerp_(MAR + 4, c.h, passo(.88, 1.18, t)));
			// Degradê do chão, do centro para a praia: preto, barro em brasa apagada, cinza de pedra, terra e areia.
			const double grao = (acaso(seed + 406, (i64)x, (i64)z) - .5) * .1, g = t + R.n2(x / 13 - 40, z / 13 + 9) * .13 + grao, mancha = R.n2(x / 6 + 17, z / 6 - 71) + grao * 2; int solo;
			if (agulha) solo = mancha > .42 ? B::rocha : B::escoria;
			else if (rubro) solo = mancha > 0 ? B::barro : B::escoria;
			else if (t < .56) { const double faixa = std::sin(v.a * 9 + R.n2(x / 11, z / 11) * 2) + mancha; solo = t > .22 && faixa > .95 ? B::rocha : t > .34 && faixa < -.95 ? B::barro : mancha > .3 ? B::cinza : B::escoria; }
			else if (g < .74) solo = mancha > .5 ? B::barro : mancha > .15 ? B::cinza : B::escoria;
			else if (g < .85) solo = mancha > .05 ? B::barro : mancha > -.3 ? B::terra : B::escoria;
			else if (g < .95) solo = mancha > .18 ? B::rocha : mancha > -.2 ? B::cascalho : B::cinza;
			else solo = h <= MAR + 2 ? (mancha > -.25 ? B::areia : B::cascalho) : mancha > .2 ? B::cascalho : mancha > -.2 ? B::terra : B::rocha;
			Col o = c; o.h = std::max(6.0, std::min(HA - 12.0, h)); if (t < 1.02) { o.solo = solo; o.bio = BIO::VULCAO; o.mis = 0; o.mar = false; o.mesa = 0; o.oasis = 0; o.frio = false; o.brasa = brasa; o.lava = lava; o.vul = t; o.centro = true; o.cx = v.r->x; o.cz = v.r->z; } return o;
		}
		Perto p = perto(TOX, x, z);
		if (p.r && p.t < 1.3 && c.h > MAR - 3) {
			Col o = c; if (p.t < 1) { double plano = MAR + 5 + R.n2(x / 31, z / 31) * 3.2; bool poca = R.n2(x / 17 + 44, z / 17 - 71) > .42; double h = arred(lerp_(plano, c.h, passo(.7, 1, p.t))); if (poca && p.t < .8) h -= 1; o.h = h; o.bio = BIO::TOXICO; o.mis = 0; o.mesa = 0; o.oasis = 0; o.frio = false; o.poca = poca && p.t < .8; o.tox = p.t; o.centro = true; o.cx = p.r->x; o.cz = p.r->z; o.raioT = p.r->raio; return o; }
			o.mancha_t = (1.3 - p.t) / .3; return o;
		}
		return c;
	}
	Col coluna(double x, double z) { return v2 ? especial(x, z, comum(x, z)) : colunaV1(x, z); }
	Col comum(double x, double z) const {
		double wx = x + R.n2(x / 130 + 7, z / 130) * 55 + R.n2(x / 37, z / 37 + 3) * 12, wz = z + R.n2(x / 130 - 3, z / 130 + 11) * 55 + R.n2(x / 37 + 9, z / 37) * 12, cont = R.fbm(wx / 900, wz / 900, 4) + .08, terra = passo(-.2, .02, cont);
		double col = R.fbm(x / 62 + 9, z / 62, 3), ero = R.n2(x / 270 + 40, z / 270 - 80), crista = 1 - std::fabs(R.fbm(x / 150 - 7, z / 150 + 31, 4)) * 2.6, m = passo(.08, .5, ero + cont * .5), hTerra = MAR + 4 + std::max(0.0, cont) * 26 + col * 9 + m * std::max(0.0, crista) * 40;
		double ilha = R.fbm(wx / 105 + 500, wz / 105 - 300, 3), sobe = passo(.04, .32, ilha), hMar = lerp_(MAR - 13 + col * 6, MAR + 2 + std::max(0.0, ilha - .18) * 55 + col * 4, sobe), h = lerp_(hMar, hTerra, terra), grao = R.n2(x / 70, z / 70 + 50) * .035;
		double temp = R.n2(wx / 950 + 200, wz / 950) * 1.15 + grao, umi = R.n2(wx / 850 - 90, wz / 850 + 130) * 1.15 - grao, wD = rampa(temp - .2) * rampa(.18 - umi), wG = rampa(-.2 - temp), resto = std::max(0.0, 1 - wD - wG), wR = resto * rampa(umi - .02); double pesos[4] = { resto - wR, wR, wD, wG };
		int a = 0, c = 1; if (pesos[c] > pesos[a]) { a = 1; c = 0; } for (int i = 2; i < 4; i++) { if (pesos[i] > pesos[a]) { c = a; a = i; } else if (pesos[i] > pesos[c]) c = i; } double soma = pesos[a] + pesos[c], mis = pesos[c] / (soma ? soma : 1);
		double lago = R.n2(x / 48 + 800, z / 48 - 450), brejo = passo(.08, .36, R.n2(x / 210 - 33, z / 210 + 71)) * terra, mesa = 0, oasis = 0; h += pesos[0] * R.n2(x / 90 + 30, z / 90) * 5;
		double poca = pesos[0] * passo(.42, .6, lago) + pesos[1] * passo(.1, .3, R.n2(x / 30 + 60, z / 30 - 20)) + pesos[3] * passo(.3, .5, lago);
		h = lerp_(h, MAR + 1.6 + col * 1.5, std::min(1.0, pesos[1] * 1.15) * passo(MAR + 24, MAR + 10, h) * brejo); h = lerp_(h, MAR - 3, std::min(1.0, poca * passo(MAR + 15, MAR + 8, h) * brejo));
		if (wD > 0) {
			h += wD * std::fabs(R.n2(x / 46, z / 24 + R.n2(x / 90, z / 90) * 2)) * 8; double q = R.n2(x / 105 - 640, z / 105 + 77); if (q > .3 && terra > .9) { mesa = passo(.3, .36, q) + passo(.46, .5, q); h += wD * mesa * 9; }
			double o = R.n2(x / 90 + 910, z / 90 + 55); if (o > .42 && !mesa && terra > .9) { oasis = passo(.42, .62, o) * wD; h = lerp_(h, MAR - 2, oasis); }
		}
		double serra = 0; if (v3) { serra = passo(.04, .4, R.n2(wx / 620 + 71, wz / 620 - 19)) * terra * terra; if (serra > 0) { double cr = 1 - std::fabs(R.fbm(x / 210 + 13, z / 210 - 57, 4)) * 2.3, det = R.fbm(x / 46, z / 46 + 90, 3); h += serra * (6 + std::pow(std::max(0.0, cr), 2.0) * 70 + det * 10); double t = h / 9, f = t - std::floor(t); h = lerp_(h, (std::floor(t) + passo(.28, .72, f)) * 9, serra * .55); } }
		h = std::max(6.0, std::min(v3 ? H - 10.0 : HA - 12.0, arred(h))); double linhaNeve = MAR + 62 + R.n2(x / 40, z / 40) * 9; int bio = a; if (h <= MAR + 1) bio = BIO::PRAIA; else if (h > MAR + (v3 ? 44 : 29)) bio = BIO::PICO;
		Col o; o.h = h; o.bio = bio; o.serra = serra; o.neve = v3 ? (h > linhaNeve || bio == BIO::GEADA) : -1; o.de = a; o.para = c; o.mis = mis; for (int i = 0; i < 4; i++) o.pesos[i] = pesos[i]; o.frio = wG > .5; o.mar = terra < .5; o.mesa = mesa; o.oasis = oasis; return o;
	}
	inline void bruto(double x, double y, double z, double *o) const { o[0] = R.n3(x / 40, y / 24, z / 40); o[1] = R.n3(x / 40 + 71, y / 24 + 13, z / 40 - 37); o[2] = R.n3(x / 58 - 19, y / 27, z / 58 + 83); }
	static bool oco(double a, double b, double c, double y, double h, bool mar) { if (y < 2 || y > h) return false; if (mar && y > h - 7) return false; return a * a + b * b < lerp_(.017, .006, std::min(1.0, y / 70)) || (y < 34 && c > .36 + y * .004); }
	bool cavado(double x, double y, double z) {
		double h = coluna(x, z).h, X = std::floor(x / 4) * 4, Y = (int)y & ~3, Z = std::floor(z / 4) * 4, v[3] = { 0, 0, 0 }, o[3];
		for (int i = 0; i < 8; i++) { bruto(X + (i & 1) * 4, Y + (i >> 1 & 1) * 4, Z + (i >> 2) * 4, o); double p = (i & 1 ? (x - X) / 4 : 1 - (x - X) / 4) * (i & 2 ? (y - Y) / 4 : 1 - (y - Y) / 4) * (i & 4 ? (z - Z) / 4 : 1 - (z - Z) / 4); for (int k = 0; k < 3; k++) v[k] += o[k] * p; } return oco(v[0], v[1], v[2], y, h, h <= MAR + 2);
	}
	const std::vector<Arv> &arvoresDe(i64 cx, i64 cz) {
		i64 k = chave(cx, cz); auto it = bosques.find(k); if (it != bosques.end()) return it->second; std::vector<Arv> l; Sorteio rr(mistura(seed ^ 0x2a11, cx, cz)); int bx = (int)cx * 16, bz = (int)cz * 16; static const double D[9] = { .2, .55, .025, .42, 0, 0, 0, 0, 0 };
		for (int n = 0; n < 9; n++) {
			int x = bx + inteiro(rr() * 16), z = bz + inteiro(rr() * 16); double q = rr(); rr(); rr(); Col c = coluna(x, z); double h = c.h; int bio = c.bio;
			if (v2 && bio < 4) { double s = acaso(seed + 91, x, z); int k_ = 0; while (k_ < 3 && (s -= c.pesos[k_]) > 0) k_++; bio = k_; }
			if (v2 && bio == 1 && h < MAR + 10 && R.n2(x / 30. + 60, z / 30. - 20) > -.02 && R.n2(x / 210. - 33, z / 210. + 71) > .2) continue;
			double dens = (bio == 1 ? (v2 ? .55 : .75) : D[bio]) * (.55 + R.n2(x / 48. + 5, z / 48.) * 1.6); if (q > dens || (bio == 2 && h <= MAR + 2) || cavado(x, h, z)) continue; l.push_back({ x, z, h, bio });
		}
		if (bosques.size() > 6000) bosques.clear(); return bosques[k] = std::move(l);
	}

	/* ---------- minas, cavernas e obras ---------- */
	static const int REG = 112, CAV = 176, EST = 128;
	const Mina *mina(i64 rx, i64 rz) {
		i64 k = par(rx, rz); { auto it = minas.find(k); if (it != minas.end()) return it->second.v.get(); }
		Sorteio r(mistura(seed ^ 0x51f3, rx, rz)); std::shared_ptr<Mina> m; int x = (int)rx * REG + 24 + inteiro(r() * 64), z = (int)rz * REG + 24 + inteiro(r() * 64); Col c = coluna(x, z); bool pode = r() < .75 && c.h > MAR + 3 && c.bio != BIO::PICO && !naCratera(x, z, 70);
		if (pode && v3) for (const Sala *s : cavernasPerto(x, z)) if (hipot(x - s->x, z - s->z) < std::max(s->ax, s->az) + 14) { pode = false; break; }
		if (pode) {
			m = std::make_shared<Mina>(); m->x = x; m->z = z; m->h = c.h; m->y = 13 + inteiro(r() * 9);
			std::function<void(int, int, int, int)> anda = [&](int x_, int z_, int dir, int prof) {
				static const int DX[4] = { 1, -1, 0, 0 }, DZ[4] = { 0, 0, 1, -1 }; int n = 9 + inteiro(r() * (v3 ? 16 : 12)), dx = DX[dir], dz = DZ[dir], X = x_ + dx * n, Z = z_ + dz * n; bool fim = prof >= 3 || r() < .25; bool bau = fim && r() < .8; m->seg.push_back({ x_, z_, dx, dz, n, bau, 0 });
				if (!fim) { int d3[3] = { dir < 2 ? 2 : 0, dir < 2 ? 3 : 1, dir }; for (int d : d3) if (r() < .6) anda(X, Z, d, prof + 1); }
			};
			for (int d = 0; d < 4; d++) if (d < 2 || r() < .6) anda(x, z, d, 0); if (std::none_of(m->seg.begin(), m->seg.end(), [](const Seg &s) { return s.fim; })) m->seg.back().fim = true;
			if (v3) { m->andar = (int)m->seg.size(); for (int d = 0; d < 4; d++) { bool q = r() < .6; if (q || d == 0) anda(x, z, d, 1); } for (size_t i = 0; i < m->seg.size(); i++) m->seg[i].sobe = (int)i >= m->andar ? 8 : 0; }
			std::vector<Seg *> f; for (Seg &s : m->seg) if (s.fim) f.push_back(&s); for (size_t i = 1; i + 1 < f.size(); i++) f[i]->fim = false;
			bool cai = false; for (const Seg &s : m->seg) for (double q : { 0., .25, .5, .75, 1. }) if (!cai && naCratera(s.x + s.dx * s.n * q, s.z + s.dz * s.n * q, 6)) cai = true; if (cai) m = nullptr;
		}
		auto &t = minas[k]; t.feito = true; t.v = m; return m.get();
	}
	std::vector<const Mina *> minasPerto(double x, double z) { i64 rx = (i64)std::floor(x / REG), rz = (i64)std::floor(z / REG); std::vector<const Mina *> l; for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) if (const Mina *m = mina(rx + i, rz + j)) l.push_back(m); return l; }
	const Sala *caverna(i64 rx, i64 rz) {
		i64 k = par(rx, rz); { auto it = salas.find(k); if (it != salas.end()) return it->second.v.get(); } std::shared_ptr<Sala> s; Sorteio r(mistura(seed ^ 0x2c7b, rx, rz));
		if (v3 && r() < .8) {
			int x = (int)rx * CAV + 56 + inteiro(r() * 64), z = (int)rz * CAV + 56 + inteiro(r() * 64); double ax = 19 + r() * 13, az = 19 + r() * 13; int y = 8 + inteiro(r() * 6); double baixo = 999; static const double V[9][2] = { { 0, 0 }, { 1, 0 }, { -1, 0 }, { 0, 1 }, { 0, -1 }, { .7, .7 }, { -.7, .7 }, { .7, -.7 }, { -.7, -.7 } };
			for (auto &v : V) baixo = std::min(baixo, coluna(x + arred(v[0] * ax), z + arred(v[1] * az)).h); double alto = std::min(36.0, baixo - y - 7), q = r(); int cor = inteiro(r() * 3); double giro = r() * 6.283;
			if (baixo > MAR + 3 && alto >= 18 && !naCratera(x, z, std::max(ax, az) + 16)) for (int i = 0; i < 12 && !s; i++) {
				double ang = giro + i * .5236, bx = x + std::cos(ang) * ax * .8, bz = z + std::sin(ang) * az * .8;
				for (int longe = 24; longe <= 110 && !s; longe += 6) { double ex = arred(bx + std::cos(ang) * longe), ez = arred(bz + std::sin(ang) * longe); Col c = coluna(ex, ez); if (c.h > MAR + 2 && c.bio < BIO::TOXICO && longe >= (c.h - y) * 1.15) s = std::make_shared<Sala>(Sala{ x, z, y, ax, az, alto, cor, q < .4 ? 0 : q < .75 ? 1 : 2, { ex, c.h, ez }, { bx, y + 1., bz }, (int32_t)mistura(seed, rx, rz) }); }
			}
		}
		auto &t = salas[k]; t.feito = true; t.v = s; return s.get();
	}
	std::vector<const Sala *> cavernasPerto(double x, double z) { i64 rx = (i64)std::floor(x / CAV), rz = (i64)std::floor(z / CAV); std::vector<const Sala *> l; for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) if (const Sala *m = caverna(rx + i, rz + j)) l.push_back(m); return l; }
	const Obra *estrutura(i64 rx, i64 rz) {
		i64 k = par(rx, rz); { auto it = estruturas.find(k); if (it != estruturas.end()) return it->second.v.get(); } Sorteio r(mistura(seed ^ 0x3c6e, rx, rz)); double q = r(); std::shared_ptr<Obra> e; int x = (int)rx * EST + 16 + inteiro(r() * 96), z = (int)rz * EST + 16 + inteiro(r() * 96); Col c = coluna(x, z); double h = c.h; bool plano = true;
		for (auto &v : { std::pair<int, int>{ -4, -4 }, { 4, -4 }, { -4, 4 }, { 4, 4 } }) if (plano && std::fabs(coluna(x + v.first, z + v.second).h - h) > 2) plano = false;
		if (q < .6 && plano && h > MAR + 2 && c.bio != BIO::PICO && c.bio != BIO::PRAIA && c.bio < BIO::TOXICO && !naCratera(x, z, 14) && !cavado(x, h, z)) { bool perto_ = false; for (const Mina *m : minasPerto(x, z)) if (std::abs(m->x - x) < 16 && std::abs(m->z - z) < 16) perto_ = true; if (!perto_) e = std::make_shared<Obra>(Obra{ x, z, h, q < .38 ? 0 : q < .49 ? 1 : 2 }); }
		auto &t = estruturas[k]; t.feito = true; t.v = e; return e.get();
	}
	std::vector<const Obra *> estruturasPerto(double x, double z) { i64 rx = (i64)std::floor(x / EST), rz = (i64)std::floor(z / EST); std::vector<const Obra *> l; for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) if (const Obra *m = estrutura(rx + i, rz + j)) l.push_back(m); return l; }

	/* ---------- um chunk em obra ---------- */
	struct Obrando {
		Bl *b; int x0, z0;
		inline void por(double X, double Y, double Z, int id) { int x = (int)X - x0, z = (int)Z - z0, y = (int)Y; if (x < 0 || x > 15 || z < 0 || z > 15 || y < 1 || y >= H) return; b[x | z << 4 | y << 8] = (Bl)id; }
		template <class F> inline void por(double X, double Y, double Z, int id, F so) { int x = (int)X - x0, z = (int)Z - z0, y = (int)Y; if (x < 0 || x > 15 || z < 0 || z > 15 || y < 1 || y >= H) return; Bl &v = b[x | z << 4 | y << 8]; if (so((int)v)) v = (Bl)id; }
		inline void set(int X, double Y, int Z, int id) { int i = (X - x0) | (Z - z0) << 4 | (int)Y << 8; if (i >= 0 && i < CELULAS) b[i] = (Bl)id; }
		inline int get(int X, double Y, int Z) const { int i = (X - x0) | (Z - z0) << 4 | (int)Y << 8; return i >= 0 && i < CELULAS ? b[i] : 0; }
	};
	struct Chao { bool tem = false; double d, piso, teto; };
	Chao chaoDe(const Sala &s, int X, int Z) const {
		double d = hipot((X - s.x) / s.ax, (Z - s.z) / s.az) + R.n2(X / 11. + 5, Z / 11.) * .16; if (d >= 1) return {}; double pedra_ = s.tipo == 1 ? 0 : arred(R.n2(X / 8. - 40, Z / 8. + 9) * 1.6), borda = d > .74 ? arred((d - .74) * 14) : 0;
		return { true, d, s.y + borda + pedra_, s.y + arred(s.alto * std::sqrt(1 - d * d * .93) + R.n2(X / 7., Z / 7. + 31) * 3) };
	}
	void escavar(const Sala &s, Obrando &o) {
		static const int CRISTALAO[3] = { B::cristalao_c, B::cristalao_v, B::cristalao_a }, PENDENTE[3] = { B::pendente_c, B::pendente_v, B::pendente_a }; const int x = s.x, z = s.z, y = s.y, x0 = o.x0, z0 = o.z0, tipo = s.tipo; const double ax = s.ax, az = s.az, alto = s.alto;
		for (int lz = 0; lz < 16; lz++) for (int lx = 0; lx < 16; lx++) {
			int X = x0 + lx, Z = z0 + lz; Chao c = chaoDe(s, X, Z); if (!c.tem) continue; double d = c.d, piso = c.piso, teto = c.teto, lago = tipo == 2 ? passo(.72, .45, d + R.n2(X / 9., Z / 9.) * .2) : 0, fundoAgua = lago > 0 ? y - 1 - arred(lago * 4) : piso;
			for (double Y = std::max(2.0, fundoAgua + 1); Y <= teto; Y++) o.set(X, Y, Z, lago > 0 && Y <= y - 1 ? B::agua : 0);
			for (double Y = std::max(2.0, fundoAgua - 2); Y <= fundoAgua; Y++) o.set(X, Y, Z, lago > 0 ? B::lodo : Y == fundoAgua && R.n2(X / 6., Z / 6. + 77) > .25 ? B::rocha_musgo : B::rocha);
			double q = acaso(s.sem + 5, X, Z), grupo = R.n2(X / 13. + 3, Z / 13. - 8); static const int V[5][3] = { { 0, 0, 0 }, { 1, 0, 2 }, { -1, 0, 2 }, { 0, 1, 2 }, { 0, -1, 2 } };
			for (auto &v : V) { double t = acaso(s.sem + 9, X + v[0], Z + v[1]); if (t > .016) continue; int tam = 3 + inteiro(std::fmod(t * 1e4, 9)) - v[2]; for (int k = 0; k < tam; k++) o.set(X, teto - k, Z, B::rocha); }
			if (tipo != 1 && q > .986 && lago <= 0 && d < .8) for (int k = 1, tam = 2 + inteiro(std::fmod(q * 1e4, 4)); k <= tam; k++) o.set(X, piso + k, Z, B::rocha);
			bool farto = tipo == 0; if (lago <= 0 && !o.get(X, piso + 1, Z) && o.get(X, piso, Z)) { if (q < (farto ? (grupo > .12 ? .06 : .008) : .004)) o.set(X, piso + 1, Z, CRISTALAO[s.cor]); else if (tipo != 1 && q < .09) o.set(X, piso + 1, Z, q < .03 ? B::cristal : q < .05 ? B::cogumelo : B::musgo_lume); }
			if (!o.get(X, teto, Z) && acaso(s.sem + 13, X, Z) < (farto ? (grupo > 0 ? .05 : .01) : .008)) o.set(X, teto, Z, PENDENTE[s.cor]);
		}
		Sorteio rp(s.sem ^ 77);
		for (int i = 0; i < 5; i++) {
			double a = i * 1.256; a += rp(); double dist = .5 + rp() * .28; int px = (int)arred(x + std::cos(a) * ax * dist), pz = (int)arred(z + std::sin(a) * az * dist); double gr = 1.6 + rp() * 1.6;
			for (int X = px - 6; X <= px + 6; X++) for (int Z = pz - 6; Z <= pz + 6; Z++) {
				if (X < x0 || X > x0 + 15 || Z < z0 || Z > z0 + 15) continue; Chao c = chaoDe(s, X, Z); if (!c.tem) continue;
				for (double Y = std::max(2.0, c.piso - 1); Y <= c.teto; Y++) { double f = (Y - y) / alto, raio = gr * (.75 + 1.3 * std::pow(std::fabs(f - .45) * 1.7, 2.0)); if (hipot(X - px, Z - pz) <= raio) o.set(X, Y, Z, R.n3(X / 5., Y / 5, Z / 5.) > .3 ? B::rocha_musgo : B::rocha); }
			}
		}
		double ex = s.ent[0], eh = s.ent[1], ez = s.ent[2], bx = s.pe[0], by = s.pe[1], bz = s.pe[2]; int n = (int)std::ceil(hipot(bx - ex, bz - ez) * 1.5);
		for (int i = 0; i <= n; i++) {
			double t = (double)i / n, px = ex + (bx - ex) * t, pz = ez + (bz - ez) * t, py = arred(eh + 1 + (by - eh - 1) * t); if (px < x0 - 4 || px > x0 + 19 || pz < z0 - 4 || pz > z0 + 19) continue;
			for (double X = std::floor(px - 2); X <= px + 2; X++) for (double Z = std::floor(pz - 2); Z <= pz + 2; Z++) { if (hipot(X + .5 - px - .5, Z - pz) > 2.3) continue; for (double Y = py; Y <= py + 4; Y++) o.por(X, Y, Z, 0); o.por(X, py - 1, Z, B::pedra, [](int id) { return !OP[id]; }); }
			if (i % 14 == 6) o.por(arred(px), py, arred(pz) + 2, B::lanterna);
		}
		for (int a : { -3, 3 }) for (int k = 1; k <= 4; k++) o.por(ex + a, eh + k, ez, k < 4 ? B::viga : B::lanterna); if (tipo == 1) erguerVila(s, o);
	}
	void erguerVila(const Sala &s, Obrando &o) const {
		const int x = s.x, z = s.z, y = s.y; Sorteio r(s.sem ^ 0x1717); auto bl = [&](int X, int Y, int Z) { return acaso(s.sem + Y, X, Z); }; auto por = [&](int X, int Y, int Z, int id) { o.por(X, Y, Z, id); };
		for (int a = -14; a <= 14; a++) for (int l = -1; l <= 1; l++) { por(x + a, y, z + l, bl(x + a, 1, z + l) < .7 ? B::pedra : B::cascalho); por(x + l, y, z + a, bl(x + l, 2, z + a) < .7 ? B::pedra : B::cascalho); }
		static const int CASAS[4][2] = { { -10, -10 }, { 10, -9 }, { -9, 10 }, { 11, 10 } };
		for (auto &c : CASAS) {
			int lx = 3 + inteiro(r() * 2), lz = 3 + inteiro(r() * 2), X0 = x + c[0], Z0 = z + c[1], altura = 3 + inteiro(r() * 3);
			for (int a = -lx; a <= lx; a++) for (int b = -lz; b <= lz; b++) {
				int X = X0 + a, Z = Z0 + b; bool parede = std::abs(a) == lx || std::abs(b) == lz, canto = std::abs(a) == lx && std::abs(b) == lz; por(X, y, Z, bl(X, 3, Z) < .5 ? B::tabua_musgo : B::tabua); for (int k = 1; k <= altura + 2; k++) por(X, y + k, Z, 0);
				if (!parede) continue; bool porta = a == 0 && b == (c[1] < 0 ? lz : -lz); int ate = canto ? altura + 1 : porta ? 0 : altura - inteiro(bl(X, 4, Z) * bl(X, 5, Z) * 5);
				for (int k = 1; k <= ate; k++) por(X, y + k, Z, canto ? (bl(X, 6 + k, Z) < .5 ? B::viga_musgo : B::viga) : k == 2 && a == 0 ? 0 : bl(X, 9 + k, Z) < .22 ? B::rocha_musgo : B::tijolo);
			}
			por(X0 - lx + 1, y + 1, Z0 - lz + 1, B::caixote); por(X0 - lx + 2, y + 1, Z0 - lz + 1, B::caixote); por(X0 - lx + 1, y + 2, Z0 - lz + 1, B::caixote); por(X0 + lx - 1, y + 1, Z0 - lz + 1, B::bau); por(X0 + lx - 1, y + 1, Z0 + lz - 1, B::bancada); por(X0 - lx, y + altura + 2, Z0 - lz, B::lanterna);
		}
		for (int a = -3; a <= 3; a++) for (int b = -3; b <= 3; b++) for (int k = 0; k <= 15; k++) {
			int X = x + a, Z = z - 17 + b; bool casca = std::max(std::abs(a), std::abs(b)) == 3; if (k == 0 || (k % 6 == 0 && !casca && a > -2)) por(X, y + k, Z, B::tabua_musgo);
			else if (casca && !(b == 3 && a == 0 && k < 3) && bl(X, 20 + k, Z) > (k > 11 ? .45 : .06)) por(X, y + k, Z, std::abs(a) == 3 && std::abs(b) == 3 ? B::viga_musgo : B::tijolo); else por(X, y + k, Z, 0);
		}
		por(x, y + 1, z - 17, B::bau); for (int k = 1; k <= 12; k++) por(x - 2, y + k, z - 19, B::corda); por(x, y + 6, z - 14, B::lanterna);
		for (int a = -2; a <= 2; a++) for (int b = -2; b <= 2; b++) por(x + a, y + 1, z + b, std::max(std::abs(a), std::abs(b)) == 2 ? B::degrau_pedra : B::pedra);
		static const int CRISTALAO[3] = { B::cristalao_c, B::cristalao_v, B::cristalao_a }, POSTES[6][2] = { { -7, 2 }, { 7, -2 }, { 2, 8 }, { -2, -8 }, { 13, 2 }, { -13, -2 } }; for (int k = 2; k <= 5; k++) por(x, y + k, z, B::pedra); por(x, y + 6, z, CRISTALAO[s.cor]);
		for (auto &p : POSTES) { for (int k = 1; k <= 3; k++) por(x + p[0], y + k, z + p[1], B::viga); por(x + p[0], y + 4, z + p[1], B::lanterna); }
	}
	void erguer(const Obra &e, Obrando &o) const {
		const int x = e.x, z = e.z, h = (int)e.h, tipo = e.tipo; const bool ruina = tipo == 0; const int R_ = ruina ? 3 : 2; auto por = [&](int X, int Y, int Z, int id) { o.por(X, Y, Z, id); };
		for (int a = -R_; a <= R_; a++) for (int b = -R_; b <= R_; b++) { for (int y = h - 3; y < h; y++) o.por(x + a, y, z + b, B::terra, [](int id) { return !OP[id]; }); for (int y = h + 1; y <= h + 6; y++) por(x + a, y, z + b, 0); por(x + a, h, z + b, !ruina ? (tipo == 2 ? B::rocha : B::tabua) : acaso(seed + 11, x + a, z + b) < .55 ? B::tijolo : B::pedra); }
		if (ruina) {
			for (int a = -3; a <= 3; a++) for (int b = -3; b <= 3; b++) { if (std::max(std::abs(a), std::abs(b)) != 3 || (b == 3 && std::abs(a) < 2)) continue; bool canto = std::abs(a) == 3 && std::abs(b) == 3; int alt = canto ? 3 : inteiro(acaso(seed + 12, x + a, z + b) * 3); for (int y = 1; y <= alt; y++) por(x + a, h + y, z + b, canto ? (acaso(seed + 33 + y, x + a, z + b) < .6 ? B::viga_musgo : B::viga) : B::tijolo); }
			por(x - 2, h + 1, z - 2, B::bau); por(x + 3, h + 4, z - 3, B::lanterna); por(x + 2, h + 1, z - 2, B::viga); por(x + 1, h + 1, z - 2, B::pedra);
		} else {
			for (int a : { -2, 2 }) for (int b : { -2, 2 }) for (int y = 1; y <= 3; y++) por(x + a, h + y, z + b, B::viga); for (int a = -2; a <= 2; a++) for (int b = -2; b <= 2; b++) por(x + a, h + 4, z + b, tipo == 1 ? B::degrau_tabua : B::degrau_pedra); for (int a = -1; a <= 1; a++) por(x + a, h + 1, z + 1, B::tabua);
			int enfeite = tipo == 1 ? B::lanterna_abobora : B::lanterna; por(x - 2, h + 1, z - 1, tipo == 1 ? B::abobora3 : B::v_carvao); por(x + 2, h + 1, z - 1, tipo == 1 ? enfeite : B::v_ferro); por(x - 1, h + 2, z + 1, enfeite);
		}
	}
	// Devolve o topo. b tem CELULAS bytes.
	int gerar(int cx, int cz, Bl *b);
#include "frentes.hpp"
};
#include "gerar.hpp"
