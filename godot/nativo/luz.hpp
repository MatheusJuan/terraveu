// A luz do mundo: entrar() e mudar() da classe Mundo, em src/nucleo.js, sobre nove chunks. A luz anda no máximo quinze blocos: nunca passa do vizinho.
#pragma once
#include "conta.hpp"

struct Volta { // o chunk do meio e os oito em volta, na ordem dx * 3 + dz; b nulo: não existe
	const int32_t *b[9] = {}; uint8_t *l[9][3] = {}; int topo[9] = {}; bool sujo[9] = {}, mexeu[9][3] = {};
	uint8_t *rasc = nullptr; // 27 * CELULAS: com ele, a luz de um chunk só é copiada quando muda, e o original fica intacto
	inline void escreve(int c, int k) { if (mexeu[c][k]) return; mexeu[c][k] = true; if (rasc) { uint8_t *p = rasc + (c * 3 + k) * (size_t)CELULAS; std::memcpy(p, l[c][k], CELULAS); l[c][k] = p; } }
	static inline int qual(int x, int z) { return ((x >> 4) + 1) * 3 + (z >> 4) + 1; }
	static inline int cel(int x, int y, int z) { return (x & 15) | (z & 15) << 4 | y << 8; }
	inline bool tem(int c) const { return b[c] != nullptr; }
};
static const int DIRX[6] = { 1, -1, 0, 0, 0, 0 }, DIRY[6] = { 0, 0, 1, -1, 0, 0 }, DIRZ[6] = { 0, 0, 0, 0, 1, -1 };
static inline const uint8_t *EMITE(int k) { static const uint8_t NADA_[256] = {}; return k == 0 ? NADA_ : k == 1 ? LUZ1 : LUZ2; }

struct Luz {
	Volta &V; std::vector<int32_t> fila; size_t qi = 0;
	explicit Luz(Volta &v) : V(v) { fila.reserve(1 << 14); }
	inline void por(int x, int y, int z) { fila.push_back((x + 32) | (z + 32) << 8 | y << 16); }
	void marca(int x, int z) { int lx = x & 15, lz = z & 15; for (int i = lx ? 0 : -1; i <= (lx == 15); i++) for (int j = lz ? 0 : -1; j <= (lz == 15); j++) { int cx = (x >> 4) + i, cz = (z >> 4) + j; if (cx >= -1 && cx <= 1 && cz >= -1 && cz <= 1) V.sujo[(cx + 1) * 3 + cz + 1] = true; } }
	static inline bool dentro(int x, int z) { return x >= -16 && x < 32 && z >= -16 && z < 32; }
	void espalhar(int k, bool marcar) {
		while (qi < fila.size()) {
			int32_t q = fila[qi++]; int x = (q & 255) - 32, z = (q >> 8 & 255) - 32, y = q >> 16; if (!dentro(x, z)) continue; int c = Volta::qual(x, z); if (!V.tem(c)) continue; int l = V.l[c][k][Volta::cel(x, y, z)]; if (l < 2) continue;
			for (int d = 0; d < 6; d++) {
				int X = x + DIRX[d], Y = y + DIRY[d], Z = z + DIRZ[d]; if (Y < 0 || Y >= H || !dentro(X, Z)) continue; int n = Volta::qual(X, Z); if (!V.tem(n)) continue; int i = Volta::cel(X, Y, Z), op = OPAC[V.b[n][i]]; if (op > 14) continue;
				int v = k == 0 && d == 3 && l == 15 && op == 0 ? 15 : l - std::max(1, op); if (v > V.l[n][k][i]) { V.escreve(n, k); V.l[n][k][i] = (uint8_t)v; if (marcar) marca(X, Z); por(X, Y, Z); }
			}
		}
		fila.clear(); qi = 0;
	}
	// O chunk do meio acaba de chegar, com a luz zerada: acende a dele e a que atravessa as bordas.
	void entrar() {
		for (int k = 0; k < 3; k++) V.escreve(4, k); const int32_t *b = V.b[4]; const int topo = V.topo[4]; uint8_t *S = V.l[4][0]; std::memset(S, 15, CELULAS);
		for (int i = 0; i < 256; i++) { int l = 15; for (int y = topo; y >= 0; y--) { if (l > 0) l = std::max(0, l - OPAC[b[i | y << 8]]); S[i | y << 8] = (uint8_t)l; } }
		static const int VIZ[4] = { 7, 1, 5, 3 }, VX[4] = { 16, -16, 0, 0 }, VZ[4] = { 0, 0, 16, -16 };
		for (int k = 0; k < 3; k++) {
			uint8_t *L = V.l[4][k]; const uint8_t *E = EMITE(k); int lim = topo + 1;
			if (k) { for (int i = 0; i < CELULAS; i++) if (E[b[i]]) { L[i] = E[b[i]]; por(i & 15, i >> 8, i >> 4 & 15); } }
			else for (int y = 0; y <= topo; y++) for (int z = 0; z < 16; z++) for (int x = 0; x < 16; x++) { int i = x | z << 4 | y << 8, l = L[i] - 1; if (l < 1) continue; if ((x < 15 && L[i + 1] < l) || (x && L[i - 1] < l) || (z < 15 && L[i + 16] < l) || (z && L[i - 16] < l) || (y && L[i - 256] < l)) por(x, y, z); }
			for (int d = 0; d < 4; d++) {
				int v = VIZ[d]; if (!V.tem(v)) continue; int ate = std::min(H - 1, std::max(lim, V.topo[v] + 1) + (k ? 15 : 0));
				for (int y = 0; y <= ate; y++) for (int t = 0; t < 16; t++) {
					int a = d < 2 ? (d ? 0 : 15) | t << 4 : t | (d == 2 ? 15 : 0) << 4, e = d < 2 ? (d ? 15 : 0) | t << 4 : t | (d == 2 ? 0 : 15) << 4, la = L[a | y << 8], le = V.l[v][k][e | y << 8];
					if (la > le + 1) por(a & 15, y, a >> 4); else if (le > la + 1) por(VX[d] + (e & 15), y, VZ[d] + (e >> 4));
				}
			}
			espalhar(k, false);
		}
	}
	// O bloco (x, y, z) do chunk do meio era `era` e já é `id`: corrige a luz em volta e anota os chunks que precisam de malha nova.
	void mudar(int x, int y, int z, int era, int id) {
		const int i0 = Volta::cel(x, y, z); marca(x, z); std::vector<int> tira, volta;
		for (int k = 0; k < 3; k++) {
			const uint8_t *E = EMITE(k); if (k && !V.l[4][k][i0] && !E[id] && OPAC[era] == OPAC[id]) continue; V.escreve(4, k); uint8_t *L = V.l[4][k];
			tira.assign({ x, y, z, L[i0] }); volta.clear(); L[i0] = 0; if (E[id]) volta.insert(volta.end(), { x, y, z, E[id] });
			for (size_t q = 0; q < tira.size(); q += 4) {
				const int l = tira[q + 3], qx = tira[q], qy = tira[q + 1], qz = tira[q + 2];
				for (int d = 0; d < 6; d++) {
					int X = qx + DIRX[d], Y = qy + DIRY[d], Z = qz + DIRZ[d]; if (Y < 0 || Y >= H || !dentro(X, Z)) continue; int n = Volta::qual(X, Z); if (!V.tem(n)) continue; int i = Volta::cel(X, Y, Z), v = V.l[n][k][i]; if (!v) continue;
					if (v < l || (k == 0 && d == 3 && l == 15 && v == 15)) { V.escreve(n, k); V.l[n][k][i] = 0; marca(X, Z); tira.insert(tira.end(), { X, Y, Z, v }); int e = E[V.b[n][i]]; if (e) volta.insert(volta.end(), { X, Y, Z, e }); } else por(X, Y, Z);
				}
			}
			for (size_t q = 0; q < volta.size(); q += 4) { int X = volta[q], Z = volta[q + 2]; V.escreve(Volta::qual(X, Z), k); uint8_t &v = V.l[Volta::qual(X, Z)][k][Volta::cel(X, volta[q + 1], Z)]; if (v < volta[q + 3]) v = (uint8_t)volta[q + 3]; por(X, volta[q + 1], Z); }
			espalhar(k, true);
		}
	}
};
