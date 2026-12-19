import { createFileRoute, Link } from "@tanstack/react-router";
import { LegalPage, LEGAL_EMAIL, type LegalSection } from "@/components/LegalPage";

const title = "Termos de Uso | NERVVUS";
const description =
  "Regras de uso do site da NERVVUS, das ferramentas interativas e do agendamento de diagnósticos.";

export const Route = createFileRoute("/termos")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:url", content: "https://www.nervvus.com/termos" },
    ],
    links: [{ rel: "canonical", href: "https://www.nervvus.com/termos" }],
  }),
  component: TermsPage,
});

const mail = <a href={`mailto:${LEGAL_EMAIL}`}>{LEGAL_EMAIL}</a>;

const sections: LegalSection[] = [
  {
    title: "Aceite",
    body: (
      <p>
        Ao usar o site nervvus.com, você concorda com estes termos e com a{" "}
        <Link to="/privacidade">Política de Privacidade</Link>. Se não concordar, não use o site.
      </p>
    ),
  },
  {
    title: "O que a NERVVUS oferece",
    body: (
      <p>
        Mentorias, programas e consultoria de desenvolvimento de liderança, neuro-regulação aplicada
        ao trabalho e gestão de riscos psicossociais para empresas. O conteúdo do site é informativo
        e não é uma proposta comercial: escopo, preço e prazo de cada serviço só valem quando
        estiverem em proposta ou contrato assinado.
      </p>
    ),
  },
  {
    title: "Não é atendimento de saúde",
    body: (
      <>
        <p>
          A NERVVUS não presta atendimento médico ou psicológico, não faz diagnóstico clínico e não
          substitui tratamento. O Diagnóstico de Carga Nervosa, o Protocolo de 1 Minuto e o check-up
          NR-1 são ferramentas de autoavaliação e educação, sem valor de laudo.
        </p>
        <p>
          Se você estiver em sofrimento intenso, procure um profissional de saúde ou ligue para o
          CVV no <a href="tel:188">188</a> (gratuito, 24 horas). Em emergência, ligue 192.
        </p>
      </>
    ),
  },
  {
    title: "NR-1 e responsabilidade técnica",
    body: (
      <p>
        Nos programas NR-1, a NERVVUS entrega diagnóstico, inventário de riscos psicossociais e
        plano de ação para compor o PGR. A assinatura do PGR e a gestão de SST continuam sob
        responsabilidade da empresa e do profissional ou consultoria de SST que ela indicar. As
        informações legais do site refletem nosso entendimento na data de publicação e não
        substituem orientação jurídica.
      </p>
    ),
  },
  {
    title: "Formulários e agendamento",
    body: (
      <ul>
        <li>Informe dados verdadeiros e seus. Não cadastre outra pessoa sem autorização dela.</li>
        <li>
          Enviar uma aplicação não garante vaga: as vagas são limitadas e a NERVVUS pode recusar
          aplicações que não tenham perfil para o programa.
        </li>
        <li>
          Para remarcar ou cancelar uma conversa, use o link do convite ou avise pelo WhatsApp com
          pelo menos 24 horas de antecedência.
        </li>
      </ul>
    ),
  },
  {
    title: "Propriedade intelectual",
    body: (
      <p>
        A marca NERVVUS, o Método NERVVUS, textos, protocolos, imagens, vídeos e materiais do site e
        dos programas pertencem à NERVVUS. Você pode compartilhar links e citar trechos curtos com
        crédito. Copiar, revender ou usar o material em treinamentos de terceiros exige autorização
        por escrito.
      </p>
    ),
  },
  {
    title: "Uso proibido",
    body: (
      <p>
        Não é permitido tentar acessar áreas restritas (como o painel interno), enviar spam ou
        conteúdo ofensivo pelos formulários, nem coletar dados do site de forma automatizada.
      </p>
    ),
  },
  {
    title: "Limitação de responsabilidade",
    body: (
      <p>
        Trabalhamos para manter o site no ar e as informações corretas, mas não garantimos que ele
        estará livre de falhas ou interrupções. Resultados de mentorias e programas dependem da
        aplicação de cada pessoa e empresa e não são garantidos, salvo quando o contrato disser o
        contrário.
      </p>
    ),
  },
  {
    title: "Links de terceiros",
    body: (
      <p>
        O site tem links para WhatsApp, LinkedIn, Google Agenda e outros serviços. Eles seguem os
        próprios termos e políticas, pelos quais a NERVVUS não responde.
      </p>
    ),
  },
  {
    title: "Mudanças, lei e foro",
    body: (
      <p>
        Estes termos podem mudar; a data no topo mostra a versão em vigor. Vale a lei brasileira, e
        fica eleito o foro de Brasília/DF, ressalvado o direito do consumidor de usar o foro do seu
        domicílio. Dúvidas: {mail}.
      </p>
    ),
  },
];

function TermsPage() {
  return (
    <LegalPage
      eyebrow="Termos"
      title="Termos de Uso"
      intro={
        <p>
          Regras simples para usar o site e as ferramentas da NERVVUS. O mais importante: nosso
          trabalho é de desenvolvimento de liderança e gestão, não atendimento de saúde, e nada aqui
          vale como contrato até estar assinado.
        </p>
      }
      sections={sections}
    />
  );
}
