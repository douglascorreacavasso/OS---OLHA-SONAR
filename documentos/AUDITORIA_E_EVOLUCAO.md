# OS — Olha Sonar | Auditoria e evolução
13/12/2026 — desenvolvimento incremental, não homologado.
Autor: Douglas Corrêa Cavasso.

## Base auditada
Commit 686cd9b46207e2b90461c1ad9f699826b3afa8c1. DESENHO.md define sonar aéreo, aquisição Arduino, correção supervisionada e integração Origami. ESTADO.md está desatualizado frente aos uploads. TELAS_V2 documenta 12 protótipos com dados sintéticos. PROGRAMA inclui simulador de 12 cenas, serial Windows, utilitários de aula e Three.js. Não foi localizado ponto de entrada desktop, firmware, instaladores ou backend de integração no histórico inicial inspecionado.

## Material base
MATERIAL_BASE/INDICE.md registra seis repositórios baixados em 17/11, total informado 79,9 MB. O único RAR localizado é MATERIAL_BASE/github.rar. A tentativa de leitura binária excedeu o limite do conector (64 MiB de mensagem); conteúdo interno não confirmado. Não executar nem importar automaticamente: o índice registra ausência de antivírus.
- BlAInder: referência de simulação/nuvens, GPL-3.0 segundo índice, não incorporar sem compatibilidade.
- Awesome-Sonar-Image-Resources: referência bibliográfica.
- NK-Sonar-Image-Dataset: imagens de sonar aquático, não usar como gabarito de papel no ar; revisar licença dos dados.
- SonarSource e newtmitch: scanners de qualidade de código, não acústicos.
- stable-diffusion-webui-sonar: amostrador de geração de imagens, fora do objetivo.
Nenhum código de terceiros ou modelo foi incorporado. Preservar arquivo original; verificar licenças individuais, SHA-256, caminhos internos e antivírus antes de extrair e executar.

## Alterações e testes
- Simulador: validar quadro E0/E1, rejeitar números inválidos, hex corrompido, campos ausentes, sequência insegura e ângulos fora da faixa. Impedir passo zero/negativo e varreduras excessivas.
- Núcleo calibracao.js: ajuste de ganho/offset com medianas por referência, correção de medida, ausência de eco explícita e validação independente com RMSE, erro máximo, cobertura e bloqueio de extrapolação. Módulo ainda não ligado à interface nem testado em equipamento.
- Testes executados no motor JavaScript V8 do ambiente do assistente a partir do código obtido do GitHub, sem browser ou equipamento: 26.848 verificações do simulador, 65 da calibração, todas aprovadas. Comparação com o commit inicial: 288 varreduras normais E0/E1 idênticas, incluindo as 12 cenas e 12 sementes. São verificações sintéticas, não ciclos físicos.
- Reexecutar em Node 22+: node --experimental-default-type=module testes/simulador.mjs ; node --experimental-default-type=module testes/calibracao.mjs.

## Prioridades técnicas
P0 — restabelecer aplicação executável: localizar ou recuperar entrada desktop, servidor/bridge, firmware, arquivos de testes reais; verificar se existem localmente antes de reconstruir. Vincular a UI ao simulador e à aquisição, rotular toda origem sintética.
P0 — serial: tratar retorno de GetCommState, SetCommTimeouts, WriteFile e gravação parcial; limitar buffer e usar relógio monotônico; não abrir porta de impressora ou enviar comandos sem identificação; handshake, watchdog no firmware, parada segura, desconexão e registro de perda de quadros. Validar no Windows.
P0 — separar perfis E0 (distância digital), E1 (envelope analógico) e RF multicanal. E0 não fornece forma de onda nem camadas. Envelope sintético não deve aparecer como captura real. Preservar sinais e metadados: equipamento, firmware, temperatura, pose, geometria, taxa de amostragem, unidade, alcance, calibração, origem, timestamp e lacunas.
P1 — calibrar com placa em várias distâncias, alvo estreito, mesa vazia e temperatura registrada; validar em posições independentes. Comparar sinal sem tratamento com sinal corrigido. O simulador atual é 2D; tilt é apenas metadado, não elevação real. Modelo de temperatura precisa de revisão conforme a convenção de firmware (tempo de voo bruto ou distância já compensada).
P1 — montar provas cegas de uma/duas/três/quatro folhas com espaçamento e material conhecidos, reflexão/transmissão, repetição em dias e posições diferentes. Definir antes critérios de erro, cobertura, falsa identificação, matriz de confusão e opção desconhecido. Separar objetos/sessões entre treino e teste. Sem prova aprovada, bloquear exportação como fato.
P2 — processamento: fundo, filtro, detecção de eco, A-scan/B-scan, SNR, ecos múltiplos, segmentação e estimativa de incerteza; habilitar apenas conforme dados disponíveis. Das 50 análises propostas, auditar disponibilidade uma a uma; não multiplicar visualizações de um mesmo dado como medições independentes.
P2 — reconstrução multiângulo: servo com posição aferida e mesa rotativa/segundo eixo, nuvem PLY com unidade e origem, registro de poses, regiões desconhecidas e máscara de confiança. Não preencher superfícies ocultas como medidas reais.
P3 — pesquisa de hardware: TUSS4470 (envelope analógico), aquisição com temporização conhecida, arranjos e transdutores especializados de banda larga. DAS/TFM dependem da geometria, sincronismo e dados de canais; validar com alvos antes de papel. Exposição acústica, alimentação e níveis lógicos devem ser avaliados na bancada.
P3 — aprendizado local: guardar gabarito, sinal bruto, correção humana, versão do modelo e avaliação independente; não treinar casos fisicamente indistinguíveis como fatos. Origami recebe apenas fatos validados e hipóteses marcadas; S3D recebe pontos observados. Modo aula isolado de dados reais.
P4 — protocolo universal: instaladores Windows/Linux/macOS conforme suporte efetivo, ícone, internacionalização, documentação, testes de interface, CI, licenças, releases com checksums e rollback. Não publicar links de download sem binários.

## Referências técnicas
- https://docs.circuit.rocks/sensors/hc-sr04/ — sensor de tempo de voo, não imagem de camadas.
- https://www.ti.com/product/TUSS4470 — condicionamento analógico e acionamento.
- https://pubmed.ncbi.nlm.nih.gov/14682635/ — estudo de 2003 de imagem lateral de papel com transdutor focado especializado; não demonstra separação de folhas encostadas.
- https://k-wave.org/license.php — simulação de propagação acústica, verificar copyleft antes de integração.

## Homologação
APROVADO (sintético): parser, limites de varredura, calibração matemática, regressão de saída.
NÃO TESTADO: interface desktop, serial físico, firmware, calibração real, separação de camadas, treinamento, integração Origami/S3D, instaladores, desempenho GPU, antivírus e conteúdo interno do RAR.
REPROVADO para entrega final: faltam componentes operacionais e evidências físicas. Não confundir protótipos com capturas de uma aplicação funcional.
