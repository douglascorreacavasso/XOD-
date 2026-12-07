// desgaste.js — regras de desgaste das peças do XODÓ (gerado por SIMULACOES/desgaste/desgaste_modelo.py em 07/12/2026). Lógica pura, testável em Node.
// Vida de 0 a 100 por peça; só vale a partir do nível 9 (intensidade cheia no nível 31). Números são propostas de equilíbrio.
export const VIDA_REF_MIN = {"roda": 600, "esteira": 900, "perna": 500, "braco": 700, "garra": 400, "motor": 800};
export const TERRENOS = {"liso": {"roda": 1.0, "esteira": 1.0, "perna": 1.0, "braco": 1.0, "garra": 1.0, "motor": 1.0}, "grama": {"roda": 1.1, "esteira": 1.0, "perna": 1.0, "braco": 1.0, "garra": 1.0, "motor": 1.05}, "terra": {"roda": 1.3, "esteira": 1.1, "perna": 1.1, "braco": 1.0, "garra": 1.1, "motor": 1.15}, "areia": {"roda": 1.7, "esteira": 1.2, "perna": 1.4, "braco": 1.1, "garra": 1.3, "motor": 1.3}, "lama": {"roda": 1.6, "esteira": 1.2, "perna": 1.5, "braco": 1.2, "garra": 1.4, "motor": 1.4}, "gelo": {"roda": 0.8, "esteira": 0.9, "perna": 1.3, "braco": 1.0, "garra": 1.0, "motor": 1.1}, "neve": {"roda": 1.3, "esteira": 1.0, "perna": 1.4, "braco": 1.0, "garra": 1.1, "motor": 1.2}, "cascalho": {"roda": 2.0, "esteira": 1.5, "perna": 1.5, "braco": 1.1, "garra": 1.2, "motor": 1.3}, "pedra": {"roda": 2.1, "esteira": 1.6, "perna": 1.8, "braco": 1.1, "garra": 1.2, "motor": 1.35}, "degraus": {"roda": 2.6, "esteira": 1.7, "perna": 1.6, "braco": 1.1, "garra": 1.1, "motor": 1.4}, "rampa": {"roda": 1.3, "esteira": 1.2, "perna": 1.3, "braco": 1.0, "garra": 1.0, "motor": 1.5}, "ponte": {"roda": 1.0, "esteira": 1.0, "perna": 1.1, "braco": 1.0, "garra": 1.0, "motor": 1.0}, "agua_rasa": {"roda": 1.4, "esteira": 1.2, "perna": 1.3, "braco": 1.2, "garra": 1.2, "motor": 1.6}, "esteira_rolante": {"roda": 0.7, "esteira": 0.7, "perna": 0.8, "braco": 1.0, "garra": 1.0, "motor": 0.8}, "lava": {"roda": 4.0, "esteira": 3.5, "perna": 3.8, "braco": 3.0, "garra": 3.2, "motor": 4.5}};
export const ZONA_PARA_TERRENO = {"z_escadaria": "degraus", "z_rampas": "rampa", "z_irregular": "pedra", "z_ponte": "ponte", "z_pedras": "pedra", "z_vala": "lama", "z_zigurate": "degraus", "z_espiral": "rampa", "z_pisos": "gelo", "z_tunel": "liso", "z_labirinto": "liso", "z_obstaculos": "cascalho"};
export const NIVEL_INI = 9, NIVEL_CHEIO = 31;
export const PECAS = ["roda", "esteira", "perna", "braco", "garra", "motor"];
const clamp = (x, a, b) => Math.min(b, Math.max(a, Number.isFinite(+x) ? +x : a));
export const intensidade = (nivel) => clamp(((+nivel || 0) - NIVEL_INI) / (NIVEL_CHEIO - NIVEL_INI), 0, 1);
// vida perdida (0 a 100) por MINUTO de movimento
export function danoPorMinuto(peca, terreno, { v = 1, carga = 0, incl = 0, choque = 0, bateria = 100, manut = 0, nivel = 0 } = {}) {
  const ref = VIDA_REF_MIN[peca], tab = TERRENOS[terreno]; if (!ref || !tab) return 0;
  const base = 100 / ref, fv = Math.pow(clamp(v, 0.05, 50), 1.5), fc = 1 + 1.2 * Math.pow(clamp(carga, 0, 3), 2), fi = 1 + 0.8 * clamp(incl, 0, 60) / 45,
    fch = 1 + 0.5 * clamp(choque, 0, 1), fb = clamp(bateria, 0, 100) < 20 ? 1.4 : 1, fm = 1 - 0.4 * clamp(manut, 0, 1);
  return base * tab[peca] * fv * fc * fi * fch * fb * fm * intensidade(nivel);
}
export const estadoDaVida = (vida) => (vida <= 0 ? 'quebrada' : vida <= 10 ? 'quase quebrando' : vida <= 25 ? 'desgastada' : 'boa');
// eficiência de movimento da peça (a roda gasta anda mais devagar; a quebrada não anda)
export const eficiencia = (vida) => (vida <= 0 ? 0 : vida <= 10 ? 0.6 : vida <= 25 ? 0.85 : 1);
// custo de conserto em X$: proporcional à vida perdida e ao preço da peça (proposta)
export const custoConserto = (precoPeca, vida) => Math.ceil(precoPeca * 0.6 * (100 - clamp(vida, 0, 100)) / 100);
// aplica um trecho de movimento a uma peça: devolve a vida nova (0 a 100)
export function aplicarTrecho(vida, peca, terreno, minutos, cond) { return Math.max(0, clamp(vida, 0, 100) - danoPorMinuto(peca, terreno, cond) * clamp(minutos, 0, 1e6)); }
