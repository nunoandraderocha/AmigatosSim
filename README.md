# 🐾 Amigatos — Simulador de uma associação de acolhimento animal

**Amigatos** é um jogo de gestão e simulação em que o jogador gere uma associação de acolhimento de gatos. O objetivo é proporcionar aos animais um ambiente seguro, limpo e confortável, gerir os recursos disponíveis e fazer crescer a colónia de forma sustentável.

🌐 **Jogar:** https://nunoandraderocha.github.io/AmigatosSim/

## Modos de jogo

### 🏆 Campanha

Um modo estruturado por níveis e dias, pensado para ensinar gradualmente as rotinas de uma associação.

- Começa com um pequeno grupo de gatos e objetivos de bem-estar.
- Executa tarefas de alimentação, água, higiene, limpeza e cuidados veterinários.
- Gere moedas, comida, areia e medicamentos.
- Enfrenta novos desafios à medida que a associação cresce, incluindo a chegada de novos gatos e situações de doença.
- Conclui os dias mantendo os residentes acima do nível mínimo de bem-estar.

### 🌱 Modo livre — simulador de colónia

Um modo sandbox inspirado em jogos de gestão como FarmVille. A associação continua a funcionar ao longo do tempo, mesmo sem o jogador dar instruções a cada gato.

- Os gatos circulam autonomamente pelo terreno.
- Cada gato tem necessidades individuais, como fome, sede, bexiga, sono e felicidade.
- Os animais procuram os elementos de que precisam: comedouros, bebedouros, caixas de areia e abrigos.
- O jogador constrói e organiza o espaço, acolhe novos gatos e expande o terreno.
- É necessário acompanhar os recursos, a capacidade dos abrigos e o estado geral da colónia.
- A simulação pode ser pausada e executada a diferentes velocidades.

## Gestão, tarefas e recursos

A gestão deve representar o trabalho real de uma associação: **as tarefas demoram tempo e algumas têm custos em moedas ou recursos**. O jogador tem de planear prioridades, capacidade e orçamento, em vez de conseguir resolver todas as necessidades instantaneamente e sem consequências.

Entre as atividades e recursos do jogo encontram-se:

- Alimentação e reposição de comida.
- Abastecimento de água.
- Colocação, manutenção e limpeza de caixas de areia.
- Limpeza dos espaços e dos equipamentos.
- Cuidados de saúde e medicação.
- Construção de comedouros, bebedouros, caixas de areia e abrigos.
- Acolhimento de novos residentes e expansão do terreno.

### Sistema de caixas de areia — requisito de jogo

As caixas de areia são objetos individuais colocados pelo jogador no mapa. O seu funcionamento deve seguir este ciclo:

1. O jogador seleciona a construção de uma caixa de areia e coloca-a numa célula livre do terreno.
2. A caixa colocada fica sem areia até o jogador interagir com ela.
3. Ao clicar na caixa, o jogador pode comprar/adicionar areia, pagando o custo em moedas.
4. Cada utilização por um gato aumenta a sujidade da caixa. O aumento depende do gato: **10% ou 20% por utilização**, conforme o perfil/necessidade definida para esse animal.
5. Quando a sujidade ultrapassa **50%**, a caixa deixa de poder ser tratada como estando em condições normais de utilização e exige manutenção completa: retirar/trocar a areia usada, lavar a caixa e colocar areia nova.
6. Existem diferentes tipos/qualidades de areia. As opções mais caras devem durar mais tempo, criando uma escolha entre custo inicial e frequência de manutenção.

A interação com uma caixa deve permitir perceber claramente o seu estado, percentagem de sujidade, tipo de areia, necessidade de manutenção e custo da próxima reposição. O detalhe de balanceamento (preços, duração e valores por tipo de gato) poderá ser afinado durante o desenvolvimento.

## Progressão e economia

A economia deve criar decisões interessantes sem tornar a experiência excessivamente punitiva:

- As moedas são usadas em construções, compras e manutenção.
- Comida, areia e medicamentos são recursos que podem esgotar-se.
- As tarefas podem consumir recursos e/ou moedas e devem ocupar tempo de jogo.
- Os materiais de melhor qualidade podem custar mais, mas reduzir a frequência de reposição.
- O crescimento da associação deve aumentar também as necessidades de manutenção.

## Estado atual e desenvolvimento

O projeto está em desenvolvimento. A versão atual inclui a estrutura dos modos Campanha e Modo livre, interface de gestão, recursos, residentes com necessidades individuais, movimentação autónoma básica, construções no mapa, adoção de gatos, expansão do terreno e gravação local do progresso.

Algumas regras descritas neste documento são **requisitos de design a implementar ou aprofundar**, não uma garantia de que já estejam totalmente implementadas na versão jogável. Em particular, o ciclo detalhado de sujidade, lavagem e tipos de areia está especificado como requisito para o Modo livre.

## Tecnologia e execução

O jogo é atualmente uma aplicação web simples, implementada em HTML, CSS e JavaScript, concentrada no ficheiro `index.html`. Não necessita de instalação nem de servidor de aplicação para jogar.

- **Executar localmente:** abrir `index.html` num browser.
- **Publicação:** GitHub Pages.
- **Persistência:** `localStorage` do browser/dispositivo; o progresso não é sincronizado entre dispositivos.
- **Compatibilidade:** os saves existentes são migrados automaticamente para o schema 4, preservando a campanha e o modo livre.

## Documentação para desenvolvimento com IA

O ficheiro [`AI_CONTEXT.md`](./AI_CONTEXT.md) reúne o contexto do projeto, as mecânicas existentes, os requisitos de design e as orientações para futuras sessões de desenvolvimento assistido por IA.


## Identidade e história dos gatos

Cada gato tem uma ficha persistente com idade, etapa de vida, personalidade, traços, gostos, coisas de que não gosta, origem, ligação à equipa e histórico de acontecimentos. A idade avança com os dias simulados. Ações de cuidado e acontecimentos importantes podem acrescentar memórias à história individual. As fichas estão disponíveis ao selecionar os cartões dos residentes, tanto na Campanha como no Modo livre. O modelo está em `cat-identity.js` e os saves anteriores recebem estes campos por migração gradual.
