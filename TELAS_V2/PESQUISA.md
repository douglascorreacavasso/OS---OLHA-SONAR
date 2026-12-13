# OS · Olha Sonar: pesquisa do desenho V2 (16/11/2026)

*Pesquisa feita pelo Claude na internet (WebSearch) em 16/11/2026 para o redesenho. As contas marcadas como "conta própria" são minhas, feitas a partir das fórmulas das fontes, e precisam ser conferidas na bancada.*

## 1. O que a pesquisa mudou no desenho

1. **O HC-SR04 não serve para camadas.** O pino de eco só dá o tempo do primeiro eco. A onda existe dentro do módulo (David Pilling amostrou o sinal analógico a 307 kS/s num ATmega), mas o próprio autor relata erro de um comprimento de onda de vez em quando. Decisão: o HC-SR04 vira o **equipamento E0**, só para testar servo e distância.
2. **Existe uma peça pronta que entrega o envelope do eco ao Arduino:** o TI TUSS4470 (projeto aberto Open Echo, placa para o UNO). Ela entrega o **envelope** (já demodulado, com ganho logarítmico) no pino A0, não a onda bruta. A RAM limita a cerca de 1.800 amostras no UNO R3 e 12.000 no UNO R4. Decisão: **E1 = TUSS4470 + transdutor de 40 kHz + UNO R4**, com captura na memória da placa e envio depois.
3. **Os conversores das placas baratas não pegam MHz.** O ATmega328P chega a cerca de 76,9 kS/s só com resolução reduzida (15 kS/s em 10 bits). O ESP32 tem relatos de 125–150 kS/s instáveis pelo caminho I2S. Para 1 MHz seriam ≥ 4 MS/s: placa de laboratório (Red Pitaya, 125 MS/s), a orçar **antes** de comprar transdutor.
4. **A pesquisa dos "0,4 mm em papel" foi mal lida no desenho antigo.** O trabalho de Gan, Hutchins, Billson e Schindel (IEEE TUFFC, 2003) usou transdutor capacitivo focado no ar com banda de 1,2 MHz e mediu cerca de **0,4 mm de resolução lateral em imagem por transmissão** de papel (cédulas, selos, juntas). Não é separação de camadas encostadas em reflexão.
5. **Lei da massa (conta própria a partir da fórmula de Sharp):** perda de uma folha fina no ar ≈ 20·log(π·f·m/ρc), com ρc do ar ≈ 413. Sulfite 75 g/m²: −27 dB a 40 kHz, −41 dB a 200 kHz, −55 dB a 1 MHz. Em reflexão, a 2ª folha volta com o dobro disso. Ou seja: no ar, frequência maior separa melhor, mas a folha de cima bloqueia mais. Daí as provas P-02 (reflexão, reprovada no exemplo) e P-03 (transmissão: dobrar a massa ≈ +6 dB de perda).
6. **Reconstrução por física, não por rede treinada.** Na área de ensaio não destrutivo, a imagem vem de captura de todas as combinações emissor-receptor (FMC) e soma com atraso em cada ponto (TFM/DAS). Há bibliotecas abertas de DAS em Python (USTB, ultraspy, fast-DAS, mach). O OS faz a mesma conta e o grafo aprende só a correção em cima dela.
7. **Simular antes de montar:** k-Wave (MATLAB/C++, com versão Python GPL-3.0) simula ondas acústicas em 1D/2D/3D, mas pede placa de vídeo NVIDIA por padrão nos exemplos de B-mode. O OS usa um simulador próprio leve (tempo de voo + lei da massa), e o k-Wave fica só como referência de conferência.
8. **Velocidade do som:** c ≈ 331,3 + 0,606·T (m/s, T em °C). A 21,4 °C dá 344,3 m/s. Por isso há sensor de temperatura e correção em cada passada.
9. **Pacotes da porta serial:** COBS para separar quadros (custo máximo de 1 byte a cada 254) + CRC calculado antes do COBS + número de sequência. A biblioteca SerialTransfer faz COBS + CRC-8; o OS usa CRC-16 e firmware próprio.
10. **Cores:** a escala arco-íris (jet) cria bordas falsas porque o trecho verde-ciano parece plano; viridis e cividis (versão para quem confunde cores) evitam isso. O OS usa viridis na imagem e cividis na densidade e na variação, sempre com a régua em dB e as distâncias em mm.
11. **As 50 varreduras vêm de técnicas conhecidas:** Hough de retas e círculos e regiões conectadas (scikit-image); extração de centenas de características com controle de falsos achados por testes de hipótese (tsfresh); perfil de matriz para motivos repetidos e discordâncias (STUMPY). As versões "massivo" e "sutil" vêm dos programas 15 e 16 como módulos comuns.
12. **Licenças e direito autoral:** a NewPing (leitura do HC-SR04) tem cabeçalho GPL v3, com nota de mudança de licença no changelog. O OS escreve a leitura do zero. O caso Lang × Morris (acordo de 2013) obrigou a dar crédito ao autor do padrão de vincos: o treino de origami usa só modelos tradicionais ou do doug.
13. **Concorrência:** o Walabot (Vayyar), radar de 18 antenas que "vê através da parede", tinha SDK em C/C++/C# e hoje está aposentado na SparkFun. O Ultraino (Universidade de Bristol, 2018) é aberto, com simulador em Java/NetBeans e placas com Arduino Mega e Nano, mas é feito para emitir (levitação, toque e som direcional), não para ouvir eco.

## 2. Concorrentes e ferramentas

| Produto / ferramenta | O que faz | O que o OS aproveita | Falha que o OS corrige |
|---|---|---|---|
| HC-SR04 + servo (projetos de radar) | distância por tempo do primeiro eco | bancada do servo (E0) | sem onda: não há camadas |
| Open Echo (TUSS4470) | envelope do eco no Arduino | E1 inteiro | envio serial sem quadro conferido; RAM pequena no R3 |
| Ultraino | arranjo aberto de 40 kHz | ideia de arranjo e simulador | feito para emitir, Java antigo |
| Hackaday phased array (STM32) | arranjo de 3ª geração | ideia de disparo em fase | montagem complexa |
| HMC muddUltrasound (IUS 2021) | imageador barato | arquitetura de baixo custo | subaquático |
| Walabot / Vayyar | radar 3D através de parede | só referência visual | fechado, aposentado; o contrato do SDK precisa ser lido antes de usar dados dele (não usamos) |
| Equipamentos FMC/TFM (Evident e outros) | imagem focada em cada ponto | método DAS/TFM | caros e fechados |
| USTB / ultraspy / fast-DAS / mach | DAS em Python, alguns com CUDA | referência de conferência | placa de vídeo só opcional no OS |
| k-Wave | simulação acústica completa | conferência do simulador próprio | pesado, NVIDIA nos exemplos, GPL |
| scikit-image, tsfresh, STUMPY | Hough, características, perfil de matriz | técnicas das 50 varreduras | nenhuma junta tudo numa tela ao vivo |

## 3. Fontes

1. David Pilling, HC-SR04 parte 2 (amostrar o sinal analógico): https://davidpilling.com/wiki/index.php/HCSR04part2
2. Kevin Boone, HC-SR04 no Raspberry Pi (8 ciclos de 40 kHz, 200 µs): https://kevinboone.me/pi-hcsr04.html
3. Open Echo, firmware TUSS4470 para Arduino: https://neumi.github.io/open_echo/documentation/getting_started/TUSS4470_firmware.html
4. Open Echo, placa TUSS4470 (pinos, 12 V): https://neumi.github.io/open_echo/documentation/getting_started/TUSS4470_hardware.html
5. Texas Instruments, TUSS4470 (envelope no VOUT, cruzamento de zero no OUT3): https://www.ti.com/product/TUSS4470
6. ADC do Arduino (taxas e divisor): https://www.best-microcontroller-projects.com/arduino-adc.html
7. Fórum Arduino, velocidade do ADC do ATmega328: https://forum.arduino.cc/t/speed-adc-atmega328/6404
8. Fórum ESP32, ADC com I2S: https://esp32.com/viewtopic.php?p=60432
9. Red Pitaya, medida de distância por ultrassom: https://learn.redpitaya.com/ultrasonic-distance-measurement/
10. Evident, método de focalização total (TFM): https://ims.evidentscientific.com/en/applications/using-the-total-focusing-method-to-improve-phased-array-ultrasonic-imaging
11. Techcorr, FMC e TFM: https://techcorr.com/?p=3001
12. Gan, Hutchins, Billson, Schindel (2003), imagem de materiais finos no ar, DOI: https://doi.org/10.1109/TUFFC.2003.1251135
13. USTB em Python: https://pypi.org/project/ustb/
14. fast-DAS (C++ e CUDA): https://pypi.org/project/fast-das
15. mach, DAS na placa de vídeo (arXiv 2026): https://arxiv.org/abs/2604.06257
16. ultraspy, exemplo de DAS: https://ultraspy.readthedocs.io/en/latest/_sources/examples/das.rst.txt
17. k-Wave: https://www.k-wave.org/
18. k-Wave-python: https://pypi.org/project/k-wave-python/
19. Ultraino (Bristol Interaction Group): https://bristolinteractiongroup.github.io/Ultraino
20. Artigo do Ultraino (IEEE TUFFC 2018): https://research-information.bris.ac.uk/en/publications/ultraino-an-open-phased-array-system-for-narrowband-airborne-ultr/
21. Hackaday, arranjo de ultrassom aberto: https://hackaday.io/project/159467-open-source-ultrasonic-phased-array
22. HMC, imageador de ultrassom de baixo custo (IUS 2021): https://uro.hmc.edu/sites/default/files/publications/2022-10/IUS2021_Ultrasound_Imager_4page.pdf
23. Velocidade do som e temperatura: https://sengpielaudio.com/TemperatureSound.htm
24. Lei da massa (fórmula de Sharp, COMSOL): https://doc.comsol.com/6.1/doc/com.comsol.help.models.aco.sound_transmission_loss_concrete/sound_transmission_loss_concrete.html
25. Lei da massa, limites (SAE): https://saemobilus.sae.org/papers/mass-law-calculations-measurements-2007-01-2201
26. COBS (mbedded.ninja): https://blog.mbedded.ninja/programming/serialization-formats/consistent-overhead-byte-stuffing-cobs
27. Quadros em porta serial (Embedded Related): https://embeddedrelated.com/showabstract/277.php
28. COBS + CRC (EEVblog): https://www.eevblog.com/forum/microcontrollers/implementing-uart-data-packets-with-consistent-overhead-byte-stuffing-(cobs)/?action=printpage
29. MathWorks, por que o arco-íris engana: https://blogs.mathworks.com/steve/?p=1204
30. Cividis, escala para quem confunde cores (PMC): https://pmc.ncbi.nlm.nih.gov/articles/PMC6070163
31. scikit-image, Hough de círculos e elipses: https://scikit-image.org/docs/0.26.x/auto_examples/edges/plot_circular_elliptical_hough_transform.html
32. tsfresh: https://github.com/delyanr/tsfresh
33. STUMPY, motivos e anomalias: https://stumpy.readthedocs.io/en/stable/Tutorial_STUMPY_Basics.html
34. Perfil de matriz (UCR): https://www.cs.ucr.edu/~eamonn/MatrixProfile.html
35. SparkFun, Walabot (aposentado): https://learn.sparkfun.com/tutorials/getting-started-with-walabot/all
36. Walabot, antenas e faixa (CNX Software): https://www.cnx-software.com/2015/10/08/walabot-mimo-radar-board-can-see-through-walls-thanks-to-vayyar-3d-imaging-sensors/?amp=1
37. Robert Lang, acordo com Sarah Morris: https://langorigami.com/article/now-thats-settled/
38. Stanford CIS, Lang v. Morris: https://cyberlaw.stanford.edu/our-work/cases/lang-v-morris
39. NewPing (Tim Eckel): https://bitbucket.org/teckel12/arduino-new-ping
40. NewPing, cópia com cabeçalho GPL v3: https://github.com/eduherminio/NewPing

## 4. O que ainda não foi verificado
- O número exato de amostras por segundo que o UNO R4 consegue no envelope do TUSS4470 (as telas mostram valores de exemplo: 12.000 amostras por pulso, 640 kB/s na USB).
- Se a lei da massa vale para papel a 40 kHz (a fórmula supõe placa fina e mole e costuma exagerar a perda). A prova P-03 mede isso.
- A licença atual da NewPing (o changelog fala em mudança) e a licença oficial do Ultraino (um espelho diz MIT).
