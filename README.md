# Monitoramento de Mini Turbina Eólica com TinyML

**Programa:** Mestrado em Engenharia Elétrica (PPGEE) — UTFPR Ponta Grossa  
**Disciplina:** Sistemas Embarcados (Projeto 3)  
**Professor:** Dr. Max Mauro Dias Santos, PhD  
**Dupla:** Amanda Stadler e Magda Fernandes

---

## Descrição do Projeto

Monitoramento de uma mini turbina eólica off-grid em bancada: um motor DC com hélice carrega um supercapacitor (1 F / 5,5 V), e um ESP32-S3 lê tensão e corrente pelo sensor INA219, detecta falhas e sinaliza o estado por LEDs. Os alertas são enviados por e-mail ao técnico.

**Interface:** https://embarcadosutfpramandamagda-prog.github.io/tinyML/

## Estrutura

- `interface/` — réplica web da bancada, com vento real e alertas
- `data/` — coleta e preparação dos dados
- `training/` — treinamento do modelo TinyML
- `models/` — modelos quantizados (`.tflite` INT8)
- `raspberry_pi/` — aplicação de inferência embarcada
- `tests/` — testes funcionais, de latência e de memória
- `docs/` — documentação e evidências
