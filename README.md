# OS — Olha Sonar

**Idealização e desenvolvimento: Douglas Corrêa Cavasso.**

## Português
Projeto experimental de sensoriamento acústico aéreo, reconstrução geométrica e aprendizado por correções humanas, com Arduino para aquisição e computador para interpretação. O objetivo inclui investigar folhas e dobras para intercâmbio com Origami e S3D.

**Estado: desenvolvimento.** O repositório contém protótipos visuais, simulador de distância, módulo de calibração e infraestrutura serial Windows. Não há instalador ou capacidade de reconstrução de camadas fisicamente homologada nesta auditoria.

- [Auditoria, testes e próximos passos](documentos/AUDITORIA_E_EVOLUCAO.md)
- [Desenho original](DESENHO.md)
- [Navegação proposta](TELAS_V2/NAVEGACAO.md)
- [Material de referência](MATERIAL_BASE/INDICE.md)

Para desenvolvimento (Node 22+), execute `node --experimental-default-type=module testes/simulador.mjs` e `node --experimental-default-type=module testes/calibracao.mjs`. Não são instaladores.

## English
Experimental airborne acoustic sensing and geometry reconstruction research with human correction, Arduino acquisition and local computer processing. This repository contains visual prototypes, a simulator, a calibration module and Windows serial infrastructure. Hardware layer detection and desktop installers have not been validated. See the audit and original design linked above. Third-party material is reference only until license and integrity review.
