# OS · Olha Sonar: mapa de navegação (TELAS_V2)

*Telas propostas pelo Claude em 16/11/2026. Protótipo de programa do Windows (moldura comum `_MOLDURA_WINDOWS` + `os.css` próprio), 1440×900. Os dados são de exemplo, gerados por `os.js` com física simples (tempo de voo, feixe gaussiano, ruído, lei da massa). Não há modelo de IA. Todos os links foram conferidos por script: 0 links quebrados.*

**Glossário:** *passada* é o giro do servo que mede (91 ângulos × 3 pulsos). *Varredura* é uma das 50 análises que rodam em cima da passada.

## Barra de abas (igual em todas as telas)

| Aba | Vai para |
|---|---|
| Início | tela_01_inicio.html |
| Montagem | tela_02_montagem.html |
| Prova | tela_03_prova.html |
| Ao vivo | tela_04_ao_vivo.html |
| Máscara | tela_05_mascara.html |
| 50 varreduras | tela_06_varreduras.html |
| Resultado | tela_07_resultado.html |
| Gabarito | tela_08_gabarito.html |
| Aprendizado | tela_09_aprendizado.html |
| Origami | tela_10_origami.html |
| Config. | tela_11_configuracoes.html |
| Ajuda F1 | tela_12_ajuda.html |

## Caminho principal

`01 Início → 02 Montagem (teste por peça) → 03 Prova (o equipamento distingue?) → 08 Gabarito (o que coloquei) → 04 Ao vivo (passada + 50 varreduras) → 05 Máscara (medir) → 07 Resultado (camadas) → 08 Gabarito (confirmar) → 09 Aprendizado (bateria) → 10 Origami (envio com certeza)`

Desvios: 04 → 06 (trocar varreduras), 03 → 09 (o que ficou no grafo), 08 → 03 (por que não treina), 07 → 05 (medir).

## Tela por tela

### tela_01_inicio.html: Início
| Botão | Destino / ação |
|---|---|
| Nova passada ao vivo (e "Nova passada" da lateral, Ctrl+N) | tela_04_ao_vivo.html |
| Dizer o que coloquei na frente | tela_08_gabarito.html |
| Provas de capacidade (e "Provas" da lateral) | tela_03_prova.html |
| Montar (lateral) | tela_02_montagem.html |
| Grafo (lateral) e "Ver estágios e bateria no Aprendizado" | tela_09_aprendizado.html |
| Cartão "3 correções à espera" | tela_08_gabarito.html |
| Cartão "Prova P-03 planejada" | tela_03_prova.html |
| Cartão "Receptor R2 fraco" | tela_02_montagem.html |
| Cartão "Origami (2): nada enviado" | tela_10_origami.html |
| Config. / Ajuda (lateral) | tela_11 / tela_12 |

### tela_02_montagem.html: Montagem e teste dos sensores
| Botão | Destino / ação |
|---|---|
| Testar todos os sensores | ação: dispara 1 pulso por peça, um emissor por vez, e preenche a tabela "Teste por peça" |
| Rodar o teste padrão (MDF a 300 mm) | ação: mede a placa de referência e grava a calibração da peça (lote) |
| Gravar firmware (pacote local) | ação: grava OS-FW pelo compilador congelado, sem internet; pede confirmação antes |
| Seguir para as provas | tela_03_prova.html |

### tela_03_prova.html: Provas de capacidade e simulador
| Botão | Destino / ação |
|---|---|
| Nova prova cega | ação: sorteia a ordem dos casos, fixa quantidade e limite antes, abre o modo "tela virada" |
| Repetir P-02 com outra posição | ação: nova rodada cega da P-02 em outra marca da mesa |
| Ver o que ficou no grafo | tela_09_aprendizado.html |
| Voltar ao estágio 1 ao vivo | tela_04_ao_vivo.html |

### tela_04_ao_vivo.html: Ao vivo · mosaico (tela grande + 5 pequenas + lista das 44)
| Botão | Destino / ação |
|---|---|
| Passada (Espaço) | ação: servo à referência, mede 91 ângulos × 3 pulsos com o servo parado; emissor desliga no fim |
| Pausar (P) / Repetir 3× (R) | ação: pausa a passada / refaz a passada inteira |
| Feixe (F) | ação: escolhe o ângulo do A-scan à direita |
| Máscara (M), "abrir máscara completa" | tela_05_mascara.html |
| Camadas (C) | tela_07_resultado.html |
| Gabarito (G) | tela_08_gabarito.html |
| Parar emissor (Esc) | ação: corta o emissor na hora (o firmware também corta sozinho) |
| ⇄ em cada tela pequena | ação: troca a varredura daquela tela por outra das 50 |
| ↑ em cada tela pequena | ação: leva aquela varredura para a tela grande |
| Item da lista das 44 | ação: leva a varredura a uma tela pequena |
| Catálogo completo e ajustes | tela_06_varreduras.html |

### tela_05_mascara.html: Máscara de proporções
| Botão | Destino / ação |
|---|---|
| Selecionar, Circular, Linha e distância, Ângulo, Geométricas, Não geom., Superfícies, Densidade | ferramentas da própria tela (desenham ou ligam camadas da máscara) |
| Camadas (lateral) | tela_07_resultado.html |
| Pílulas círculos/retas/distâncias/ângulos/fantasmas/densidade/superfícies | ação: liga e desliga cada camada da máscara |
| Salvar medidas no episódio | ação: grava as medidas no episódio da passada (GEP, origem uso_programa) |
| Exportar nuvem .ply para o S3D (21) | ação: grava um arquivo .ply para o visualizador 3D comum |
| Conferir com o gabarito | tela_08_gabarito.html |
| Voltar ao mosaico (link no texto) | tela_04_ao_vivo.html |

### tela_06_varreduras.html: Catálogo das 50 varreduras
| Botão | Destino / ação |
|---|---|
| Filtros (todas, física, geometria, proporção, massivo, sutil, só com achado) | ação: filtra a tabela |
| Voltar ao mosaico | tela_04_ao_vivo.html |

### tela_07_resultado.html: Resultado · camadas
| Botão | Destino / ação |
|---|---|
| Conferir com o gabarito | tela_08_gabarito.html |
| Preparar envio ao Origami | tela_10_origami.html |
| Exportar .ply (S3D) | ação: arquivo .ply |
| Medir na máscara | tela_05_mascara.html |

### tela_08_gabarito.html: Gabarito e correções
| Botão | Destino / ação |
|---|---|
| Cadastrar objeto novo | ação: formulário com medida real (régua, trena, transferidor) e origem/licença |
| Gravar gabarito e fazer a passada | tela_04_ao_vivo.html (o gabarito vai junto da passada, num registro só) |
| Confirmo / Editar / Descartar | ação na fila de espera |
| Eram 2 folhas / Eram mesmo 5 (recadastrar) | ação: corrige a correção incoerente |
| Guardar com a marca | ação: guarda com "equipamento não distingue", sem treinar |
| Ver a prova P-02 | tela_03_prova.html |
| Refazer a passada 0179 | tela_04_ao_vivo.html |
| Revisar as 212 | ação: lista das correções usadas; "retirar do treino" baixa o peso sem apagar |
| Ver no grafo | tela_09_aprendizado.html |

### tela_09_aprendizado.html: Aprendizado · grafo e estágios
Só leitura (grafo, bateria, velocidade mínima, certeza × acerto). Destinos pelas abas.

### tela_10_origami.html: Envio ao Origami (2)
| Botão | Destino / ação |
|---|---|
| Enviar pacote (1 fato + 3 "não sei") | ação: o doug aperta; o Origami roda a própria bateria e responde no histórico |
| Guardar sem enviar | ação |
| Voltar ao resultado | tela_07_resultado.html |
| Ver estágios no Aprendizado | tela_09_aprendizado.html |

### tela_11_configuracoes.html: Configurações
| Botão | Destino / ação |
|---|---|
| Seções da lateral | ação: rola até o cartão correspondente |
| Salvar | ação: grava as configurações |
| Voltar ao início | tela_01_inicio.html |

### tela_12_ajuda.html: Ajuda · modo instrução (balões sobre o mosaico)
| Botão | Destino / ação |
|---|---|
| Próximo balão | ação: destaca o próximo balão |
| Sair (F1) | tela_04_ao_vivo.html |
| Início | tela_01_inicio.html |

## Arquivos
- `os.css`: visual próprio (fundo de água funda, fósforo ciano, cantos de mira, números em fonte mono).
- `os.js`: gera as vistas de exemplo (leque, A-scan, densidade, bordas, Hough, variação, espectro, camadas, histogramas das provas e simulador) e as listas das 50 varreduras.
