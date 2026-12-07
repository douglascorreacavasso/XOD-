# -*- coding: utf-8 -*-
"""XODÓ — bichinho virtual que evolui (projeto 32). Abre como PROGRAMA do Windows (janela própria).

Escrito pelo Claude em 16/11/2026 a pedido do doug.
Uso:
  XODO.bat                     (atalho: janela própria, sem console)
  python main.py --sem-janela        (só o servidor, para testes: http://127.0.0.1:47872/)
"""
import os
import sys

AQUI = os.path.dirname(os.path.abspath(__file__))
NUCLEO = next((p for p in (os.path.abspath(os.path.join(AQUI, '..', '..', '_COMUM', '_NUCLEO_ROBOS')), os.path.abspath(os.path.join(AQUI, '..', '..', '_NUCLEO_ROBOS'))) if os.path.isdir(p)), os.path.abspath(os.path.join(AQUI, '..', '..', '_COMUM', '_NUCLEO_ROBOS')))   # 07/12: o núcleo mora em _COMUM
sys.path.insert(0, NUCLEO)
from nucleo_app import Programa, preparar_saida_sem_console, ja_aberto, janela_edge  # noqa: E402

PORTA = int(os.environ.get('XODO_PORTA', '47872'))

if __name__ == '__main__':
    preparar_saida_sem_console('xodo')
    if ja_aberto(PORTA, 'xodo') and '--sem-janela' not in sys.argv:
        janela_edge(f'http://127.0.0.1:{PORTA}/', 'xodo')
        sys.exit(0)
    Programa('xodo', 'XODÓ — bichinho virtual que evolui', AQUI, PORTA, versao='1.0').rodar(sem_janela='--sem-janela' in sys.argv)
