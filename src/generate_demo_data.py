"""Regenera as bases sintéticas do case.

A versão entregue já contém os CSVs prontos. Este arquivo documenta o ponto de
entrada esperado para uma evolução do gerador.
"""
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

if __name__ == "__main__":
    print("As bases demonstrativas já estão em data/raw.")
    print("Use este módulo para evoluir regras de volume, sazonalidade e cenários.")
    print(f"Projeto: {ROOT}")
