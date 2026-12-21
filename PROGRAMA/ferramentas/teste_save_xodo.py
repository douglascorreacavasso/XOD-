# -*- coding: utf-8 -*-
"""Teste isolado do save_xodo.py (usa cópia temporária; nunca toca o DADOS real)."""
import json, os, shutil, sys, tempfile
AQUI = os.path.dirname(os.path.abspath(__file__))
tmp = tempfile.mkdtemp(prefix="xodo_save_teste_")
dados = os.path.join(tmp, "DADOS"); os.makedirs(dados)
real = os.path.join(os.path.dirname(AQUI), "DADOS", "xodo.json")
base = json.load(open(real, encoding="utf-8")) if os.path.exists(real) else {"versao": 1, "nome": "Teste", "forma": "ovo", "estagio": "ovo"}
json.dump(base, open(os.path.join(dados, "xodo.json"), "w", encoding="utf-8"))
json.dump({"versao": 1, "itens": []}, open(os.path.join(dados, "objetos.json"), "w", encoding="utf-8"))
os.environ["XODO_DADOS_DIR"] = dados; os.environ["XODO_PORTA"] = "1"
sys.path.insert(0, AQUI)
import save_xodo as S
arq = S.exportar(os.path.join(tmp, "s.json"))
p = json.load(open(arq, encoding="utf-8")); assert S.validar(p) == [], S.validar(p)
# corrompido -> recusa
p2 = json.loads(json.dumps(p)); p2["slots"]["xodo"]["nome"] = "Mexido"
assert any("sha256" in e for e in S.validar(p2))
p3 = dict(p); p3["versao_save"] = 99; assert any("versao_save" in e for e in S.validar(p3))
p4 = json.loads(json.dumps(p)); p4["slots"]["../x"] = {}; p4["sha256"] = S._hash(p4["slots"]); assert any("inválido" in e for e in S.validar(p4))
# importa por cima de um estado diferente e confere backup + conteúdo
json.dump({"versao": 1, "nome": "Outro", "forma": "x", "estagio": "x"}, open(os.path.join(dados, "xodo.json"), "w", encoding="utf-8"))
S.importar(arq)
assert json.load(open(os.path.join(dados, "xodo.json"), encoding="utf-8")) == base
baks = [d for d in os.listdir(dados) if d.startswith("_backup_save_")]
assert baks and json.load(open(os.path.join(dados, baks[0], "xodo.json"), encoding="utf-8"))["nome"] == "Outro"
shutil.rmtree(tmp)
print("teste_save_xodo: OK")
