// NucleoNativo: o gerador, a luz e a malha para o GDScript. Usa direto a interface C do Godot, sem godot-cpp, para não baixar nada.
// Todo argumento e todo retorno é Variant. Quem dá forma de jogo a estes números é godot/mundo/gerador.gd e godot/nucleo/mundo.gd.
#include "malha.hpp"
#include "gdextension_interface.h"

typedef GDExtensionConstVariantPtr Cv; typedef GDExtensionVariantPtr Vv;
static GDExtensionClassLibraryPtr lib;
#define API(tipo, nome) static tipo nome;
API(GDExtensionInterfaceVariantNewNil, variant_new_nil) API(GDExtensionInterfaceVariantDestroy, variant_destroy) API(GDExtensionInterfaceVariantGetType, variant_get_type)
API(GDExtensionInterfaceStringNameNewWithLatin1Chars, string_name_new_with_latin1_chars) API(GDExtensionInterfaceStringNewWithUtf8Chars, string_new_with_utf8_chars)
API(GDExtensionInterfacePackedByteArrayOperatorIndex, packed_byte_array_operator_index) API(GDExtensionInterfacePackedByteArrayOperatorIndexConst, packed_byte_array_operator_index_const) API(GDExtensionInterfacePackedFloat64ArrayOperatorIndex, packed_float64_array_operator_index) API(GDExtensionInterfacePackedInt64ArrayOperatorIndexConst, packed_int64_array_operator_index_const) API(GDExtensionInterfacePackedInt32ArrayOperatorIndex, packed_int32_array_operator_index) API(GDExtensionInterfacePackedInt32ArrayOperatorIndexConst, packed_int32_array_operator_index_const) API(GDExtensionInterfacePackedVector3ArrayOperatorIndex, packed_vector3_array_operator_index)
API(GDExtensionInterfaceArrayOperatorIndex, array_operator_index) API(GDExtensionInterfaceArrayOperatorIndexConst, array_operator_index_const)
API(GDExtensionInterfaceObjectSetInstance, object_set_instance) API(GDExtensionInterfaceClassdbConstructObject2, classdb_construct_object2) API(GDExtensionInterfaceClassdbRegisterExtensionClass5, classdb_register_extension_class5) API(GDExtensionInterfaceClassdbRegisterExtensionClassMethod, classdb_register_extension_class_method) API(GDExtensionInterfaceClassdbUnregisterExtensionClass, classdb_unregister_extension_class)
#undef API
static GDExtensionVariantFromTypeConstructorFunc de_tipo[GDEXTENSION_VARIANT_TYPE_VARIANT_MAX]; static GDExtensionTypeFromVariantConstructorFunc para_tipo[GDEXTENSION_VARIANT_TYPE_VARIANT_MAX]; static GDExtensionPtrConstructor cria[GDEXTENSION_VARIANT_TYPE_VARIANT_MAX]; static GDExtensionPtrDestructor solta[GDEXTENSION_VARIANT_TYPE_VARIANT_MAX]; static GDExtensionPtrBuiltInMethod m_tamanho[GDEXTENSION_VARIANT_TYPE_VARIANT_MAX], m_redim[GDEXTENSION_VARIANT_TYPE_VARIANT_MAX];
enum { INT = GDEXTENSION_VARIANT_TYPE_INT, REAL = GDEXTENSION_VARIANT_TYPE_FLOAT, BOOLEANO = GDEXTENSION_VARIANT_TYPE_BOOL, LISTA = GDEXTENSION_VARIANT_TYPE_ARRAY, BYTES = GDEXTENSION_VARIANT_TYPE_PACKED_BYTE_ARRAY, REAIS = GDEXTENSION_VARIANT_TYPE_PACKED_FLOAT64_ARRAY, INTS = GDEXTENSION_VARIANT_TYPE_PACKED_INT64_ARRAY, BLOCOS_ = GDEXTENSION_VARIANT_TYPE_PACKED_INT32_ARRAY, VETS = GDEXTENSION_VARIANT_TYPE_PACKED_VECTOR3_ARRAY };

// Um valor do Godot de até 16 bytes (Array e os Packed), solto sozinho no fim do bloco.
struct Tipo {
	alignas(8) uint8_t m[16] = {}; int t; explicit Tipo(int t_) : t(t_) { cria[t](m, nullptr); } Tipo(int t_, Cv v) : t(t_) { para_tipo[t](m, (Vv)v); } ~Tipo() { solta[t](m); } Tipo(const Tipo &) = delete; Tipo &operator=(const Tipo &) = delete;
	i64 n() const { i64 r = 0; m_tamanho[t]((void *)m, nullptr, &r, 0); return r; }
	void redim(i64 n) { i64 r = 0; const void *a[1] = { &n }; m_redim[t](m, a, &r, 1); }
	void sai(Vv v) { variant_destroy(v); de_tipo[t](v, m); }
};
static double real(Cv v) { switch (variant_get_type(v)) { case INT: { i64 r; para_tipo[INT](&r, (Vv)v); return (double)r; } case REAL: { double r; para_tipo[REAL](&r, (Vv)v); return r; } case BOOLEANO: { GDExtensionBool r; para_tipo[BOOLEANO](&r, (Vv)v); return r; } default: return 0; } }
static i64 inte(Cv v) { return (i64)real(v); }
static void devolve(Vv r, i64 x) { variant_destroy(r); de_tipo[INT](r, &x); }
static void devolve(Vv r, const std::vector<double> &l) { Tipo o(REAIS); o.redim((i64)l.size()); if (!l.empty()) std::memcpy(packed_float64_array_operator_index(o.m, 0), l.data(), l.size() * 8); o.sai(r); }
static void devolve(Vv r, const uint8_t *p, size_t n) { Tipo o(BYTES); o.redim((i64)n); if (n) std::memcpy(packed_byte_array_operator_index(o.m, 0), p, n); o.sai(r); }
static void poe(Tipo &lista, i64 i, const Saida &s) { if (!s.n()) return; Tipo p(VETS); p.redim(s.n()); std::memcpy(packed_vector3_array_operator_index(p.m, 0), s.p.data(), s.p.size() * 4); p.sai(array_operator_index(lista.m, i)); devolve(array_operator_index(lista.m, i + 1), s.d.data(), s.d.size()); devolve(array_operator_index(lista.m, i + 2), s.l.data(), s.l.size()); }

struct Inst { std::unique_ptr<Gerador> g; std::vector<uint8_t> rasc; };
// Nove chunks em volta, cinco valores cada: blocos, três luzes e topo; blocos nulo quando o chunk não existe. Os dados seguem do Godot: aqui só se lê.
struct Nove {
	Tipo lista; std::vector<std::unique_ptr<Tipo>> preso; Volta V; bool ok = true;
	const Tipo &pega(int i, int tipo) { preso.emplace_back(new Tipo(tipo, array_operator_index_const(lista.m, i))); if (preso.back()->n() != CELULAS) ok = false; return *preso.back(); }
	explicit Nove(Cv v) : lista(LISTA, v) {
		if (lista.n() != 45) { ok = false; return; }
		for (int c = 0; c < 9 && ok; c++) {
			if (variant_get_type(array_operator_index_const(lista.m, c * 5)) != BLOCOS_) continue; const Tipo &b = pega(c * 5, BLOCOS_); if (!ok) return; V.b[c] = packed_int32_array_operator_index_const(b.m, 0);
			for (int k = 0; k < 3; k++) { const Tipo &l = pega(c * 5 + 1 + k, BYTES); if (!ok) return; V.l[c][k] = const_cast<uint8_t *>(packed_byte_array_operator_index_const(l.m, 0)); } V.topo[c] = (int)inte(array_operator_index_const(lista.m, c * 5 + 4));
		}
		ok = ok && V.b[4];
	}
	void devolve_luz(Vv r) { Tipo o(LISTA); o.redim(28); i64 sujos = 0; for (int c = 0; c < 9; c++) { for (int k = 0; k < 3; k++) if (V.mexeu[c][k]) devolve(array_operator_index(o.m, c * 3 + k), V.l[c][k], CELULAS); if (V.sujo[c]) sujos |= 1ll << c; } devolve(array_operator_index(o.m, 27), sujos); o.sai(r); }
};

/* ---------- os métodos ---------- */
typedef void (*Metodo)(Inst *, const Cv *, Vv);
static void ini(Inst *i, const Cv *a, Vv) { i->g.reset(new Gerador(inte(a[0]), (int)inte(a[1]))); for (int f = 0; f < 4; f++) { Tipo l(INTS, a[2 + f]); i64 n = l.n(); const int64_t *p = n ? packed_int64_array_operator_index_const(l.m, 0) : nullptr; for (i64 k = 0; k < n; k++) i->g->protege[f].insert(p[k]); } }
static void gerar(Inst *i, const Cv *a, Vv r) { std::vector<Bl> b(CELULAS); const int topo = i->g->gerar((int)inte(a[0]), (int)inte(a[1]), b.data()); Tipo o(BLOCOS_); o.redim(CELULAS + 1); int32_t *p = packed_int32_array_operator_index(o.m, 0); std::copy(b.begin(), b.end(), p); p[CELULAS] = topo; o.sai(r); } // o último número é o topo
static void coluna_(const Col &c, Vv r) { devolve(r, { c.h, (double)c.bio, c.serra, (double)c.neve, (double)c.de, (double)c.para, c.mis, c.pesos[0], c.pesos[1], c.pesos[2], c.pesos[3], (double)c.frio, (double)c.mar, c.mesa, c.oasis, (double)c.brasa, c.lava, c.vul, (double)c.centro, c.cx, c.cz, (double)c.poca, c.tox, c.raioT, c.mancha_t, c.fundo, c.borda, c.sumi, c.agua, c.bico, (double)c.solo }); }
static void coluna(Inst *i, const Cv *a, Vv r) { coluna_(i->g->coluna(real(a[0]), real(a[1])), r); }
static void relevo(Inst *i, const Cv *a, Vv r) { coluna_(i->g->relevo(real(a[0]), real(a[1])), r); }
static void cavado(Inst *i, const Cv *a, Vv r) { devolve(r, (i64)i->g->cavado(real(a[0]), real(a[1]), real(a[2]))); }
static void nascer(Inst *i, const Cv *, Vv r) {
	Gerador &g = *i->g; for (int R = 0; R < 400; R += 6) for (int a = 0; a < 8; a++) { double x = arred(std::cos(a * .785) * R), z = arred(std::sin(a * .785) * R); Col c = g.coluna(x, z); if (c.bio == BIO::CAMPINA && c.h > MAR + 2 && c.h < MAR + 22 && !g.cavado(x, c.h, z) && !g.cavado(x, c.h - 1, z)) return devolve(r, { x + .5, c.h + 1.01, z + .5 }); } devolve(r, { .5, g.coluna(0, 0).h + 2, .5 });
}
static std::vector<double> raro_(const Raro *s) { if (!s) return {}; return { s->x, s->z, s->raio, s->borda, s->fundo, s->queda }; }
static void sumidouro(Inst *i, const Cv *a, Vv r) { Gerador &g = *i->g; if (!g.v4) return devolve(r, std::vector<double>()); auto s = g.perto(Gerador::SUM, real(a[0]), real(a[1])); devolve(r, raro_(s.r && s.t < 1.3 ? s.r : nullptr)); }
static void acharSumidouro(Inst *i, const Cv *a, Vv r) { Gerador &g = *i->g; const Raro *m = nullptr; double x = real(a[0]), z = real(a[1]); int al = (int)inte(a[2]); if (g.v4) for (int p = -al; p <= al; p++) for (int q = -al; q <= al; q++) { const Raro *s = g.raro(Gerador::SUM, (i64)std::floor(x / 330) + p, (i64)std::floor(z / 330) + q); if (s && (!m || hipot(s->x - x, s->z - z) < hipot(m->x - x, m->z - z))) m = s; } devolve(r, raro_(m)); }
static void arvoresDe(Inst *i, const Cv *a, Vv r) { std::vector<double> o; for (const Arv &q : i->g->arvoresDe(inte(a[0]), inte(a[1]))) o.insert(o.end(), { (double)q.x, (double)q.z, q.h, (double)q.bio }); devolve(r, o); }
static void cratera_(std::vector<double> &o, const Cratera *c) { o.insert(o.end(), { c->x, c->z, c->y, c->giro, (double)c->tem, (double)c->anel }); for (auto &p : c->pousos) o.insert(o.end(), { p.x, p.z, p.a }); }
static void toca_(std::vector<double> &o, const Toca *t) { o.insert(o.end(), { (double)t->x, (double)t->z, t->y, t->h, t->d, t->dx, t->dz }); }
static void lugares(Inst *i, const Cv *a, Vv r) {
	Gerador &g = *i->g; const double x = real(a[1]), z = real(a[2]); const int raio = (int)inte(a[3]); std::vector<double> o;
	switch (inte(a[0])) {
		case 0: for (auto m : g.minasPerto(x, z)) { o.insert(o.end(), { (double)m->x, (double)m->z, m->h, (double)m->y, (double)m->andar, (double)m->seg.size() }); for (auto &s : m->seg) o.insert(o.end(), { (double)s.x, (double)s.z, (double)s.dx, (double)s.dz, (double)s.n, (double)s.fim, (double)s.sobe }); } break;
		case 1: for (auto s : g.cavernasPerto(x, z)) o.insert(o.end(), { (double)s->x, (double)s->z, (double)s->y, s->ax, s->az, s->alto, (double)s->cor, (double)s->tipo, s->ent[0], s->ent[1], s->ent[2], s->pe[0], s->pe[1], s->pe[2], (double)(int32_t)s->sem }); break;
		case 2: for (auto e : g.estruturasPerto(x, z)) o.insert(o.end(), { (double)e->x, (double)e->z, e->h, (double)e->tipo }); break;
		case 3: for (auto s : g.sinosPerto(x, z, raio)) o.insert(o.end(), { (double)s->x, (double)s->z, s->h }); break;
		case 4: for (auto t : g.tocasPerto(x, z, raio)) toca_(o, t); break;
		case 5: for (auto c : g.craterasPerto(x, z, raio)) cratera_(o, c); break;
		case 6: for (auto q : g.observatoriosPerto(x, z, raio)) o.insert(o.end(), { (double)q->x, (double)q->z, q->y, (double)q->dx, (double)q->dz }); break;
		case 7: if (auto c = g.crateraEm(x, z)) cratera_(o, c); break;
		case 8: if (auto t = g.tocaDaRegiao(x, z)) toca_(o, t); break;
	}
	devolve(r, o);
}
static void entrar(Inst *i, const Cv *a, Vv r) { Nove n(a[0]); if (!n.ok) return; i->rasc.resize(27 * (size_t)CELULAS); n.V.rasc = i->rasc.data(); Luz(n.V).entrar(); n.devolve_luz(r); }
static void mudar(Inst *i, const Cv *a, Vv r) { Nove n(a[0]); if (!n.ok) return; i->rasc.resize(27 * (size_t)CELULAS); n.V.rasc = i->rasc.data(); Luz(n.V).mudar((int)inte(a[1]), (int)inte(a[2]), (int)inte(a[3]), (int)inte(a[4]), (int)inte(a[5])); n.devolve_luz(r); }
static void malhar(Inst *, const Cv *a, Vv r) { Nove n(a[0]); if (!n.ok) return; Malhador m(n.V, (int)inte(a[1]), (int)inte(a[2])); m.malhar(inte(a[3]) != 0); Tipo o(LISTA); o.redim(18); int k = 0; for (const Saida *s : { &m.M.sol, &m.M.pla, &m.M.arv, &m.M.arvL, &m.M.agu, &m.M.vid }) poe(o, 3 * k++, *s); o.sai(r); }
// A mesma malha, com o chão repartido para a placa: [posições de quem faz sombra, chão opaco nas seis direções de FACES, o resto do chão, planta, árvore, árvore leve, água, vidro], três listas cada depois da primeira.
// a[4]: por textura, 1 se tem recorte ou não serve ao grupo por direção (a lava é inclinada). Face sem céu em nenhum canto não faz sombra: o sol nunca chega nela.
static void repartir(Inst *, const Cv *a, Vv r) {
	Nove n(a[0]); if (!n.ok) return; Malhador m(n.V, (int)inte(a[1]), (int)inte(a[2])); m.malhar(inte(a[3]) != 0); Tipo rec(BYTES, a[4]); const uint8_t *fora = rec.n() >= 256 ? packed_byte_array_operator_index_const(rec.m, 0) : nullptr;
	const Saida &s = m.M.sol; Saida g[7], som; for (int f = 0; f < s.n(); f += 4) {
		const uint8_t *d = &s.d[f * 4], *l = &s.l[f * 4]; const float *p = &s.p[f * 3]; const int lado = d[1] & 7, tipo = d[1] >> 3; const bool opaca = fora && !fora[d[0]] && (tipo == 0 || tipo == 4) && lado < 6; Saida &o = g[opaca ? lado : 6];
		o.p.insert(o.p.end(), p, p + 12); o.d.insert(o.d.end(), d, d + 16); o.l.insert(o.l.end(), l, l + 16); if (opaca && (l[0] | l[4] | l[8] | l[12])) som.p.insert(som.p.end(), p, p + 12);
	}
	Tipo o(LISTA); o.redim(37); if (som.n()) { Tipo p(VETS); p.redim(som.n()); std::memcpy(packed_vector3_array_operator_index(p.m, 0), som.p.data(), som.p.size() * 4); p.sai(array_operator_index(o.m, 0)); }
	int k = 0; for (const Saida *q : { &g[0], &g[1], &g[2], &g[3], &g[4], &g[5], &g[6], &m.M.pla, &m.M.arv, &m.M.arvL, &m.M.agu, &m.M.vid }) poe(o, 1 + 3 * k++, *q); o.sai(r);
}
static void arvore(Inst *, const Cv *a, Vv r) { Saida s; Arvore(s, -.5, 0, -.5, real(a[1]), real(a[2]), real(a[3]), real(a[4]), real(a[5]), false).faz(ARVORE[inte(a[0]) & (TB - 1)]); Tipo o(LISTA); o.redim(3); poe(o, 0, s); o.sai(r); }
static void horizonte(Inst *i, const Cv *a, Vv r) { Longe h(*i->g); h.faz(real(a[0]), real(a[1]), real(a[2]), real(a[3])); Tipo o(LISTA); o.redim(3); poe(o, 0, h.sol); o.sai(r); }

static const struct Ficha { const char *nome; Metodo f; int n; bool gera; } FICHAS[] = {
	{ "ini", ini, 6, false }, { "gerar", gerar, 2, true }, { "coluna", coluna, 2, true }, { "relevo", relevo, 2, true }, { "cavado", cavado, 3, true }, { "nascer", nascer, 0, true }, { "sumidouro", sumidouro, 2, true }, { "acharSumidouro", acharSumidouro, 3, true }, { "arvoresDe", arvoresDe, 2, true }, { "lugares", lugares, 4, true }, { "horizonte", horizonte, 4, true },
	{ "entrar", entrar, 1, false }, { "mudar", mudar, 6, false }, { "malhar", malhar, 4, false }, { "repartir", repartir, 5, false }, { "arvore", arvore, 6, false } };
// Sem ini(), o que depende do gerador devolve nulo em vez de derrubar o jogo.
static void chama(void *ficha, void *inst, const Cv *args, GDExtensionInt n, Vv ret, GDExtensionCallError *e) { const Ficha &f = *(const Ficha *)ficha; if (n != f.n) { if (e) { e->error = n < f.n ? GDEXTENSION_CALL_ERROR_TOO_FEW_ARGUMENTS : GDEXTENSION_CALL_ERROR_TOO_MANY_ARGUMENTS; e->expected = f.n; } return; } if (e) e->error = GDEXTENSION_CALL_OK; if (f.gera && !((Inst *)inst)->g) return; f.f((Inst *)inst, args, ret); }
static void chama_ptr(void *ficha, void *inst, const GDExtensionConstTypePtr *args, GDExtensionTypePtr ret) { chama(ficha, inst, (const Cv *)args, ((const Ficha *)ficha)->n, ret, nullptr); }

struct Nome { alignas(8) uint8_t m[8]; explicit Nome(const char *s) { string_name_new_with_latin1_chars(m, s, true); } };
static GDExtensionObjectPtr nasce(void *, GDExtensionBool) { static Nome pai("RefCounted"), eu("NucleoNativo"); GDExtensionObjectPtr o = classdb_construct_object2(pai.m); object_set_instance(o, eu.m, new Inst()); return o; }
static void morre(void *, GDExtensionClassInstancePtr i) { delete (Inst *)i; }
static void abre(void *, GDExtensionInitializationLevel nivel) {
	if (nivel != GDEXTENSION_INITIALIZATION_SCENE) return; static Nome pai("RefCounted"), eu("NucleoNativo"), vazio(""), arg("a"); alignas(8) static uint8_t texto[8]; string_new_with_utf8_chars(texto, "");
	GDExtensionClassCreationInfo5 c = {}; c.is_exposed = true; c.create_instance_func = nasce; c.free_instance_func = morre; classdb_register_extension_class5(lib, eu.m, pai.m, &c);
	for (const Ficha &f : FICHAS) {
		Nome nome(f.nome); GDExtensionPropertyInfo p = {}; p.type = GDEXTENSION_VARIANT_TYPE_NIL; p.name = arg.m; p.class_name = vazio.m; p.hint_string = texto; p.usage = 6 | 131072; /* padrão, e nulo quer dizer Variant */ std::vector<GDExtensionPropertyInfo> ps(f.n + 1, p); std::vector<GDExtensionClassMethodArgumentMetadata> meta(f.n + 1, GDEXTENSION_METHOD_ARGUMENT_METADATA_NONE);
		GDExtensionClassMethodInfo m = {}; m.name = nome.m; m.method_userdata = (void *)&f; m.call_func = chama; m.ptrcall_func = chama_ptr; m.method_flags = GDEXTENSION_METHOD_FLAGS_DEFAULT; m.has_return_value = true; m.return_value_info = &ps[f.n]; m.return_value_metadata = GDEXTENSION_METHOD_ARGUMENT_METADATA_NONE; m.argument_count = f.n; m.arguments_info = ps.data(); m.arguments_metadata = meta.data(); classdb_register_extension_class_method(lib, eu.m, &m);
	}
}
static void fecha(void *, GDExtensionInitializationLevel nivel) { if (nivel == GDEXTENSION_INITIALIZATION_SCENE) { static Nome eu("NucleoNativo"); classdb_unregister_extension_class(lib, eu.m); } }
extern "C" __declspec(dllexport) GDExtensionBool terraveu_nucleo(GDExtensionInterfaceGetProcAddress pega, GDExtensionClassLibraryPtr l, GDExtensionInitialization *r) {
	lib = l; bool ok = true;
#define PEGA(nome) nome = (decltype(nome))pega(#nome); ok = ok && nome;
	PEGA(variant_new_nil) PEGA(variant_destroy) PEGA(variant_get_type) PEGA(string_name_new_with_latin1_chars) PEGA(string_new_with_utf8_chars) PEGA(packed_byte_array_operator_index) PEGA(packed_byte_array_operator_index_const) PEGA(packed_float64_array_operator_index) PEGA(packed_int64_array_operator_index_const) PEGA(packed_int32_array_operator_index) PEGA(packed_int32_array_operator_index_const) PEGA(packed_vector3_array_operator_index) PEGA(array_operator_index) PEGA(array_operator_index_const) PEGA(object_set_instance) PEGA(classdb_construct_object2) PEGA(classdb_register_extension_class5) PEGA(classdb_register_extension_class_method) PEGA(classdb_unregister_extension_class)
	auto de = (GDExtensionInterfaceGetVariantFromTypeConstructor)pega("get_variant_from_type_constructor"); auto para = (GDExtensionInterfaceGetVariantToTypeConstructor)pega("get_variant_to_type_constructor"); auto novo = (GDExtensionInterfaceVariantGetPtrConstructor)pega("variant_get_ptr_constructor"); auto fim = (GDExtensionInterfaceVariantGetPtrDestructor)pega("variant_get_ptr_destructor"); auto met = (GDExtensionInterfaceVariantGetPtrBuiltinMethod)pega("variant_get_ptr_builtin_method"); if (!ok || !de || !para || !novo || !fim || !met) return false;
	for (int t : { (int)BOOLEANO, (int)INT, (int)REAL, (int)LISTA, (int)BYTES, (int)REAIS, (int)INTS, (int)BLOCOS_, (int)VETS }) { auto T_ = (GDExtensionVariantType)t; de_tipo[t] = de(T_); para_tipo[t] = para(T_); if (t < LISTA) continue; cria[t] = novo(T_, 0); solta[t] = fim(T_); Nome size("size"), resize("resize"); m_tamanho[t] = met(T_, size.m, 3173160232); m_redim[t] = met(T_, resize.m, 848867239); if (!cria[t] || !solta[t] || !m_tamanho[t] || !m_redim[t]) return false; }
	r->minimum_initialization_level = GDEXTENSION_INITIALIZATION_SCENE; r->initialize = abre; r->deinitialize = fecha; return true;
}
