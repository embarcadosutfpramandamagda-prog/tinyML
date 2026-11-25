# Projeto 3 – Monitoramento inteligente de uma mini turbina eólica off-grid com TinyML no Raspberry Pi e Google AI Studio (UTFPR – Sistemas Embarcados)

**Interface publicada:** https://embarcadosutfpramandamagda-prog.github.io/tinyML/

## Estrutura do Repositório

- `interface/` — Interface web da maquete com clima real e bateria 12 V 7 Ah (`index.html`)
- `data/` — Coleta e preparação de dados
- `training/` — Treinamento do modelo TinyML
- `models/` — Modelos treinados e quantizados (`.tflite` INT8)
- `raspberry_pi/` — Aplicação de inferência local em tempo real no Raspberry Pi
- `tests/` — Testes funcionais, de latência, memória e robustez
- `docs/` — Documentação técnica e evidências
