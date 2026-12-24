// Prova do gerador sem o Godot: prova.exe <semente> <geração> <saída> cx cz cx cz ...   Grava, por chunk, o topo (4 bytes) e os blocos.
#include "gerador.hpp"
#include <chrono>
#include <cstdio>
#include <cstdlib>
int main(int n, char **a) {
	Gerador g(atoll(a[1]), atoi(a[2])); FILE *f = fopen(a[3], "wb"); std::vector<uint8_t> b(CELULAS); double ms = 0;
	for (int i = 4; i + 1 < n; i += 2) { auto t = std::chrono::steady_clock::now(); int topo = g.gerar(atoi(a[i]), atoi(a[i + 1]), b.data()); ms += std::chrono::duration<double, std::milli>(std::chrono::steady_clock::now() - t).count(); fwrite(&topo, 4, 1, f); fwrite(b.data(), 1, CELULAS, f); }
	fclose(f); printf("%.2f ms por chunk\n", ms / ((n - 4) / 2)); return 0;
}
