// A malha: Saida, desenharArvore, malhar e horizonte de src/nucleo.js, com as mesmas contas e a mesma ordem de vértices.
#pragma once
#include "gerador.hpp"
#include "luz.hpp"
#include <array>
#include <initializer_list>
typedef std::array<double, 3> P3;

struct Saida {
	std::vector<float> p; std::vector<uint8_t> d, l; static inline uint8_t u8(double v) { return (uint8_t)(i64)v; }
	inline void v(double x, double y, double z, int tex, int nf, double u, double w, double s, double q, double f, double ao) { p.push_back((float)x); p.push_back((float)y); p.push_back((float)z); d.push_back((uint8_t)tex); d.push_back((uint8_t)nf); d.push_back(u8(u)); d.push_back(u8(w)); l.push_back(u8(s)); l.push_back(u8(q)); l.push_back(u8(f)); l.push_back(u8(ao)); }
	int n() const { return (int)(p.size() / 3); }
};
struct Face { int o[3], u[3], v[3], n[3], pn, pu, pv, eu, ev; };
static constexpr int passoDe(int a, int b, int c) { return a + c * 18 + b * 324; }
static const Face FACES[6] = {
	{ { 1, 0, 1 }, { 0, 0, -1 }, { 0, 1, 0 }, { 1, 0, 0 }, 1, -18, 324, 2, 1 }, { { 0, 0, 0 }, { 0, 0, 1 }, { 0, 1, 0 }, { -1, 0, 0 }, -1, 18, 324, 2, 1 },
	{ { 0, 1, 1 }, { 1, 0, 0 }, { 0, 0, -1 }, { 0, 1, 0 }, 324, 1, -18, 0, 2 }, { { 0, 0, 0 }, { 1, 0, 0 }, { 0, 0, 1 }, { 0, -1, 0 }, -324, 1, 18, 0, 2 },
	{ { 0, 0, 1 }, { 1, 0, 0 }, { 0, 1, 0 }, { 0, 0, 1 }, 18, 1, 324, 0, 1 }, { { 1, 0, 0 }, { -1, 0, 0 }, { 0, 1, 0 }, { 0, 0, -1 }, -18, -1, 324, 0, 1 } };
static const int CANTO[4][2] = { { 0, 0 }, { 1, 0 }, { 1, 1 }, { 0, 1 } };

/* ---------- árvores ---------- */
struct Arvore {
	Saida &pla; double x, y, z, X, Z, s, q, f; bool leve, solida = false; double gira, esc, cg, sg;
	double sorte(int k) const { return acaso(k, (i64)X, (i64)Z); }
	Arvore(Saida &o, double x_, double y_, double z_, double X_, double Z_, double s_, double q_, double f_, bool l_) : pla(o), x(x_), y(y_), z(z_), X(X_), Z(Z_), s(s_), q(q_), f(f_), leve(l_) { gira = sorte(901) * 6.2832; esc = .86 + sorte(902) * .28; cg = std::cos(gira); sg = std::sin(gira); }
	P3 P(const P3 &p) const { return { x + .5 + (p[0] * cg - p[2] * sg) * esc, y + p[1] * esc, z + .5 + (p[0] * sg + p[2] * cg) * esc }; }
	struct Uv { int a, b, c, d, e, f; };
	void tri(const P3 &a, const P3 &b, const P3 &c, int t, const P3 &centro, const Uv &uv = { 0, 0, 16, 0, 8, 16 }) {
		P3 A_ = P(a), B_ = P(b), C = P(c), O = P(centro), u = { B_[0] - A_[0], B_[1] - A_[1], B_[2] - A_[2] }, v = { C[0] - A_[0], C[1] - A_[1], C[2] - A_[2] };
		double nx = u[1] * v[2] - u[2] * v[1], ny = u[2] * v[0] - u[0] * v[2], nz = u[0] * v[1] - u[1] * v[0], m = hipot({ nx, ny, nz }); if (!m) m = 1;
		if (nx * ((A_[0] + B_[0] + C[0]) / 3 - O[0]) + ny * ((A_[1] + B_[1] + C[1]) / 3 - O[1]) + nz * ((A_[2] + B_[2] + C[2]) / 3 - O[2]) < 0) { nx = -nx; ny = -ny; nz = -nz; }
		int luz = solida ? 235 : inteiro(std::max(95.0, std::min(255.0, 185 + 75 * (nx * .45 + ny * .8 + nz * .35) / m)));
		// O byte da face leva o quanto o ponto balança (8 a 23), pela altura acima da base: o pé fica preso e a copa é o que mais se move. Peça sólida é 3.
		auto V = [&](const P3 &p, int tu, int tv) { pla.v(p[0], p[1], p[2], t, 6 | (solida ? 3 : 8 + (int)arred(std::max(0.0, std::min(1.0, ((p[1] - y) / esc - 1) / 7)) * 15)) << 3, tu, tv, s, q, f, luz); }; V(A_, uv.a, uv.b); V(B_, uv.c, uv.d); V(C, uv.e, uv.f); V(C, uv.e, uv.f);
	}
	static std::vector<P3> anel(const P3 &c, double r, int n, double giro) { std::vector<P3> l(n); for (int k = 0; k < n; k++) l[k] = { c[0] + std::cos((double)k / n * 6.2832 + giro) * r, c[1], c[2] + std::sin((double)k / n * 6.2832 + giro) * r }; return l; }
	void tubo(const std::vector<P3> &pts, const std::vector<double> &raios, int tex, int n = 6, bool inteiro_ = false) {
		if (leve) { if (raios[0] < .05) return; n = 3; } const Uv U1 = inteiro_ ? Uv{ 0, 0, 16, 0, 0, 16 } : Uv{ 0, 0, 16, 0, 8, 16 }, U2 = inteiro_ ? Uv{ 0, 16, 16, 0, 16, 16 } : U1;
		for (size_t i = 0; i + 1 < pts.size(); i++) { auto a = anel(pts[i], raios[i], n, i * .25), b = anel(pts[i + 1], raios[i + 1], n, (i + 1) * .25); P3 meio; for (int j = 0; j < 3; j++) meio[j] = (pts[i][j] + pts[i + 1][j]) / 2; for (int k = 0; k < n; k++) { int l = (k + 1) % n; tri(a[k], a[l], b[k], tex, meio, U1); tri(b[k], a[l], b[l], tex, meio, U2); } }
	}
	static P3 un(const P3 &v) { double m = hipot({ v[0], v[1], v[2] }); return { v[0] / m, v[1] / m, v[2] / m }; }
	void bola(const P3 &c, double rx, double ry, double rz, int tex, int semente, bool fino = true) {
		static const double FI = 1.618; static const P3 VS[12] = { { -1, FI, 0 }, { 1, FI, 0 }, { -1, -FI, 0 }, { 1, -FI, 0 }, { 0, -1, FI }, { 0, 1, FI }, { 0, -1, -FI }, { 0, 1, -FI }, { FI, 0, -1 }, { FI, 0, 1 }, { -FI, 0, -1 }, { -FI, 0, 1 } };
		static const int FS[20][3] = { { 0, 11, 5 }, { 0, 5, 1 }, { 0, 1, 7 }, { 0, 7, 10 }, { 0, 10, 11 }, { 1, 5, 9 }, { 5, 11, 4 }, { 11, 10, 2 }, { 10, 7, 6 }, { 7, 1, 8 }, { 3, 9, 4 }, { 3, 4, 2 }, { 3, 2, 6 }, { 3, 6, 8 }, { 3, 8, 9 }, { 4, 9, 5 }, { 2, 4, 11 }, { 6, 2, 10 }, { 8, 6, 7 }, { 9, 8, 1 } };
		if (leve) { if (rx < .3) return; fino = false; }
		auto ponto = [&](const P3 &v) -> P3 { P3 d = un(v); double j = fino ? .86 + acaso(semente, (i64)arred(d[0] * 40), (i64)(arred(d[1] * 40) * 97 + arred(d[2] * 40))) * .3 : 1; return { c[0] + d[0] * rx * j, c[1] + d[1] * ry * j, c[2] + d[2] * rz * j }; };
		auto meio = [](const P3 &p, const P3 &r) { return un({ p[0] + r[0], p[1] + r[1], p[2] + r[2] }); };
		for (auto &F : FS) { P3 a = un(VS[F[0]]), b = un(VS[F[1]]), d = un(VS[F[2]]); auto t = [&](const P3 &i, const P3 &j, const P3 &k) { tri(ponto(i), ponto(j), ponto(k), tex, c); }; if (fino) { t(a, meio(a, b), meio(d, a)); t(b, meio(b, d), meio(a, b)); t(d, meio(d, a), meio(b, d)); t(meio(a, b), meio(b, d), meio(d, a)); } else t(a, b, d); }
	}
	void raizes(int tex, double r) { for (int k = 0; k < 5; k++) { double a = k * 1.2566 + .4; tubo({ { 0, .9, 0 }, { std::cos(a) * r, .05, std::sin(a) * r } }, { .26, .06 }, tex, 5); } }
	void chapeu(const P3 &c, double r, double h, double giro, int lados) {
		auto borda = [&](int k, double f_, double dy) -> P3 { double g = (double)k / lados * 6.2832 + giro, onda = k % 2 ? .93 : 1; return { c[0] + std::cos(g) * r * f_ * onda, c[1] + dy - (f_ == 1 && !(k % 2) ? h * .12 : 0), c[2] + std::sin(g) * r * f_ * onda }; };
		const double perfil[5][2] = { { 1, 0 }, { .95, h * .34 }, { .72, h * .74 }, { .4, h * .96 }, { .04, h * 1.04 } };
		for (int k = 0; k < lados; k++) {
			for (int i = 0; i + 1 < 5; i++) { P3 a0 = borda(k, perfil[i][0], perfil[i][1]), a1 = borda(k + 1, perfil[i][0], perfil[i][1]), b0 = borda(k, perfil[i + 1][0], perfil[i + 1][1]), b1 = borda(k + 1, perfil[i + 1][0], perfil[i + 1][1]), m = { c[0], c[1] - h, c[2] }; tri(a0, a1, b0, T::chapeu_lume, m); tri(b0, a1, b1, T::chapeu_lume, m); }
			tri(borda(k, 1, 0), borda(k + 1, 1, 0), { c[0], c[1] + h * .36, c[2] }, k % 2 ? T::av_lume : T::talo_cogu, { c[0], c[1] + h * 2, c[2] });
		}
		if (!leve) for (int k = 0; k < 7; k++) { double g = k * 2.4 + giro, f_ = .3 + (k % 3) * .22, y_ = h * (f_ < .5 ? .97 : f_ < .65 ? .86 : .66); bola({ c[0] + std::cos(g) * r * f_, c[1] + y_, c[2] + std::sin(g) * r * f_ }, r * .09, r * .05, r * .09, T::av_lume, 1, false); }
	}
	void agulha(const P3 &base, const P3 &ponta, double r) { P3 meio; for (int j = 0; j < 3; j++) meio[j] = base[j] + (ponta[j] - base[j]) * .3; tubo({ base, meio, ponta }, { r * .4, r, .01 }, T::av_lume, 5); }
	void faz(int tipo) {
		using std::cos; using std::sin; solida = tipo >= A::cristal_c && tipo <= A::vagonete_z; // cristal, trilho e vagonete ficam parados
		if (tipo >= A::cristal_c && tipo <= A::teto_a) {
			static_assert(A::cristal_a == A::cristal_c + 2 && A::teto_c == A::cristal_c + 3 && A::teto_a == A::teto_c + 2, "ordem das árvores"); const bool teto = tipo >= A::teto_c; const int cor = (tipo - A::cristal_c) % 3, tex = cor == 0 ? T::cx_ciano : cor == 1 ? T::cx_violeta : T::cx_ambar, tex2 = cor == 0 ? T::cx_ciano2 : cor == 1 ? T::cx_violeta2 : T::cx_ambar2; auto V = [&](const P3 &p) -> P3 { return { p[0], teto ? 1 - p[1] : p[1], p[2] }; };
			for (int k = 0; k < (leve ? 2 : 6); k++) { double a = k * 1.25 + sorte(k + 3) * 2, incl = k ? .35 + sorte(k + 11) * .5 : .08, alto = k ? 1 + sorte(k + 19) * 1.7 : 3 + sorte(5) * 2.2, r = k ? .16 + sorte(k + 27) * .14 : .42, dx = cos(a) * incl, dz = sin(a) * incl, o = k ? .28 : 0; P3 de = { cos(a) * o, 0, sin(a) * o }, meio = { de[0] + dx * alto * .75, alto * .78, de[2] + dz * alto * .75 }, ponta = { de[0] + dx * alto, alto, de[2] + dz * alto }; tubo({ V(de), V(meio), V(ponta) }, { r * .8, r, .02 }, k % 2 ? tex2 : tex, 6, true); }
		} else if (tipo >= A::trilho_x && tipo <= A::vagonete_z) {
			// Peças retas não giram nem crescem com o sorteio: desfaz o giro e a escala. l corre ao longo do trilho, t atravessa.
			const bool carro = tipo >= A::vagonete, noZ = tipo == A::trilho_z || tipo == A::vagonete_z || (tipo == A::vagonete && sorte(905) < .5); typedef std::array<std::array<double, 2>, 4> Secao;
			auto F = [&](double l, double h, double t) -> P3 { double X_ = noZ ? t : l, Z_ = noZ ? l : t; return { (X_ * cg + Z_ * sg) / esc, h / esc, (-X_ * sg + Z_ * cg) / esc }; };
			auto quad = [&](const P3 &a, const P3 &b_, const P3 &c, const P3 &d, int tex, const P3 &centro) { tri(a, b_, c, tex, centro, { 0, 0, 16, 0, 16, 16 }); tri(a, c, d, tex, centro, { 0, 0, 16, 16, 0, 16 }); };
			auto bloco_ = [&](double l0, double l1, const Secao &s0, const Secao &s1, int tex) { // sólido entre duas seções de quatro cantos
				P3 A_[4], B_[4], meio; for (int k = 0; k < 4; k++) { A_[k] = F(l0, s0[k][1], s0[k][0]); B_[k] = F(l1, s1[k][1], s1[k][0]); } for (int e = 0; e < 3; e++) { double a = 0, b_ = 0; for (int k = 0; k < 4; k++) { a += A_[k][e]; b_ += B_[k][e]; } meio[e] = (a + b_) / 8; }
				for (int k = 0; k < 4; k++) { int n_ = (k + 1) % 4; quad(A_[k], B_[k], B_[n_], A_[n_], tex, meio); } quad(A_[0], A_[1], A_[2], A_[3], tex, meio); quad(B_[0], B_[1], B_[2], B_[3], tex, meio);
			};
			auto sec = [](double t0, double h0, double t1, double h1, double t2, double h2, double t3, double h3) { Secao q; q[0] = { t0, h0 }; q[1] = { t1, h1 }; q[2] = { t2, h2 }; q[3] = { t3, h3 }; return q; }; auto ret = [&](double t0, double t1, double h0, double h1) { return sec(t0, h0, t1, h0, t1, h1, t0, h1); };
			auto caixa_ = [&](double l0, double l1, double t0, double t1, double h0, double h1, int tex) { bloco_(l0, l1, ret(t0, t1, h0, h1), ret(t0, t1, h0, h1), tex); };
			const int MD = T::mina_madeira, FE = T::mina_ferro, CO = T::mina_cobre;
			if (tipo != A::vagonete) { // dormentes de tábua, dois trilhos de ferro e os pregos que os prendem
				for (double l : { -.34, 0., .34 }) { caixa_(l - .09, l + .09, -.43, .43, 0, .07, MD); for (double t : { -.27, .27 }) { caixa_(l - .1, l + .1, t - .085, t + .085, .068, .082, FE); for (double o : { -.062, .062 }) caixa_(l - .022, l + .022, t + o - .016, t + o + .016, .082, .104, CO); } }
				for (double t : { -.27, .27 }) { caixa_(-.5, .5, t - .022, t + .022, .07, .125, FE); caixa_(-.5, .5, t - .048, t + .048, .125, .17, FE); }
			}
			if (carro) { // caçamba aberta de tábuas, cintas e aro de ferro, rodas de ferro e minério dentro
				static const double TAB[3][2] = { { .3, .46 }, { .465, .625 }, { .63, .78 } }; auto meia = [](double h) { return .24 + (h - .3) / .48 * .16; };
				for (auto &q_ : TAB) {
					const double h0 = q_[0], h1 = q_[1]; for (int s_ : { -1, 1 }) { const Secao tab = sec(s_ * (meia(h0) - .04), h0, s_ * meia(h0), h0, s_ * meia(h1), h1, s_ * (meia(h1) - .04), h1); bloco_(-.38, .38, tab, tab, MD); }
					const Secao tampa = sec(-meia(h0), h0, meia(h0), h0, meia(h1), h1, -meia(h1), h1); bloco_(-.4, -.36, tampa, tampa, MD); bloco_(.36, .4, tampa, tampa, MD);
				}
				caixa_(-.38, .38, -.22, .22, .28, .33, MD); caixa_(-.34, .34, -.17, .17, .22, .28, FE);
				for (double l : { -.33, .33 }) for (int s_ : { -1, 1 }) { const Secao cinta = sec(s_ * .238, .29, s_ * .258, .29, s_ * .418, .78, s_ * .398, .78); bloco_(l - .035, l + .035, cinta, cinta, FE); }
				for (int s_ : { -1, 1 }) caixa_(-.42, .42, std::min(s_ * .36, s_ * .43), std::max(s_ * .36, s_ * .43), .77, .83, FE); for (double l : { -.39, .39 }) caixa_(l - .035, l + .035, -.43, .43, .77, .83, FE);
				for (double l : { -.33, .33 }) for (int s_ : { -1, 1 }) for (double h : { .38, .54, .7 }) { const double t = s_ * (.248 + (h - .29) / .49 * .16); caixa_(l - .018, l + .018, t - .016, t + .016, h - .018, h + .018, CO); }
				for (double l : { -.39, .39 }) for (double t : { -.395, .395 }) caixa_(l - .022, l + .022, t - .022, t + .022, .825, .852, CO); for (double l : { -.26, .26 }) caixa_(l - .025, l + .025, -.33, .33, .265, .305, FE);
				for (double l : { -.26, .26 }) for (double t : { -.3, .3 }) {
					double roda[8][2]; for (int k = 0; k < 8; k++) { roda[k][0] = l + cos(k * .7854) * .125; roda[k][1] = .29 + sin(k * .7854) * .125; } const double f_ = t + (t < 0 ? -1 : 1) * .045; const P3 eixo = F(l, .29, t);
					for (int k = 0; k < 8; k++) { const double *p0 = roda[k], *p1 = roda[(k + 1) % 8]; quad(F(p0[0], p0[1], t - .04), F(p1[0], p1[1], t - .04), F(p1[0], p1[1], t + .04), F(p0[0], p0[1], t + .04), FE, eixo); tri(F(p0[0], p0[1], f_), F(p1[0], p1[1], f_), F(l, .29, f_), FE, eixo); } caixa_(l - .03, l + .03, f_ - .014, f_ + .014, .26, .32, CO);
				}
				for (int k = 0; k < 12; k++) { // montinho de minério
					const double l = (sorte(k) - .5) * .56, t = (sorte(k + 12) - .5) * .44, r = .08 + sorte(k + 20) * .07, alto = .68 + sorte(k + 4) * .2; const P3 base[4] = { F(l - r, .5, t), F(l, .5, t + r), F(l + r, .5, t), F(l, .5, t - r) }, ponta = F(l + (sorte(k + 30) - .5) * .1, alto, t), meio = F(l, .56, t); const int tex_ = k == 4 ? T::cx_ambar : k == 9 ? T::cx_ciano : T::pl_ferro;
					for (int j = 0; j < 4; j++) tri(base[j], base[(j + 1) % 4], ponta, tex_, meio);
				}
			}
		} else if (tipo == A::olho) {
			bola({ 0, .25, 0 }, .42, .32, .42, T::av_casca_duna, 41, false); tubo({ { 0, .2, 0 }, { .04, .9, 0 }, { .08, 1.45, 0 } }, { .2, .15, .2 }, T::tox_amarelo, 7);
			for (int k = 0; k < 6; k++) { double a = k * 1.047 + sorte(k), c = cos(a), s_ = sin(a); tubo({ { .05, 1.15, 0 }, { c * .65, 1.3, s_ * .65 }, { c * 1.05, .9, s_ * 1.05 }, { c * 1.0, .55, s_ * 1.0 }, { c * .78, .66, s_ * .78 } }, { .11, .09, .07, .045, .02 }, T::tox_amarelo, 5); }
			bola({ .1, 2.15, 0 }, .86, .8, .86, T::tox_pele, 43); bola({ .1, 2.45, 0 }, .72, .55, .72, T::tox_pele2, 47); bola({ .1, 2.55, .62 }, .3, .3, .16, T::tox_furo, 1, false); tubo({ { .1, 2.55, .68 }, { .1, 2.55, .83 } }, { .34, .3 }, T::tox_pele2, 9); bola({ .1, 2.55, .74 }, .22, .22, .07, T::tox_furo, 1, false);
		} else if (tipo == A::dedos) {
			for (int k = 0; k < 5; k++) { double a = k * 1.256 + sorte(k), r = k ? .34 : 0, alto = k ? .7 + sorte(k + 7) * .6 : 1.6, c = cos(a) * r, s_ = sin(a) * r; tubo({ { c * .4, 0, s_ * .4 }, { c, alto * .5, s_ }, { c * 1.5, alto, s_ * 1.5 } }, { .13, .12, .15 }, T::tox_dedo, 6); bola({ c * 1.5, alto, s_ * 1.5 }, .17, .2, .17, T::tox_dedo, 3, false); }
		} else if (tipo == A::ampola) {
			bola({ 0, .3, 0 }, .85, .55, .85, T::rocha_toxica, 51, false);
			for (int k = 0; k < 7; k++) { double a = k * .898 + sorte(k), r = .25 + (k % 3) * .22, alto = 1 + sorte(k + 9) * 1.5, c = cos(a) * r, s_ = sin(a) * r; tubo({ { c * .5, .5, s_ * .5 }, { c * 1.2, alto * .6 + .3, s_ * 1.2 }, { c * 1.05, alto + .3, s_ * 1.05 } }, { .09, .07, .06 }, T::tox_haste, 5); bola({ c * 1.05, alto + .48, s_ * 1.05 }, .19, .23, .19, T::tox_ampola, 5, false); }
		} else if (tipo == A::lumeira) {
			const P3 forq = { -.25, 3.9, .1 }; raizes(T::av_casca_mar, 1.25); tubo({ { 0, 0, 0 }, { .3, 1.5, .1 }, { .12, 2.7, -.1 }, forq }, { .6, .44, .38, .34 }, T::av_casca_mar, 7); struct G { P3 c; double r; P3 meio; }; const G GS[3] = { { { -2.3, 6.1, .2 }, 1.95, { -1.5, 4.9, .1 } }, { { 2.1, 6.9, -.5 }, 1.7, { .9, 5.2, -.3 } }, { { .1, 8.5, .7 }, 2.1, { -.5, 6.2, .5 } } };
			for (auto &g : GS) {
				const P3 &c = g.c; const double r = g.r; tubo({ forq, g.meio, c }, { .3, .2, .12 }, T::av_casca_mar); bola(c, r, r * .55, r, T::av_mar, 11); bola({ c[0], c[1] - r * .25, c[2] }, r * 1.12, r * .28, r * 1.12, T::av_mar2, 13); bola({ c[0] + .3, c[1] + r * .42, c[2] - .2 }, r * .58, r * .34, r * .58, T::av_mar, 17);
				for (int k = 0; k < 3; k++) { double a = k * 2.1 + r, px = c[0] + cos(a) * r * .72, pz = c[2] + sin(a) * r * .72, comp = .9 + k * .35, py = c[1] - r * .35; tubo({ { px, py, pz }, { px, py - comp, pz } }, { .025, .025 }, T::av_casca_mar, 4); bola({ px, py - comp - .16, pz }, .15, .22, .15, T::av_lume, 1, false); }
			}
		} else if (tipo == A::lume) {
			const double porte = sorte(910) < .4 ? .68 : 1; const int lados = leve ? 7 : 14; auto Q = [&](double a, double b, double c) -> P3 { return { a * porte, b * porte, c * porte }; }; const P3 topo = Q(.45, 6.1, .1);
			bola(Q(0, .45, 0), .72 * porte, .6 * porte, .72 * porte, T::talo_cogu, 61); tubo({ { 0, 0, 0 }, Q(-.3, 1.9, 0), Q(-.05, 4, .1), topo }, { .55 * porte, .36 * porte, .27 * porte, .24 * porte }, T::talo_cogu, 7); tubo({ Q(-.1, 3.6, .08), Q(-.02, 4.1, .1) }, { .55 * porte, .2 * porte }, T::av_lume, 7); chapeu(topo, 2.9 * porte, 1.55 * porte, sorte(911) * 6, lados);
			for (int k = 0; k < 2; k++) { double g = k * 2.9 + 1; P3 p = Q(cos(g) * (1.3 + k * .3), 2.6 - k * .9, sin(g) * (1.3 + k * .3)); tubo({ Q(0, .4, 0), { p[0] * .8, p[1] * .55, p[2] * .8 }, p }, { .24 * porte, .15 * porte, .12 * porte }, T::talo_cogu, 6); chapeu(p, (1.1 - k * .25) * porte, (.7 - k * .12) * porte, k * 2, lados); }
			for (int k = 0; k < 7; k++) { double g = k * .898 + sorte(k + 30), px = topo[0] + cos(g) * 2.45 * porte, pz = topo[2] + sin(g) * 2.45 * porte, comp = (.7 + sorte(k + 50) * 1.5) * porte; tubo({ { px, topo[1], pz }, { px, topo[1] - comp, pz } }, { .02, .02 }, T::talo_cogu, 4); bola({ px, topo[1] - comp - .12, pz }, .11, .17, .11, T::av_lume, 1, false); }
		} else if (tipo == A::chorao) {
			const P3 topo = { .35, 6.3, 0 }; raizes(T::av_casca_rubra, 1.4); tubo({ { 0, 0, 0 }, { -.35, 2, 0 }, { -.15, 4.2, .1 }, topo }, { .62, .4, .3, .22 }, T::av_casca_rubra, 7); for (double a : { 0., 2.1, 4.2 }) tubo({ { -.15, 4.2, .1 }, { cos(a) * 1.8, 6.1, sin(a) * 1.8 } }, { .18, .08 }, T::av_casca_rubra, 5);
			bola({ .35, 6.8, 0 }, 3.1, 1.25, 3.1, T::av_rosa2, 21); bola({ .35, 7.5, 0 }, 2.3, 1.15, 2.3, T::av_rosa, 23); bola({ .1, 8.35, .2 }, 1.2, .75, 1.2, T::av_rosa, 27);
			for (int k = 0; k < 18; k++) {
				double a = k * .349 + sorte(k) * .2, r = 2.55 + (k % 3) * .22, comp = 1.6 + sorte(k + 40) * 2.2, cx = .35 + cos(a) * r, cz = sin(a) * r, tx = -sin(a) * .26, tz = cos(a) * .26, y0 = 6.6, y1 = y0 - comp * .55, y2 = y0 - comp, fx = .35 + cos(a) * (r + .28), fz = sin(a) * (r + .28); int tex = k % 2 ? T::av_rosa : T::av_rosa2; const P3 dentro = { .35, y1, 0 };
				tri({ cx - tx, y0, cz - tz }, { cx + tx, y0, cz + tz }, { fx + tx * .7, y1, fz + tz * .7 }, tex, dentro); tri({ cx - tx, y0, cz - tz }, { fx + tx * .7, y1, fz + tz * .7 }, { fx - tx * .7, y1, fz - tz * .7 }, tex, dentro); tri({ fx - tx * .7, y1, fz - tz * .7 }, { fx + tx * .7, y1, fz + tz * .7 }, { fx, y2, fz }, tex, dentro); if (k % 4 == 0) bola({ fx, y2 - .1, fz }, .13, .18, .13, T::av_lume, 1, false);
			}
		} else if (tipo == A::cristalino) {
			raizes(T::av_casca_gelo, 1); tubo({ { 0, 0, 0 }, { .05, 2.5, 0 }, { 0, 7.5, 0 } }, { .5, .3, .1 }, T::av_casca_gelo, 6); static const double SAIA[6][2] = { { 1.6, 2.6 }, { 2.9, 2.2 }, { 4.1, 1.8 }, { 5.2, 1.45 }, { 6.2, 1.1 }, { 7.05, .8 } };
			for (int i = 0; i < 6; i++) { double h = SAIA[i][0], r = SAIA[i][1]; auto fora = anel({ 0, h - .25, 0 }, r, 12, i * .5); for (int k = 1; k < 12; k += 2) fora[k] = { fora[k][0] * .5, h + .2, fora[k][2] * .5 }; for (int k = 0; k < 12; k++) { const P3 &a = fora[k], &b = fora[(k + 1) % 12]; tri(a, b, { 0, h + 1.35, 0 }, i % 2 ? T::av_gelo : T::av_gelo2, { 0, h, 0 }); tri(a, b, { 0, h + .35, 0 }, T::av_gelo2, { 0, h + 1, 0 }); } }
			agulha({ 0, 7.9, 0 }, { 0, 10.2, 0 }, .3); for (int k = 0; k < 3; k++) { double a = k * 2.1; agulha({ cos(a) * .9, 0, sin(a) * .9 }, { cos(a) * 1.55, .9 + k * .2, sin(a) * 1.55 }, .17); }
		} else {
			tubo({ { 0, 0, 0 }, { 0, .7, 0 }, { .05, 1.9, 0 }, { .2, 3.1, .05 }, { .25, 4.4, .1 } }, { .7, 1.05, .78, .34, .26 }, T::av_casca_duna, 9); const P3 c = { .25, 4.4, .1 };
			for (int k = 0; k < 9; k++) {
				double a = k * .698 + sorte(k) * .25, sobe = k % 2 ? 1.25 : .7, r = k % 2 ? 2.2 : 2.9, dx = cos(a), dz = sin(a), lx = -dz, lz = dx; const double EM[4][3] = { { .15, 0, .14 }, { r * .4, sobe, .42 }, { r * .75, sobe * .8, .36 }, { r, sobe * .05, .03 } }; auto em = [&](int i, int l) -> P3 { return { c[0] + dx * EM[i][0] + l * lx * EM[i][2], c[1] + EM[i][1], c[2] + dz * EM[i][0] + l * lz * EM[i][2] }; };
				for (int i = 0; i < 3; i++) { P3 a0 = em(i, 1), a1 = em(i, -1), b0 = em(i + 1, 1), b1 = em(i + 1, -1), d = { c[0], c[1] - 3, c[2] }; tri(a0, a1, b1, T::av_oliva, d); tri(a0, b1, b0, T::av_oliva, d); }
			}
			for (int k = 0; k < 5; k++) { double a = k * 1.256; bola({ c[0] + cos(a) * .42, 4.05 - (k % 2) * .22, c[2] + sin(a) * .42 }, .24, .29, .24, T::av_fruto, 3, false); }
		}
	}
};

/* ---------- chunk ---------- */
// Capim em três alturas, sem gastar número de bloco: a posição decide. O alto nasce em touceiras, o resto se divide entre baixo e médio.
static inline int alturaCapim(int X, int Z) {
	const double x = X / 6., z = Z / 6., x0 = std::floor(x), z0 = std::floor(z), tx = sob(x - x0), tz = sob(z - z0); auto n = [](double a, double b) { return acaso(911, (i64)a, (i64)b); };
	const double mancha = lerp_(lerp_(n(x0, z0), n(x0 + 1, z0), tx), lerp_(n(x0, z0 + 1), n(x0 + 1, z0 + 1), tx), tz), s = acaso(913, X, Z); return mancha > .66 && s < .8 ? 2 : s < .6 ? 0 : 1;
}
struct Malhas { Saida sol, pla, arv, arvL, agu, vid; };
struct Malhador {
	std::vector<Bl> b; std::vector<uint8_t> LS, LQ, LF; int maxY, X0, Z0; Malhas M;
	// recorte(): o chunk do meio com uma borda de 1. Vizinho que falta vira rocha-mãe escura.
	Malhador(const Volta &V, int cx, int cz) : X0(cx * 16), Z0(cz * 16) {
		maxY = std::min(H - 1, V.topo[4] + 1); const int n = 324 * (maxY + 3); b.assign(n, 0); LS.assign(n, 0); LQ.assign(n, 0); LF.assign(n, 0); std::fill(b.begin(), b.begin() + 324, (Bl)B::matriz); std::memset(LS.data() + 324 * (maxY + 2), 15, 324); std::vector<uint8_t> *L[3] = { &LS, &LQ, &LF };
		for (int y = 0, ate = std::min(H - 1, maxY + 1); y <= ate; y++) for (int z = -1; z < 17; z++) for (int x = -1; x < 17; x++) { const int c = Volta::qual(x, z), i = Volta::cel(x, y, z), q = x + 1 + (z + 1) * 18 + (y + 1) * 324; if (!V.tem(c)) { b[q] = B::matriz; LS[q] = 0; continue; } b[q] = (Bl)V.b[c][i]; for (int k = 0; k < 3; k++) (*L[k])[q] = V.l[c][k][i]; }
	}
	void cruz(double x, double y, double z, int tex, int i, double larg, double alt, double gira, int bal) {
		int s = LS[i] * 17, q = LQ[i] * 17, f = LF[i] * 17; double cx = x + .5, cz = z + .5;
		for (int k = 0; k < 2; k++) { double a = gira + k * PI / 2, dx = std::cos(a) * larg / 2, dz = std::sin(a) * larg / 2; M.pla.v(cx - dx, y, cz - dz, tex, 6 | (bal & 1) << 3, 0, 0, s, q, f, 150); M.pla.v(cx + dx, y, cz + dz, tex, 6 | (bal & 1) << 3, 16, 0, s, q, f, 150); M.pla.v(cx + dx, y + alt, cz + dz, tex, 6 | bal << 3, 16, 16, s, q, f, 255); M.pla.v(cx - dx, y + alt, cz - dz, tex, 6 | bal << 3, 0, 16, s, q, f, 255); }
	}
	static inline double lado(const Cx &c, const Face &F, int e, int cu, int cv) { return c.c[e + 3 * (F.o[e] + F.u[e] * cu + F.v[e] * cv)]; }
	void caixinha(int x, int y, int z, const Cx &c, int li, int semFace, bool balanca) {
		int k = (LS[li] ? LS[li] : LS[li + 324]) * 17, q = LQ[li] * 17, f = LF[li] * 17;
		for (int d = 0; d < 6; d++) { if (d == semFace) continue; const Face &F = FACES[d]; for (auto &C : CANTO) { double px = lado(c, F, 0, C[0], C[1]), py = lado(c, F, 1, C[0], C[1]), pz = lado(c, F, 2, C[0], C[1]); M.sol.v(x + px / 16, y + py / 16, z + pz / 16, std::max(0, c.tex), d | 32 | (balanca && py > 4 ? 16 : 0), C[0] * 16, C[1] * 16, k, q, f, py <= 0 && balanca ? 165 : 235); } }
	}
	double alturaAgua(int i, int dx, int dz, const uint8_t *NIV) const { double s = 0; int n = 0; for (int j : { i, i + dx, i + dz * 18, i + dx + dz * 18 }) { int v = NIV[b[j]]; if (!v) continue; if (NIV[b[j + 324]]) return 1; s += v / 9.; n++; } return n ? s / n : .88; }
	void malhar(bool mato) {
		for (int y = 0; y <= maxY; y++) for (int z = 0; z < 16; z++) for (int x = 0; x < 16; x++) {
			const int i = x + 1 + (z + 1) * 18 + (y + 1) * 324, id = b[i]; if (!id || OCA[id]) continue; const int tipo = TIPOS[id], wx = X0 + x, wz = Z0 + z;
			if (ARVORE[id]) { double s = (LS[i] ? LS[i] : LS[i + 324]) * 17, q = LQ[i] * 17, f = LF[i] * 17; int forma = ARVORE[id];
				if (forma == A::vagonete) { auto viz = [&](int k) { return ARVORE[b[i + k]]; }; forma = viz(1) == A::trilho_x || viz(-1) == A::trilho_x ? A::vagonete_x : viz(18) == A::trilho_z || viz(-18) == A::trilho_z ? A::vagonete_z : A::vagonete; } // alinha-se ao trilho vizinho e ganha o pedaço de trilho por baixo
				Arvore(TRONCO[id] ? M.arv : M.pla, x, y, z, wx, wz, s, q, f, false).faz(forma); if (TRONCO[id]) Arvore(M.arvL, x, y, z, wx, wz, s, q, f, true).faz(forma); continue; }
			if (tipo == 1) {
				bool exposta = false;
				for (int d = 0; d < 6; d++) {
					const Face &F = FACES[d]; const int v = i + F.pn, nb = b[v]; if (VEDA[nb] || nb == id) continue; exposta = true; double s4[4], q4[4], f4[4]; int a4[4];
					for (int c = 0; c < 4; c++) {
						const int iu = CANTO[c][0] ? F.pu : -F.pu, iv = CANTO[c][1] ? F.pv : -F.pv, A_ = VEDA[b[v + iu]], C = VEDA[b[v + iv]], D = VEDA[b[v + iu + iv]]; int s = LS[v], q = LQ[v], f = LF[v], n = 1; auto soma = [&](int j) { s += LS[j]; q += LQ[j]; f += LF[j]; n++; };
						if (!A_) soma(v + iu); if (!C) soma(v + iv); if (!D && !(A_ && C)) soma(v + iu + iv); s4[c] = s * 17. / n; q4[c] = q * 17. / n; f4[c] = f * 17. / n; a4[c] = A_ && C ? 0 : 3 - A_ - C - D;
					}
					const int g = a4[0] + a4[2] < a4[1] + a4[3] ? 1 : 0, lado_ = d == 2 ? 0 : d == 3 ? 2 : 1, tex = VAR_N[id] ? VART[id][inteiro(acaso(41 + y * 6 + d, wx, wz) * VAR_N[id])][lado_] : TEXB[id][lado_], nf = VIDRO[id] ? d | 32 : d | FOLHA[id] << 3; Saida &o = VIDRO[id] ? M.vid : M.sol;
					for (int e = 0; e < 4; e++) { const int c = (e + g) & 3, cu = CANTO[c][0], cv = CANTO[c][1]; o.v(x + F.o[0] + F.u[0] * cu + F.v[0] * cv, y + F.o[1] + F.u[1] * cu + F.v[1] * cv, z + F.o[2] + F.u[2] * cu + F.v[2] * cv, tex, nf, cu * 16, cv * 16, s4[c], q4[c], f4[c], 90 + a4[c] * 55); }
					if (RELEVO_DE[id] >= 0) { const Trecho &l = RELEVO[RELEVO_DE[id]][d], &t = FEITIOS[l.de + inteiro(acaso(53 + y * 6 + d, wx, wz) * l.n)]; for (int k = 0; k < t.n; k++) caixinha(x, y, z, CXS[t.de + k], v, d ^ 1, false); }
				}
				if (exposta && mato) {
					const double a = acaso(y * 31 + 7, wx, wz); if (FOLHA[id]) { int j = i; for (int d = 0; d < 6; d++) { int v = i + FACES[d].pn; if (!VEDA[b[v]] && LS[v] >= LS[j]) j = v; } cruz(x, y - .22, z, TEXB[id][0], j, 1.75, 1.44, a * 1.5, 1); }
					else if ((id == B::relva || id == B::relva_ouro) && !b[i + 324] && a < .5) cruz(x, y + 1, z, id == B::relva ? T::capim : T::capim_ouro, i + 324, 1.05, .28 + a * .7, a * 9, 2);
				}
			} else if (TEM_MALHA[id]) { const Trecho &t = MALHA[id][inteiro(acaso(3, wx, wz) * 4)]; for (int k = 0; k < t.n; k++) caixinha(x, y, z, CXS[t.de + k], i, 3, !FIRME[id]); }
			else if (tipo == 2) {
				const double a = acaso(3, wx, wz); const bool corda = id == B::corda; const Trecho &fr = FRUTOS[id]; for (int k = 0; k < fr.n; k++) caixinha(x, y, z, CXS[fr.de + k], i, -1, true);
				if (TAPETE[id]) { int s = LS[i] * 17, q = LQ[i] * 17, f = LF[i] * 17, t = TEXB[id][0]; double h = y + .035; M.pla.v(x, h, z + 1, t, 6, 0, 0, s, q, f, 255); M.pla.v(x + 1, h, z + 1, t, 6, 16, 0, s, q, f, 255); M.pla.v(x + 1, h, z, t, 6, 16, 16, s, q, f, 255); M.pla.v(x, h, z, t, 6, 0, 16, s, q, f, 255); if (LADO[id] >= 0) cruz(x, y, z, LADO[id], i, 1, .46 + a * .1, a * 6, 2); }
				else {
					int tex = fr.n ? T::arbusto_vazio : TEXB[id][0]; double alt = 1;
					if (id == B::capim) { // o alto vira médio se houver teto logo acima
						int v = alturaCapim(wx, wz); if (v == 2 && VEDA[b[i + 324]]) v = 1; static const int TX[2][3] = { { T::capim_baixo, T::capim, T::capim_alto }, { T::capim_ouro_baixo, T::capim_ouro, T::capim_ouro_alto } }; static const double AL[3] = { .45, .9, 1.6 }; tex = TX[b[i - 324] == B::relva_ouro][v]; alt = AL[v] * (.85 + a * .3);
					}
					cruz(x, y, z, tex, i, corda ? 1 : 1.1, alt, corda ? .785 : .5 + a * .6, corda || id == B::cristal ? 0 : 2);
				}
			} else if (tipo == 3) {
				const bool lv = LAVA[id] > 0; const uint8_t *NIV = lv ? LAVA : NIVEL; Saida &o = lv ? M.sol : M.agu; const int s = std::max(LS[i], LS[i + 324]) * 17, q = LQ[i] * 17, f = LF[i] * 17, cima = NIV[b[i + 324]]; double hs[4] = { 1, 1, 1, 1 }; if (!cima) { hs[0] = alturaAgua(i, -1, -1, NIV); hs[1] = alturaAgua(i, 1, -1, NIV); hs[2] = alturaAgua(i, 1, 1, NIV); hs[3] = alturaAgua(i, -1, 1, NIV); }
				for (int d = 0; d < 6; d++) { const Face &F = FACES[d]; const int nb = b[i + F.pn]; if (NIV[nb] || (d != 2 && VEDA[nb]) || (d == 2 && cima)) continue; for (auto &C : CANTO) { int px = F.o[0] + F.u[0] * C[0] + F.v[0] * C[1], py = F.o[1] + F.u[1] * C[0] + F.v[1] * C[1], pz = F.o[2] + F.u[2] * C[0] + F.v[2] * C[1]; o.v(x + px, y + (py ? hs[px ? (pz ? 2 : 1) : pz ? 3 : 0] : 0), z + pz, TEXB[id][0], d, C[0] * 16, C[1] * 16, s, q, f, 255); } }
			} else { const Trecho &t = CAIXAS[id]; for (int n = 0; n < t.n; n++) { const Cx &cx = CXS[t.de + n]; for (int d = 0; d < 6; d++) {
				if (cx.sem >> d & 1) continue; const Face &F = FACES[d]; const int nb = b[i + F.pn]; const bool borda = d % 2 ? cx.c[d >> 1] == 0 : cx.c[(d >> 1) + 3] == 16; if (borda && (VEDA[nb] || (VIDRO[id] && nb == id))) continue;
				const int li = OPAC[id] < 15 ? i : OPAC[nb] < 15 ? i + F.pn : i + 324, k = (LS[li] ? LS[li] : LS[li + 324]) * 17;
				for (auto &C : CANTO) {
					const double px = lado(cx, F, 0, C[0], C[1]), py = lado(cx, F, 1, C[0], C[1]), pz = lado(cx, F, 2, C[0], C[1]), pu = F.eu ? F.eu == 1 ? py : pz : px, pv = F.ev ? F.ev == 1 ? py : pz : px; double u = F.u[F.eu] > 0 ? pu : 16 - pu; if (PORTA[id] && d == (PORTA[id] == 1 ? 5 : 0)) u = 16 - u; double v = F.v[F.ev] > 0 ? pv : 16 - pv;
					if (cx.rep) { u = C[0] * 16; v = C[1] * 16; if (d >> 1 == 1) for (int q = 1; q < cx.rep; q++) { double a = u; u = v; v = 16 - a; } } (VIDRO[id] ? M.vid : M.sol).v(x + px / 16, y + py / 16, z + pz / 16, cx.tex >= 0 ? cx.tex : TEXB[id][d == 2 ? 0 : d == 3 ? 2 : 1], d | 32, u, v, k, LQ[li] * 17, LF[li] * 17, 235);
				}
			} } }
		}
	}
};

/* ---------- relevo distante ---------- */
struct Longe {
	Saida sol; double topo = MAR; Gerador &g; explicit Longe(Gerador &g_) : g(g_) {}
	struct Dist { // arvoreDistante()
		Saida &sol; double x, y, z, esc, giro; Dist(Saida &s, double x_, double y_, double z_, int X, int Z) : sol(s), x(x_), y(y_), z(z_) { esc = .86 + acaso(902, X, Z) * .28; giro = acaso(901, X, Z) * 6.2832; }
		void tri(P3 a, P3 b, P3 c, int tex, const P3 &dentro) {
			P3 u, v; for (int e = 0; e < 3; e++) { u[e] = b[e] - a[e]; v[e] = c[e] - a[e]; } P3 n = { u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0] };
			if (n[0] * ((a[0] + b[0] + c[0]) / 3 - dentro[0]) + n[1] * ((a[1] + b[1] + c[1]) / 3 - dentro[1]) + n[2] * ((a[2] + b[2] + c[2]) / 3 - dentro[2]) < 0) { std::swap(b, c); for (double &e : n) e = -e; }
			double m0 = std::fabs(n[0]), m1 = std::fabs(n[1]), m2 = std::fabs(n[2]); int face = m1 >= m0 * .7 && m1 >= m2 * .7 ? (n[1] > 0 ? 2 : 3) : m0 > m2 ? (n[0] > 0 ? 0 : 1) : (n[2] > 0 ? 4 : 5), luz = face == 2 ? 245 : face == 3 ? 140 : 200; sol.v(a[0], a[1], a[2], tex, face, 0, 0, 255, 0, 0, luz); sol.v(b[0], b[1], b[2], tex, face, 16, 0, 255, 0, 0, luz); sol.v(c[0], c[1], c[2], tex, face, 16, 16, 255, 0, 0, luz); sol.v(c[0], c[1], c[2], tex, face, 16, 16, 255, 0, 0, luz);
		}
		std::vector<P3> anel(double alto, double r, int n, double g_ = 0) { std::vector<P3> l(n); for (int k = 0; k < n; k++) l[k] = { x + std::cos(giro + g_ + (double)k / n * 6.2832) * r * esc, y + alto * esc, z + std::sin(giro + g_ + (double)k / n * 6.2832) * r * esc }; return l; }
		P3 ponta(double alto) { return { x, y + alto * esc, z }; }
		void gomo(double meio, double r, double cima, double baixo, int n, int tex, double g_ = 0) { auto l = anel(meio, r, n, g_); P3 c = ponta(cima), b = ponta(baixo), dentro = ponta(meio); for (int k = 0; k < n; k++) { P3 q = l[(k + 1) % n]; tri(l[k], q, c, tex, dentro); tri(l[k], q, b, tex, dentro); } }
		void tronco(double alto, double r, int tex) { auto a = anel(-1, r, 3), b = anel(alto, r * .6, 3); P3 dentro = ponta(alto / 2); for (int k = 0; k < 3; k++) { int l = (k + 1) % 3; tri(a[k], a[l], b[k], tex, dentro); tri(b[k], a[l], b[l], tex, dentro); } }
		void faz(int bio, bool longe) {
			if (longe) { static const double G[4][4] = { { 3, 4.6, 6.3, 1.5 }, { 3.2, 6.6, 9.1, 3 }, { 2, 3.8, 5, .5 }, { 2.2, 3.8, 8.4, 1 } }; static const int X_[4] = { T::av_mar, T::av_rosa, T::av_oliva, T::av_gelo }; gomo(G[bio][1], G[bio][0], G[bio][2], G[bio][3], 4, X_[bio]); }
			else if (bio == 0) { tronco(3.6, .6, T::av_casca_mar); gomo(4.6, 3, 6.3, 3.6, 6, T::av_mar); } else if (bio == 1) { tronco(6, .55, T::av_casca_rubra); gomo(6.9, 3.2, 9.1, 6.1, 6, T::av_rosa); gomo(5.6, 2.7, 7, 3.6, 5, T::av_rosa2, .5); }
			else if (bio == 3) { tronco(3, .45, T::av_casca_gelo); gomo(3.4, 2.3, 6.2, 2.4, 5, T::av_gelo2); gomo(5.6, 1.6, 8.4, 4.9, 5, T::av_gelo, .6); } else { gomo(1.4, 1.1, 3.4, -.4, 5, T::av_casca_duna); gomo(4, 2.1, 5, 3.5, 5, T::av_oliva, .4); }
		}
	};
	static int texSolo(int id) { return id == B::rocha ? T::rocha : id == B::barro ? T::barro : id == B::cinza ? T::cinza : id == B::terra ? T::terra : id == B::cascalho ? T::cascalho : id == B::areia ? T::areia : T::escoria; } // T[c.solo]
	struct Cel { bool tem = false; double y = 0; int tex = 0, bio = 0; bool agua = false; };
	void face(int d, double x, double y0, double z, double l, double y1, int tex, int a) { const Face &F = FACES[d]; for (auto &C : CANTO) { int p[3]; for (int e = 0; e < 3; e++) p[e] = F.o[e] + F.u[e] * C[0] + F.v[e] * C[1]; sol.v(x + p[0] * l, p[1] ? y1 : y0, z + p[2] * l, tex, d, C[0] * 64, C[1] * 64, 255, 0, 0, a); } }
	void faz(double px, double pz, double raio, double furo) {
		const int S = 8, n = (int)std::ceil(raio / S), L = 2 * n + 3; const double ox = std::floor(px / S) * S, oz = std::floor(pz / S) * S; std::vector<Col> cantos(L * L); std::vector<char> ja(L * L, 0), feita(L * L, 0); std::vector<Cel> cel(L * L);
		auto canto = [&](int i, int j) -> const Col & { int k = (i + n + 1) * L + j + n + 1; if (!ja[k]) { cantos[k] = g.relevo(ox + i * S, oz + j * S); ja[k] = 1; } return cantos[k]; };
		auto pega = [&](int i, int j) -> Cel {
			if (i < -n - 1 || j < -n - 1 || i > n || j > n) return {}; int k = (i + n + 1) * L + j + n + 1; if (feita[k]) return cel[k]; feita[k] = 1; double d = hipot((i + .5) * S + ox - px, (j + .5) * S + oz - pz); if (d < furo || d > raio) return cel[k];
			const Col c0 = canto(i, j); double h = arred((c0.h + canto(i + 1, j).h + canto(i, j + 1).h + canto(i + 1, j + 1).h) / 4); int bio = c0.bio; bool agua = h < MAR && c0.sumi < 0, neve = c0.neve >= 0 ? c0.neve != 0 : h > MAR + 36;
			int tex = agua ? T::agua : bio == 6 ? T::limo : bio == 7 ? (c0.brasa ? T::magma : texSolo(c0.solo)) : bio == 2 || bio == 5 ? T::areia : bio == 3 ? T::neve : bio == 4 ? (neve ? T::neve : T::rocha) : bio == 1 ? T::ouro_topo : T::relva_topo; return cel[k] = { true, agua ? MAR + .85 : h + 1, tex, bio, agua };
		};
		static const int V[4][3] = { { 0, 1, 0 }, { 1, -1, 0 }, { 4, 0, 1 }, { 5, 0, -1 } };
		for (int i = -n; i < n; i++) for (int j = -n; j < n; j++) {
			Cel c = pega(i, j); if (!c.tem) continue; double x = ox + i * S, z = oz + j * S; topo = std::max(topo, c.y + 14); face(2, x, c.y - 1, z, S, c.y, c.tex, 235);
			for (auto &v : V) { Cel w = pega(i + v[1], j + v[2]); i64 onde = (i64)(v[1] ? x + (v[1] > 0 ? S : 0) : z + (v[2] > 0 ? S : 0)); bool borda = !(onde & 15); double viz = w.tem ? w.y : c.y, ate = borda && !c.agua ? std::min(viz, c.y - 8) : viz; if (ate < c.y - .5) face(v[0], x, ate, z, S, c.y, c.agua ? T::agua : c.bio == 4 ? T::rocha : T::terra, 190); }
		}
		const int alcance = (int)std::ceil(raio / 16), ccx = (int)std::floor(px / 16), ccz = (int)std::floor(pz / 16);
		for (int i = ccx - alcance; i <= ccx + alcance; i++) for (int j = ccz - alcance; j <= ccz + alcance; j++) { double d = hipot(i * 16 + 8 - px, j * 16 + 8 - pz); if (d < furo - 12 || d > raio - 8) continue; for (const Arv &a : g.arvoresDe(i, j)) { Cel c = pega((int)std::floor((a.x - ox) / S), (int)std::floor((a.z - oz) / S)); if (!c.tem || c.agua) continue; Dist(sol, a.x + .5, c.y - .5, a.z + .5, a.x, a.z).faz(a.bio, d > std::max(230.0, furo + 90)); } }
	}
};
