import { createFileRoute } from "@tanstack/react-router";
import { LegalPage, LEGAL_EMAIL, type LegalSection } from "@/components/LegalPage";

const title = "Política de Privacidade | NERVVUS";
const description =
  "Como a NERVVUS coleta, usa, protege e apaga os seus dados pessoais, de acordo com a LGPD (Lei nº 13.709/2018).";

export const Route = createFileRoute("/privacidade")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:url", content: "https://www.nervvus.com/privacidade" },
    ],
    links: [{ rel: "canonical", href: "https://www.nervvus.com/privacidade" }],
  }),
  component: PrivacyPage,
});

const mail = <a href={`mailto:${LEGAL_EMAIL}`}>{LEGAL_EMAIL}</a>;

const sections: LegalSection[] = [
  {
    title: "Quem cuida dos seus dados",
    body: (
      <>
        <p>
          A <strong>NERVVUS</strong>, com atuação em Brasília/DF, é a controladora dos dados
          pessoais coletados neste site (nervvus.com). Para qualquer assunto de privacidade,
          inclusive para falar com o nosso encarregado de dados (DPO), escreva para {mail}.
        </p>
      </>
    ),
  },
  {
    title: "Quais dados coletamos",
    body: (
      <>
        <p>
          Coletamos apenas o que você mesmo informa ou o que é necessário para o site funcionar:
        </p>
        <ul>
          <li>
            <strong>Formulários de aplicação e de diagnóstico NR-1:</strong> nome, e-mail, WhatsApp,
            empresa, cargo, faixa de faturamento ou número de funcionários e as respostas que você
            escrever.
          </li>
          <li>
            <strong>Agendamento:</strong> o horário escolhido e os dados de contato usados para
            enviar o convite da reunião.
          </li>
          <li>
            <strong>Ferramentas interativas</strong> (Diagnóstico de Carga Nervosa, Protocolo de 1
            Minuto e check-up NR-1): as respostas são calculadas no seu navegador. Só chegam até nós
            se você decidir enviá-las, por formulário ou WhatsApp.
          </li>
          <li>
            <strong>Navegação:</strong> dados técnicos (endereço IP, navegador, páginas visitadas),
            de onde você chegou ao site (por exemplo, um anúncio ou post do LinkedIn) e qual botão
            usou para nos chamar, além de cookies de medição, descritos no item 6.
          </li>
        </ul>
        <p>
          Não pedimos nem queremos dados de saúde, diagnósticos clínicos ou documentos pelo site.
        </p>
      </>
    ),
  },
  {
    title: "Para que usamos e com qual base legal",
    body: (
      <ul>
        <li>
          <strong>Responder à sua aplicação, agendar e preparar a conversa de diagnóstico</strong>:
          procedimentos preliminares a um contrato, a seu pedido (art. 7º, V, da LGPD).
        </li>
        <li>
          <strong>Enviar proposta e fazer o acompanhamento comercial</strong> desse mesmo contato:
          legítimo interesse (art. 7º, IX). Você pode pedir para parar a qualquer momento.
        </li>
        <li>
          <strong>Medir o desempenho do site e de anúncios</strong>: consentimento ou legítimo
          interesse, conforme o caso (item 6).
        </li>
        <li>
          <strong>Cumprir obrigações legais, fiscais e contratuais</strong>: art. 7º, II e VI.
        </li>
      </ul>
    ),
  },
  {
    title: "Com quem compartilhamos",
    body: (
      <>
        <p>
          Não vendemos dados. Eles passam apenas pelos fornecedores que fazem o site e o atendimento
          funcionarem, cada um usando os dados só para prestar o serviço contratado:
        </p>
        <ul>
          <li>Hospedagem do site e banco de dados dos formulários (Lovable Cloud / Supabase);</li>
          <li>Google Agenda, para criar o convite da reunião;</li>
          <li>Hostinger, para o e-mail corporativo da NERVVUS;</li>
          <li>WhatsApp (Meta), quando você escolhe falar conosco por lá;</li>
          <li>LinkedIn, para medir conversões dos anúncios (item 6).</li>
        </ul>
        <p>
          Alguns desses fornecedores guardam dados fora do Brasil. Nesses casos, a transferência
          segue o art. 33 da LGPD, com cláusulas contratuais e padrões de segurança do próprio
          fornecedor.
        </p>
      </>
    ),
  },
  {
    title: "Programas para empresas (NR-1)",
    body: (
      <>
        <p>
          No diagnóstico psicossocial que fazemos para empresas, a empresa contratante é a
          controladora dos dados dos colaboradores e a NERVVUS atua como operadora, seguindo o
          contrato e estas regras:
        </p>
        <ul>
          <li>A empresa recebe apenas resultados agregados, nunca respostas individuais;</li>
          <li>Regra dos 5: nenhum resultado é mostrado para grupos com menos de 5 pessoas;</li>
          <li>
            Denúncias passam pela triagem da NERVVUS, que retira o que identifica a pessoa antes de
            encaminhar;
          </li>
          <li>
            Acesso restrito à equipe do projeto e exclusão ou devolução dos dados ao fim do
            contrato.
          </li>
        </ul>
      </>
    ),
  },
  {
    title: "Cookies e medição",
    body: (
      <>
        <p>
          Usamos o <strong>LinkedIn Insight Tag</strong> para saber quantas pessoas chegam pelos
          nossos anúncios e clicam para falar conosco, e para mostrar anúncios da NERVVUS a quem já
          visitou o site. O site também guarda no seu navegador informações técnicas necessárias
          para funcionar (por exemplo, o login do painel interno).
        </p>
        <p>
          Você pode bloquear ou apagar cookies nas configurações do navegador e ajustar a
          publicidade em{" "}
          <a
            href="https://www.linkedin.com/psettings/advertising"
            target="_blank"
            rel="noopener noreferrer"
          >
            linkedin.com/psettings/advertising
          </a>
          . O site continua funcionando sem eles.
        </p>
      </>
    ),
  },
  {
    title: "Por quanto tempo guardamos",
    body: (
      <ul>
        <li>
          Contatos que não viraram contrato: até 24 meses depois da última conversa, e então são
          apagados;
        </li>
        <li>
          Clientes: durante o contrato e pelo prazo exigido por lei para fins fiscais e de defesa de
          direitos;
        </li>
        <li>
          Se você pedir a exclusão antes disso, apagamos o que não formos obrigados a manter por
          lei.
        </li>
      </ul>
    ),
  },
  {
    title: "Seus direitos",
    body: (
      <>
        <p>
          Pelo art. 18 da LGPD, você pode pedir a qualquer momento: confirmação de que tratamos seus
          dados, acesso, correção, anonimização, portabilidade, exclusão, informação sobre com quem
          compartilhamos e revogação do consentimento.
        </p>
        <p>
          Basta escrever para {mail}. Respondemos em até 15 dias. Se não ficar satisfeito, você
          também pode procurar a Autoridade Nacional de Proteção de Dados (ANPD).
        </p>
      </>
    ),
  },
  {
    title: "Segurança",
    body: (
      <p>
        Os dados trafegam com criptografia (HTTPS), ficam em banco com controle de acesso por
        usuário e só a equipe da NERVVUS acessa o painel de contatos. Nenhum sistema é 100% imune;
        se houver um incidente que traga risco a você, avisamos você e a ANPD como manda a lei.
      </p>
    ),
  },
  {
    title: "Mudanças nesta política",
    body: (
      <p>
        Podemos atualizar esta política quando mudarmos ferramentas ou serviços. A data no topo da
        página sempre mostra a versão em vigor. Mudanças importantes serão destacadas no site.
      </p>
    ),
  },
];

function PrivacyPage() {
  return (
    <LegalPage
      eyebrow="Privacidade · LGPD"
      title="Política de Privacidade"
      intro={
        <p>
          Em uma frase: usamos seus dados só para responder ao seu contato e prestar o serviço que
          você pediu, não vendemos nada a ninguém, e você pode pedir para ver ou apagar tudo em{" "}
          {mail}.
        </p>
      }
      sections={sections}
    />
  );
}
