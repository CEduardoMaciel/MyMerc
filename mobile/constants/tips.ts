import type { Tip } from '../utils/banners';

/**
 * Dicas do banner de dicas. Quem lê pode ter pouca intimidade com celular: frases curtas, palavras do dia a dia,
 * sem termos técnicos, e uma ideia por dica. O app é sempre chamado pelo nome, MyMerc.
 */

/** Cabe em 3 linhas do banner. Acima disso o texto é cortado. */
export const TIP_MAX_LENGTH = 100;

type TipText = Pick<Tip, 'id' | 'text'>;

/** Como usar o app. */
const APP_TIPS: TipText[] = [
  { id: 'qty', text: 'Quer 2 leites? Escreva "2 leite" e pronto, o MyMerc entende.' },
  { id: 'units', text: 'Pode escrever do seu jeito: "1 kg carne", "2 pct macarrão", "1 dz ovos".' },
  { id: 'size', text: 'Para levar dois sacos de arroz de 5 quilos, escreva "2 arroz 5kg".' },
  { id: 'repeat', text: 'Escreveu leite duas vezes? Sem problema: o MyMerc soma para você.' },
  { id: 'category', text: 'O MyMerc separa tudo por tipo: bebidas, limpeza, padaria. É só escrever o nome.' },
  { id: 'learn', text: 'Se um produto cair no grupo errado, é só trocar. Na próxima o MyMerc já sabe.' },
  { id: 'chips', text: 'Ao escrever, aparecem nomes de produtos. Achou o seu? É só tocar nele.' },
  { id: 'stepper', text: 'Quer mais ou menos de um produto? Toque no + ou no − ao lado dele.' },
  { id: 'type-qty', text: 'Precisa de bastante? Segure o dedo no número e escreva a quantidade.' },
  { id: 'swipe-left', text: 'Para tirar um produto da lista, arraste o nome dele para a esquerda.' },
  { id: 'swipe-right', text: 'Escreveu errado? Segure o dedo no nome do produto para corrigir.' },
  { id: 'groups', text: 'Lista comprida? Toque no nome do grupo, como Bebidas, para fechar ou abrir.' },
  { id: 'sort', text: 'Prefere em ordem alfabética? Toque nos três pontinhos, acima da lista.' },
  { id: 'undo', text: 'Apagou sem querer? Calma! Toque na setinha que aparece embaixo e tudo volta.' },
  { id: 'paste', text: 'Recebeu uma lista no WhatsApp? Copie e cole aqui embaixo, onde você escreve.' },
  { id: 'share', text: 'Alguém da família vai ao mercado? Mande a lista no botão de compartilhar.' },
  { id: 'share-paste', text: 'Mandaram uma lista para você? Copie a mensagem e abra o MyMerc. Ele faz o resto.' },
  { id: 'share-result', text: 'Comprou para alguém? No final, mande uma mensagem contando o que você levou.' },
  { id: 'save', text: 'Compra sempre as mesmas coisas? Guarde a lista nos três pontinhos e use de novo.' },
  { id: 'saved', text: 'As listas que você guardou ficam aqui em cima, em "Suas listas salvas".' },
  { id: 'shopping', text: 'Chegou ao mercado? Toque no carrinho verde e vá marcando o que já pegou.' },
  { id: 'unmark', text: 'Marcou o produto errado? Toque nele de novo e ele volta para a lista.' },
  { id: 'later', text: 'No mercado, arraste um produto para a esquerda para deixar para comprar depois.' },
  { id: 'quick', text: 'O que ficou para depois pode virar outra lista. No final, toque no raio.' },
  { id: 'extra', text: 'Viu algo gostoso fora da lista? Escreva ali mesmo, no meio da compra.' },
  { id: 'resume', text: 'Parou a compra no meio? Sem problema: o MyMerc guarda onde você estava.' },
  { id: 'reason', text: 'Não levou algum produto? No final você pode dizer por quê, se quiser.' },
  { id: 'banners-swipe', text: 'Não quer ver um destes avisos? Toque no ✕ dele e ele some por uns dias.' },
  { id: 'patterns', text: 'Com o tempo, o MyMerc aprende o que você costuma comprar e lembra você.' },
  { id: 'dark', text: 'A tela clara cansa a vista? Toque na engrenagem, lá em cima, e deixe escura.' },
  { id: 'reminders', text: 'Tem dia certo de mercado? Na engrenagem, lá em cima, peça para o MyMerc lembrar.' },
];

/** Por que vale a pena ir ao mercado, e como escolher bem. */
const MARKET_TIPS: TipText[] = [
  { id: 'm-fruit', text: 'No mercado você escolhe a fruta do seu jeito: mais verde ou bem madurinha.' },
  { id: 'm-expiry', text: 'Olhe a validade com calma. Os mais novos costumam ficar no fundo da prateleira.' },
  { id: 'm-change', text: 'Achou um produto parecido e mais barato? No mercado dá para mudar de ideia.' },
  { id: 'm-package', text: 'Ninguém cuida das suas compras como você: escolha as embalagens inteirinhas.' },
  { id: 'm-walk', text: 'Ir ao mercado também é passeio: você caminha, se distrai e volta com tudo.' },
  { id: 'm-people', text: 'Um bom dia para quem está no caixa, um conhecido no corredor... Faz bem sair!' },
  { id: 'm-fee', text: 'Indo ao mercado, você não paga taxa de entrega e leva só o que precisa.' },
  { id: 'm-smell', text: 'Cheirinho bom é sinal de fruta no ponto. Isso só dá para sentir de perto!' },
  { id: 'm-bread', text: 'Pergunte a que horas sai o pão. Levar quentinho para casa não tem preço.' },
  { id: 'm-butcher', text: 'No açougue, peça do seu jeito: em bife, em cubos, moída ou sem gordura.' },
  { id: 'm-eggs', text: 'Abra a caixa de ovos antes de levar e veja se estão todos inteiros.' },
  { id: 'm-cans', text: 'Lata amassada, enferrujada ou estufada? Deixe na prateleira e pegue outra.' },
  { id: 'm-frozen', text: 'Deixe os gelados e congelados para o fim. Assim chegam em casa bem geladinhos.' },
  { id: 'm-kilo', text: 'Embalagem maior nem sempre sai mais barata. Compare o preço por quilo.' },
  { id: 'm-season', text: 'Fruta e verdura da época costumam ser mais gostosas e mais baratas.' },
  { id: 'm-few', text: 'Mora com pouca gente? Compre a granel ou por unidade e evite desperdício.' },
  { id: 'm-offer', text: 'Passeie pelos corredores: muita promoção boa só aparece para quem está lá.' },
  { id: 'm-new', text: 'Que tal levar uma fruta ou um tempero que você nunca provou?' },
  { id: 'm-leaves', text: 'Na verdura, procure folhas firmes e bem verdinhas. Você escolhe a mais bonita!' },
  { id: 'm-ask', text: 'Na dúvida, pergunte a quem trabalha lá. Sempre tem uma boa dica para dar.' },
  { id: 'm-quiet', text: 'Gosta de sossego? No meio da manhã, durante a semana, costuma ser mais vazio.' },
  { id: 'm-eat', text: 'Faça um lanchinho antes de sair. Com fome, a gente compra mais do que precisa.' },
  { id: 'm-bag', text: 'Leve uma sacola de casa. É mais firme e ajuda a natureza.' },
  { id: 'm-weight', text: 'Muito peso? Divida em duas sacolas ou use um carrinho de feira.' },
  { id: 'm-company', text: 'Chame uma amiga, um vizinho ou um neto. Fazer compras junto é mais gostoso!' },
  { id: 'm-receipt', text: 'Confira a notinha antes de sair. Se algo estiver errado, resolve na hora.' },
  { id: 'm-recipe', text: 'Ver os produtos de perto dá ideias: o almoço de domingo pode nascer ali.' },
  { id: 'm-today', text: 'Está um dia bonito? Pegue sua lista e aproveite para dar uma voltinha.' },
];

/** Intercala os dois tipos, para quem olha só algumas ver um pouco de cada. */
const interleave = (a: Tip[], b: Tip[]): Tip[] =>
  Array.from({ length: Math.max(a.length, b.length) }, (_, i) => [a[i], b[i]]).flat().filter((t): t is Tip => t !== undefined);

export const TIPS: Tip[] = interleave(
  APP_TIPS.map(t => ({ ...t, about: 'app' as const })),
  MARKET_TIPS.map(t => ({ ...t, about: 'market' as const })),
);
