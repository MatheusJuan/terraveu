// Prova do núcleo sem o Godot, para godot/provas/mundo-nativo.mjs e mundo-malha.mjs.
//   prova.exe <semente> <geração> <saída> cx cz cx cz ...          por chunk: topo (4 bytes) e blocos (2 bytes cada)
//   prova.exe <semente> <geração> <saída> malha cx cz x y z id     os nove chunks em volta de (cx, cz), luz e malha antes e depois de trocar um bloco, e o relevo distante
#include "malha.hpp"
#include <chrono>
#include <cstdio>
#include <cstdlib>
#include <cstring>
static FILE *f; static double agora() { return std::chrono::duration<double, std::milli>(std::chrono::steady_clock::now().time_since_epoch()).count(); }
static void grava(const Saida &s) { int n = s.n(); fwrite(&n, 4, 1, f); fwrite(s.p.data(), 4, s.p.size(), f); fwrite(s.d.data(), 1, s.d.size(), f); fwrite(s.l.data(), 1, s.l.size(), f); }
int main(int n, char **a) {
	Gerador g(atoll(a[1]), atoi(a[2])); f = fopen(a[3], "wb"); double t = agora();
	if (const char *e = getenv("PROTEGE")) while (*e) { char *x; int q = (int)strtol(e, &x, 10); if (*x != ':') break; do { g.protege[q].insert(strtoll(x + 1, &x, 10)); } while (*x == ','); e = *x == ';' ? x + 1 : x; } // "0:chave,chave;3:chave": frente e chunks já construídos
	if (std::string(a[4]) != "malha") { std::vector<Bl> b(CELULAS); for (int i = 4; i + 1 < n; i += 2) { int topo = g.gerar(atoi(a[i]), atoi(a[i + 1]), b.data()); fwrite(&topo, 4, 1, f); fwrite(b.data(), 2, CELULAS, f); } t = agora() - t; fclose(f); printf("%.2f ms por chunk\n", t / ((n - 4) / 2)); return 0; }
	const int cx = atoi(a[5]), cz = atoi(a[6]), x = atoi(a[7]), y = atoi(a[8]), z = atoi(a[9]), id = atoi(a[10]); static int32_t b[25][CELULAS]; static uint8_t l[25][3][CELULAS]; std::vector<Bl> u(CELULAS); int topo[25]; bool tem[25] = {}; for (int i = 0; i < 25; i++) { topo[i] = g.gerar(cx + i / 5 - 2, cz + i % 5 - 2, u.data()); std::copy(u.begin(), u.end(), b[i]); }
	auto volta = [&](int c) { Volta V; for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) { int X = c / 5 + i, Z = c % 5 + j, k = X * 5 + Z, q = (i + 1) * 3 + j + 1; if (X < 0 || X > 4 || Z < 0 || Z > 4 || !tem[k]) continue; V.b[q] = b[k]; V.topo[q] = topo[k]; for (int e = 0; e < 3; e++) V.l[q][e] = l[k][e]; } return V; };
	t = agora(); for (int i = 0; i < 25; i++) { tem[i] = true; Volta V = volta(i); Luz(V).entrar(); } double tl = (agora() - t) / 25, tm = 0;
	auto mostra = [&]() { for (int i = 1; i < 4; i++) for (int j = 1; j < 4; j++) { fwrite(l[i * 5 + j], 1, 3 * CELULAS, f); Volta V = volta(i * 5 + j); double t0 = agora(); Malhador m(V, cx + i - 2, cz + j - 2); m.malhar(true); tm += agora() - t0; for (const Saida *s : { &m.M.sol, &m.M.pla, &m.M.arv, &m.M.arvL, &m.M.agu, &m.M.vid }) grava(*s); } };
	mostra(); { Volta V = volta(12); int i = Volta::cel(x, y, z), era = b[12][i]; b[12][i] = id; if (id && y > topo[12]) topo[12] = y; V.topo[4] = topo[12]; Luz(V).mudar(x, y, z, era, id); } mostra();
	t = agora(); Longe h(g); h.faz(cx * 16 + 5.3, cz * 16 + 9.1, 304, 72); double th = agora() - t; grava(h.sol); fclose(f); printf("luz %.2f ms, malha %.2f ms por chunk, relevo distante %.0f ms\n", tl, tm / 18, th); return 0;
}
