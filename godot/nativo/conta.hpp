// As contas do JavaScript que o C++ não faz igual: sorteio de 32 bits, arredondamento, hipotenusa e ruído. Porte de src/nucleo.js.
#pragma once
#include <algorithm>
#include <cmath>
#include <cstdint>
#include <cstring>
#include <functional>
#include <string>
#include <unordered_map>
#include <vector>
#include "tabelas.inc"

static const int H = 144, MAR = 36, CELULAS = 256 * H;
static const double PI = 3.141592653589793;
typedef int64_t i64;
typedef uint16_t Bl; // número de um bloco: os de lote passam de 255

struct Sorteio {
	uint32_t a;
	explicit Sorteio(i64 s) : a((uint32_t)s) {}
	double operator()() { a += 0x6D2B79F5u; uint32_t t = (a ^ a >> 15) * (1u | a); t = (t + (t ^ t >> 7) * (61u | t)) ^ t; return (t ^ t >> 14) / 4294967296.0; }
};
static inline uint32_t mistura(i64 s, i64 x, i64 z) { uint32_t h = (uint32_t)s ^ (uint32_t)x * 374761393u ^ (uint32_t)z * 668265263u; h = (h ^ h >> 13) * 1274126177u; return h ^ h >> 16; }
static inline double acaso(i64 s, i64 x, i64 z) { return mistura(s, x, z) / 4294967296.0; }
static inline double lerp_(double a, double b, double t) { return a + (b - a) * t; }
static inline double sob(double t) { return t * t * t * (t * (t * 6 - 15) + 10); }
static inline double passo(double a, double b, double x) { x = std::min(1.0, std::max(0.0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }
static inline double arred(double x) { double c = std::ceil(x); return c - .5 > x ? c - 1 : c; } // Math.round: meio vai para cima
static inline int chao_(double x) { return (int)std::floor(x); }
static inline int inteiro(double x) { return (int)x; } // x | 0
static inline i64 chave(i64 cx, i64 cz) { return (cx + 32768) * 65536 + (cz + 32768); }
// Math.hypot do V8: divide pelo maior e soma com compensação. A conta direta erra o último bit às vezes.
static inline double hipot(std::initializer_list<double> v) {
	double m = 0; for (double x : v) m = std::max(m, std::fabs(x)); if (m == 0) return 0; double s = 0, c = 0;
	for (double x : v) { double n = std::fabs(x) / m, q = n * n - c, p = s + q; c = (p - s) - q; s = p; } return std::sqrt(s) * m;
}
static inline double hipot(double a, double b) { return hipot({ a, b }); }

struct Ruido {
	uint8_t p[512];
	explicit Ruido(i64 seed) { Sorteio r(seed); uint8_t q[256]; for (int i = 0; i < 256; i++) q[i] = (uint8_t)i; for (int i = 255; i > 0; i--) { int j = inteiro(r() * (i + 1)); std::swap(q[i], q[j]); } for (int i = 0; i < 512; i++) p[i] = q[i & 255]; }
	static inline double g2(int h, double x, double y) { return ((h & 1) ? -x : x) + ((h & 2) ? -y : y) + ((h & 4) ? x * .4 : y * .4); }
	static inline double g3(int h, double x, double y, double z) { h &= 15; double u = h < 8 ? x : y, v = h < 4 ? y : h == 12 || h == 14 ? x : z; return ((h & 1) ? -u : u) + ((h & 2) ? -v : v); }
	double n2(double x, double y) const {
		double X = std::floor(x), Y = std::floor(y); int a = (int)((i64)X & 255), b = (int)((i64)Y & 255); x -= X; y -= Y;
		double u = sob(x), v = sob(y); int A = p[a] + b, C = p[a + 1] + b;
		return .75 * lerp_(lerp_(g2(p[A], x, y), g2(p[C], x - 1, y), u), lerp_(g2(p[A + 1], x, y - 1), g2(p[C + 1], x - 1, y - 1), u), v);
	}
	double n3(double x, double y, double z) const {
		double X = std::floor(x), Y = std::floor(y), Z = std::floor(z); int a = (int)((i64)X & 255), b = (int)((i64)Y & 255), c = (int)((i64)Z & 255); x -= X; y -= Y; z -= Z;
		double u = sob(x), v = sob(y), w = sob(z); int A_ = p[a] + b, AA = p[A_] + c, AB = p[A_ + 1] + c, D = p[a + 1] + b, DA = p[D] + c, DB = p[D + 1] + c;
		return lerp_(lerp_(lerp_(g3(p[AA], x, y, z), g3(p[DA], x - 1, y, z), u), lerp_(g3(p[AB], x, y - 1, z), g3(p[DB], x - 1, y - 1, z), u), v),
			lerp_(lerp_(g3(p[AA + 1], x, y, z - 1), g3(p[DA + 1], x - 1, y, z - 1), u), lerp_(g3(p[AB + 1], x, y - 1, z - 1), g3(p[DB + 1], x - 1, y - 1, z - 1), u), v), w);
	}
	double fbm(double x, double y, int o) const { double s = 0, a = .5; for (int i = 0; i < o; i++) { s += a * n2(x, y); x = x * 2.03 + 17.1; y = y * 2.03 - 9.7; a *= .5; } return s; }
};
