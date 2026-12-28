# Demo de dobradura geométrica de papel (CAIN R24)

Demonstração separada do sistema SONAR: somente uma tira sintética de papel de 120 x 40 mm, quatro painéis rígidos, três vincos. Não aceita malha arbitrária nem entrada sensorial. Usa o analisador geométrico de vincos existente, sem alterar sua implementação; a geração normal dá um exemplo conhecido e CAIN propõe alternativas adicionais, validando o comprimento de cada painel e os 3 vincos. Não integra rastreio, localização, acústica, calibração, hardware nem aquisição. Não há validação física.
 
Memória JSON do demo separada, no diretório escolhido para o demo, registra avaliações explícitas de preferência visual do exemplo; grafo CAIN R17 recomposto dessas avaliações. Não treina rede neural, não altera memória do SONAR. Resultado é geometria virtual; nenhuma instalação ou integração ao SONAR completo foi feita.
 
Node 24: node demo-papel/test.mjs. Testes: exemplo conhecido sem memória, novas combinações, três vincos, quatro painéis de comprimento fixo, área, simulação, rejeição de tira plana, preferência, duplicidade e isolamento.
