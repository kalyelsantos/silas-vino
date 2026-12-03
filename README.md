# Silas Vino · Garrafeira

A carta, o stock e o histórico estão protegidos pelo Supabase Auth. O painel funciona com menu lateral no computador e navegação inferior no telemóvel.

## Publicar no GitHub Pages

1. Extrai o ZIP e copia `index.html`, `style.css`, `app.js`, `config.js`, `assets/` e `.nojekyll` para a pasta publicada do repositório.
2. Se já tinhas publicado a versão de teste, remove `catalog.js`, `schema_teste.sql`, `seed_teste.sql`, `schema.sql` e `seed.sql` da pasta publicada. A versão atual carrega a carta a partir do Supabase.
3. Abre o endereço do GitHub Pages. Deverás ver o ecrã de entrada.

O `config.js` já contém o endereço do projeto e a chave publicável. O projeto Supabase está preparado e a instalação do site é estática.

## Repor vendas nas arcas

1. Ao registar uma venda, o sino indica uma reposição pendente com o vinho, a quantidade e quem vendeu.
2. Depois de trazer as garrafas da garrafeira, qualquer colaborador pode marcar **Reposto** nessa notificação. O sistema tira a quantidade da garrafeira e acrescenta-a ao total das arcas.
3. A equipa vê a notificação desaparecer. Em **Histórico → Reposições** ficam a quantidade, a data e a conta que confirmou. Os detalhes identificam a venda associada.

Se faltar stock confirmado na garrafeira, o pedido fica pendente. As vendas registadas antes desta atualização continuam no histórico. A migração incluída em `supabase/migrations/` já está aplicada no projeto configurado e serve para instalar a funcionalidade noutro projeto com o mesmo esquema.

## Interpretar o painel

O gráfico e o **Total em stock** somam as garrafas conferidas na garrafeira e as quantidades registadas no mapa de cada arca. Os alertas usam as contagens operacionais conferidas. O painel assinala **Baixo stock** com 1 ou 2 garrafas confirmadas e **Stock excessivo** a partir de 11.

## Usar as contas

| Utilizador | Acesso |
| --- | --- |
| `kalyel` | Administrador |
| `isa` | Colaboradora |
| `teresa` | Colaboradora |
| `rafael` | Consulta |

O campo **Manter sessão iniciada neste navegador** vem marcado. Nessa opção, o navegador guarda a sessão e volta a abrir a garrafeira ao regressares ao mesmo endereço. Ao desmarcar, a sessão fica na aba de entrada e termina quando a fechas. Em **Mais opções → Terminar sessão**, a sessão é encerrada nesse navegador.

O perfil de administrador também permite editar a carta, registar entradas e gerir os acessos da equipa. Os novos movimentos identificam a conta que os registou. Os movimentos importados da fase de teste mantêm a indicação **Visitante de teste**.

A criação pública de contas está fechada. Os identificadores internos seguem o formato `utilizador@garrafeira.silasvino.example`. Para alterar uma palavra-passe por via administrativa, usa a API Auth Admin do Supabase a partir de um ambiente privado. Esses endereços internos não recebem mensagens de recuperação.

## Consultar vendas

A conta de consulta abre diretamente em **Vendas**. A lista mostra o vinho, a quantidade, a data e o colaborador de cada venda. A pesquisa filtra por vinho ou colaborador e o menu permite exportar as vendas para CSV. As contas de consulta podem ver as vendas, as restantes operações, a carta, o inventário e os mapas.

A migração `supabase/migrations/20261203154103_sales_viewer.sql` já está aplicada ao projeto configurado. A base de dados protege as operações de escrita para as contas de consulta.

## Localizações da garrafeira e das arcas

Em **Inventário**, escolhe **Garrafeira**, **Arca 1 · Natural** ou **Arca 2 · Frio**. Pesquisa pelo nome do vinho ou pela localização, por exemplo **Frente A2** ou **Arca 2 Prateleira 7**. Abre a ficha do vinho para ver todas as suas localizações e as quantidades do levantamento.

As reposições mostram as coordenadas da garrafeira. Os totais operacionais usam as contagens de stock confirmadas. As prateleiras 4 a 8 da Arca 1 e a prateleira 8 da Arca 2 estão por confirmar.

Em **Mapas**, escolhe uma estante ou arca e seleciona uma posição na grelha para consultar os vinhos. Em **Ver imagem**, podes abrir ou descarregar o mapa em PNG. A imagem e a grelha usam as localizações registadas no inventário.

Os cartões **Arca 1** e **Arca 2** mostram as quantidades do levantamento de cada arca. Ao abrir um cartão aparecem os vinhos dessa arca. A ficha e os movimentos usam a contagem operacional conjunta das arcas.

O ficheiro `supabase/locais_das_arcas.sql` contém o levantamento das arcas para uma base com o mesmo catálogo e a migração de localizações da garrafeira.
