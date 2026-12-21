# -*- coding: utf-8 -*-
"""Exportar / importar o save do XODÓ em UM arquivo JSON versionado e validado.
PLANO-MELHORIAS-2026-12-21 — protege o progresso na troca de aparelho/versão.

Não mexe no jogo: só lê/grava os slots em PROGRAMA/DADOS/<slot>.json (onde o núcleo grava).
Uso (com o XODÓ FECHADO):
  python save_xodo.py exportar  [arquivo_saida.json]
  python save_xodo.py conferir  arquivo.json          -> só valida, não grava nada
  python save_xodo.py importar  arquivo.json          -> valida, faz backup dos slots atuais e grava
Backup automático: DADOS/_backup_save_<timestamp>/ (nada é apagado).
"""
import datetime, hashlib, json, os, shutil, socket, sys

FORMATO = "xodo-save"
VERSAO_SAVE = 1
AQUI = os.path.dirname(os.path.abspath(__file__))
DADOS = os.environ.get("XODO_DADOS_DIR") or os.path.join(os.path.dirname(AQUI), "DADOS")
PORTA = int(os.environ.get("XODO_PORTA", "47872"))
OBRIGATORIOS_XODO = ("versao", "nome", "forma", "estagio")


def _hash(slots):
    return hashlib.sha256(json.dumps(slots, sort_keys=True, ensure_ascii=False).encode("utf-8")).hexdigest()


def _jogo_aberto():
    try:
        with socket.create_connection(("127.0.0.1", PORTA), timeout=0.5):
            return True
    except OSError:
        return False


def ler_slots():
    slots = {}
    if not os.path.isdir(DADOS):
        return slots
    for nome in sorted(os.listdir(DADOS)):
        p = os.path.join(DADOS, nome)
        if nome.endswith(".json") and os.path.isfile(p):
            with open(p, encoding="utf-8") as f:
                slots[nome[:-5]] = json.load(f)
    return slots


def validar(pacote):
    """Devolve lista de erros (vazia = ok)."""
    erros = []
    if not isinstance(pacote, dict):
        return ["o arquivo não é um objeto JSON"]
    if pacote.get("formato") != FORMATO:
        erros.append(f"formato errado: {pacote.get('formato')!r} (esperado {FORMATO!r})")
    v = pacote.get("versao_save")
    if not isinstance(v, int) or v < 1 or v > VERSAO_SAVE:
        erros.append(f"versao_save {v!r} não suportada (este programa lê até {VERSAO_SAVE})")
    slots = pacote.get("slots")
    if not isinstance(slots, dict) or not slots:
        erros.append("sem slots")
        return erros
    for nome in slots:
        if not nome or any(c in nome for c in '/\\:*?"<>|') or nome.startswith("."):
            erros.append(f"nome de slot inválido: {nome!r}")
    x = slots.get("xodo")
    if not isinstance(x, dict):
        erros.append("slot 'xodo' ausente ou inválido")
    else:
        falta = [k for k in OBRIGATORIOS_XODO if k not in x]
        if falta:
            erros.append(f"slot 'xodo' sem campos obrigatórios: {falta}")
    if pacote.get("sha256") != _hash(slots):
        erros.append("sha256 não confere (arquivo alterado ou corrompido)")
    return erros


def exportar(saida=None):
    slots = ler_slots()
    if "xodo" not in slots:
        raise SystemExit(f"[erro] não achei DADOS/xodo.json em {DADOS}")
    agora = datetime.datetime.now()
    pacote = {"formato": FORMATO, "versao_save": VERSAO_SAVE, "criado_em": agora.isoformat(timespec="seconds"),
              "nome": slots["xodo"].get("nome"), "slots": slots, "sha256": _hash(slots)}
    saida = saida or os.path.join(DADOS, f"xodo_save_{agora:%Y%m%d_%H%M%S}.xodosave.json")
    with open(saida, "w", encoding="utf-8", newline="\n") as f:
        json.dump(pacote, f, ensure_ascii=False, indent=1)
    erros = validar(json.load(open(saida, encoding="utf-8")))
    if erros:
        raise SystemExit("[erro] o arquivo exportado não passou na validação: " + "; ".join(erros))
    print(f"[ok] save exportado ({len(slots)} slots): {saida}")
    return saida


def importar(arquivo, gravar=True):
    with open(arquivo, encoding="utf-8") as f:
        pacote = json.load(f)
    erros = validar(pacote)
    if erros:
        raise SystemExit("[recusado] " + "; ".join(erros))
    if not gravar:
        print(f"[ok] arquivo válido: {len(pacote['slots'])} slots, xodó '{pacote['slots']['xodo'].get('nome')}'")
        return
    if _jogo_aberto():
        raise SystemExit("[recusado] o XODÓ está aberto — feche o programa antes de importar")
    os.makedirs(DADOS, exist_ok=True)
    bak = os.path.join(DADOS, f"_backup_save_{datetime.datetime.now():%Y%m%d_%H%M%S}")
    os.makedirs(bak)
    for nome in os.listdir(DADOS):
        p = os.path.join(DADOS, nome)
        if nome.endswith(".json") and os.path.isfile(p):
            shutil.copy2(p, bak)
    gravados = []
    try:
        for nome, conteudo in pacote["slots"].items():
            tmp = os.path.join(DADOS, nome + ".json.tmp")
            with open(tmp, "w", encoding="utf-8") as f:
                json.dump(conteudo, f, ensure_ascii=False)
            os.replace(tmp, os.path.join(DADOS, nome + ".json"))
            gravados.append(nome)
    except Exception:
        for nome in gravados:                       # desfaz: volta o backup
            orig = os.path.join(bak, nome + ".json")
            if os.path.exists(orig):
                shutil.copy2(orig, os.path.join(DADOS, nome + ".json"))
        raise
    print(f"[ok] importado ({len(gravados)} slots). Backup anterior em: {bak}")


if __name__ == "__main__":
    a = sys.argv[1:]
    if not a or a[0] not in ("exportar", "importar", "conferir"):
        print(__doc__); sys.exit(2)
    if a[0] == "exportar":
        exportar(a[1] if len(a) > 1 else None)
    elif len(a) < 2:
        print(__doc__); sys.exit(2)
    else:
        importar(a[1], gravar=(a[0] == "importar"))
